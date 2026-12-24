-- Keep contact details outside the schemas exposed by the Data API.
create schema intake;
revoke all on schema intake from public, anon, authenticated, service_role;
grant usage on schema intake to service_role;

create table intake.requests (
  id uuid primary key default gen_random_uuid(),
  submission_id uuid not null unique,
  created_at timestamptz not null default now(),
  status text not null default 'received' check (status = 'received'),
  kind text not null check (kind in ('service', 'business', 'amc')),
  language text not null check (language in ('en', 'ar')),
  emirate text not null references public.service_areas(code),
  location text not null check (length(location) between 1 and 300),
  contact_name text not null check (length(contact_name) between 1 and 120),
  email text not null check (length(email) <= 254 and email ~ '^[^@[:space:]]+@[^@[:space:]]+[.][^@[:space:]]+$'),
  phone text not null check (phone ~ '^[+]?[0-9]{7,15}$'),
  notes text not null check (length(notes) between 1 and 3000),
  access_notes text check (length(access_notes) between 1 and 500),
  property_type text check (property_type in ('apartments','hotels','restaurants','private-commercial')),
  company text check (length(company) between 1 and 160),
  maintenance_plan text check (maintenance_plan in ('one-time','annual','both')),
  constraint fields_for_form check (
    (property_type is not null) = (kind in ('business','amc'))
    and (company is not null) = (kind = 'business')
    and (maintenance_plan is not null) = (kind = 'business')
    and (kind = 'service' or access_notes is null)
  )
);

-- A multi-trade enquiry shares a single receipt and one set of contact details.
create table intake.request_services (
  request_id uuid not null references intake.requests(id) on delete cascade,
  service_slug text not null references public.service_categories(slug),
  task_slug text,
  primary key (request_id, service_slug),
  constraint task_belongs_to_service check (task_slug is null or
    case service_slug
      when 'ac-hvac' then task_slug in ('servicing-repairs','cooling-faults','installation-inspections')
      when 'electrical' then task_slug in ('faults-repairs','lighting','installation-inspections')
      when 'plumbing' then task_slug in ('leaks','pipes-drainage','water-supply')
      when 'property-maintenance' then task_slug in ('building-repairs','inspections','preventive-care')
      else false
    end
  )
);

alter table intake.requests enable row level security;
alter table intake.request_services enable row level security;
revoke all on intake.requests, intake.request_services from public, anon, authenticated, service_role;
grant select, insert on intake.requests, intake.request_services to service_role;
grant select on public.service_categories, public.service_areas to service_role;

-- One server call saves all rows or none. The caller keeps the same submission
-- ID across retries. A receipt ID never authorises access to a customer's data.
create function public.submit_service_request(
  p_submission_id uuid,
  p_kind text,
  p_language text,
  p_emirate text,
  p_location text,
  p_contact_name text,
  p_email text,
  p_phone text,
  p_notes text,
  p_services text[],
  p_task_slug text default null,
  p_access_notes text default null,
  p_property_type text default null,
  p_company text default null,
  p_maintenance_plan text default null
) returns uuid
language plpgsql security invoker
set search_path = ''
as $$
declare
  receipt uuid;
  services text[];
begin
  -- Normalise the fields used by both the English and Arabic forms.
  p_location := btrim(p_location, E' \t\n\r');
  p_contact_name := btrim(p_contact_name, E' \t\n\r');
  p_email := btrim(p_email, E' \t\n\r');
  p_phone := translate(p_phone, '٠١٢٣٤٥٦٧٨٩ ()-', '0123456789');
  p_notes := btrim(p_notes, E' \t\n\r');
  p_access_notes := nullif(btrim(p_access_notes, E' \t\n\r'), '');
  p_company := btrim(p_company, E' \t\n\r');

  if coalesce(cardinality(p_services), 0) not between 1 and 4
     or array_ndims(p_services) <> 1
     or (p_kind = 'service' and cardinality(p_services) <> 1)
     or (p_kind <> 'service' and p_task_slug is not null) then
    raise exception 'Invalid service selection' using errcode = '22023';
  end if;

  services := array(select slug from unnest(p_services) as selected(slug) order by slug);

  insert into intake.requests (
    submission_id, kind, language, emirate, location, contact_name, email, phone,
    notes, access_notes, property_type, company, maintenance_plan
  ) values (
    p_submission_id, p_kind, p_language, p_emirate, p_location, p_contact_name, p_email,
    p_phone, p_notes, p_access_notes, p_property_type, p_company, p_maintenance_plan
  ) on conflict (submission_id) do nothing returning id into receipt;

  if receipt is not null then
    -- Only new requests depend on current availability. An identical retry
    -- must still recover its receipt after a catalogue change.
    if not exists (
      select 1 from public.service_areas where code = p_emirate and availability <> 'unavailable'
    ) then
      raise exception 'Invalid service area' using errcode = '22023';
    end if;

    -- An annual contract is a form type. Only actual trades can be selected.
    if (select count(*) from public.service_categories c
        where c.published and c.slug = any(services) and c.slug <> 'annual-maintenance'
       ) <> cardinality(services)
       or (p_kind = 'amc' and not exists (
         select 1 from public.service_categories where slug = 'annual-maintenance' and published
       )) then
      raise exception 'Unknown, duplicate or unpublished service' using errcode = '22023';
    end if;

    insert into intake.request_services (request_id, service_slug, task_slug)
      select receipt, slug, p_task_slug from unnest(services) as selected(slug);
    return receipt;
  end if;

  -- Reusing a key for changed answers must not silently lose an edit.
  select r.id into receipt from intake.requests r
  where r.submission_id = p_submission_id
    and (r.kind, r.language, r.emirate, r.location, r.contact_name, r.email, r.phone,
         r.notes, r.access_notes, r.property_type, r.company, r.maintenance_plan)
      is not distinct from
        (p_kind, p_language, p_emirate, p_location, p_contact_name, p_email, p_phone,
         p_notes, p_access_notes, p_property_type, p_company, p_maintenance_plan)
    and services = array(
      select s.service_slug from intake.request_services s
      where s.request_id = r.id and s.task_slug is not distinct from p_task_slug
      order by s.service_slug
    );
  if receipt is null then
    raise exception 'Submission ID already used for different answers' using errcode = '22023';
  end if;
  return receipt;
end;
$$;

-- Functions in public can otherwise inherit execute permissions for browser roles.
revoke all on function public.submit_service_request from public, anon, authenticated;
grant execute on function public.submit_service_request to service_role;
