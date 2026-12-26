-- Existing enquiries remain guest records. Only the server supplies an owner,
-- derived from the verified session, independent of the form's contact email.
alter table intake.requests add column customer_id uuid
  references auth.users(id) on delete set null;
create index requests_by_customer on intake.requests (customer_id, created_at desc, id desc)
  where customer_id is not null;

-- Replace the old signature to avoid ambiguous REST calls. Include ownership
-- in the original transaction and in the equality check on retries.
drop function public.submit_service_request(uuid,text,text,text,text,text,text,text,text,text[],text,text,text,text,text);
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
  p_maintenance_plan text default null, p_customer_id uuid default null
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
    notes, access_notes, property_type, company, maintenance_plan, customer_id
  ) values (
    p_submission_id, p_kind, p_language, p_emirate, p_location, p_contact_name, p_email,
    p_phone, p_notes, p_access_notes, p_property_type, p_company, p_maintenance_plan, p_customer_id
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
         r.notes, r.access_notes, r.property_type, r.company, r.maintenance_plan, r.customer_id)
      is not distinct from
        (p_kind, p_language, p_emirate, p_location, p_contact_name, p_email, p_phone,
         p_notes, p_access_notes, p_property_type, p_company, p_maintenance_plan, p_customer_id)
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

create function public.customer_requests(p_customer_id uuid)
returns table (id uuid, created_at timestamptz, kind text, services text[], status text)
language sql stable security invoker set search_path = ''
as $$
  select r.id, r.created_at, r.kind,
    array(select s.service_slug from intake.request_services s
          where s.request_id = r.id order by s.service_slug), r.status
  from intake.requests r
  where r.customer_id = p_customer_id
  order by r.created_at desc, r.id desc limit 50;
$$;
revoke all on function public.customer_requests from public, anon, authenticated;
grant execute on function public.customer_requests to service_role;
