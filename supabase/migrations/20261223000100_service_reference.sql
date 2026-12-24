-- Reference data only. No customer records, auth changes or live intake.
create table public.service_areas (
  code text primary key check (code ~ '^AE-[A-Z]{2}$'),
  name_en text not null unique,
  name_ar text not null unique,
  availability text not null default 'verify'
    check (availability in ('verify','available','unavailable'))
);
create table public.service_categories (
  slug text primary key check (slug ~ '^[a-z]+(-[a-z]+)*$'),
  name_en text not null,
  name_ar text not null,
  sort_order smallint unique not null check (sort_order > 0),
  published boolean not null default false
);
alter table public.service_areas enable row level security;
alter table public.service_categories enable row level security;
revoke all on public.service_areas, public.service_categories from public, anon, authenticated;
grant select on public.service_areas, public.service_categories to anon, authenticated;
create policy read_area_list on public.service_areas for select to anon, authenticated using (true);
create policy read_published_categories on public.service_categories for select to anon, authenticated using (published);
