-- 0001_schema.sql — Child Labour Case Repository (minimal build)
-- Six tables plus profiles. Run this first.

create type nature_kind as enum ('general','hazardous','unknown');
create type status_kind as enum ('ongoing','disposed','unknown');
create type gender_kind as enum ('male','female','other','unknown');

create table profiles (
  id         uuid primary key references auth.users(id) on delete cascade,
  full_name  text,
  is_admin   boolean not null default false,
  created_at timestamptz not null default now()
);

create table districts (
  id       smallint primary key,
  name     text not null unique,
  division text not null,
  geo_key  text not null
);

create table courts (
  id          smallserial primary key,
  name        text not null unique,
  district_id smallint not null references districts(id)
);

create table sectors (
  id   smallserial primary key,
  name text not null unique
);

create table sub_sectors (
  id        smallserial primary key,
  sector_id smallint references sectors(id),
  name      text not null unique
);

create table cases (
  id             uuid primary key default gen_random_uuid(),
  sl_no          int unique,
  district_id    smallint not null references districts(id),
  court_id       smallint not null references courts(id),
  case_year      smallint,
  case_number    text,
  complainant    text,
  accused        text,
  establishment  text,
  sector_id      smallint references sectors(id),
  sub_sector_id  smallint references sub_sectors(id),
  date_of_notice date,
  nature         nature_kind not null default 'unknown',
  hazard_note    text,
  status         status_kind not null default 'unknown',
  disposal_date  date,
  fine_amount    numeric(12,2),
  fine_unknown   boolean not null default false,
  outcome_note   text,
  stage_raw      text,
  rehab_note     text,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);

create table children (
  id                  uuid primary key default gen_random_uuid(),
  case_id             uuid not null references cases(id) on delete cascade,
  name                text,
  age                 smallint,
  gender              gender_kind not null default 'unknown',
  address             text,
  guardian_name       text,
  guardian_relation   text,
  guardian_occupation text,
  guardian_phone      text,
  raw_child           text,
  raw_family          text,
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now()
);

alter table children add column age_group text generated always as (
  case when age is null then 'unknown'
       when age < 12  then 'under_12'
       when age <= 14 then '12_14'
       when age <= 17 then '15_17'
       else '18_plus' end) stored;

create index on cases (case_year);
create index on cases (district_id);
create index on cases (status);
create index on cases (nature);
create index on children (case_id);
create index on children (age_group);

create extension if not exists pg_trgm;
create index on cases using gin (coalesce(establishment,'') gin_trgm_ops);
create index on children using gin (coalesce(name,'') gin_trgm_ops);

create or replace function public.touch() returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end; $$;
create trigger cases_touch    before update on cases    for each row execute function public.touch();
create trigger children_touch before update on children for each row execute function public.touch();

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, coalesce(new.raw_user_meta_data->>'full_name', new.email))
  on conflict (id) do nothing;
  return new;
end; $$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- RLS: anyone signed in can read and write. No public access at all.
alter table cases       enable row level security;
alter table children    enable row level security;
alter table districts   enable row level security;
alter table courts      enable row level security;
alter table sectors     enable row level security;
alter table sub_sectors enable row level security;
alter table profiles    enable row level security;

create policy cases_all    on cases       for all to authenticated using (true) with check (true);
create policy children_all on children    for all to authenticated using (true) with check (true);
create policy d_read       on districts   for select to authenticated using (true);
create policy c_read       on courts      for select to authenticated using (true);
create policy s_read       on sectors     for select to authenticated using (true);
create policy ss_read      on sub_sectors for select to authenticated using (true);
create policy c_write      on courts      for all to authenticated using (true) with check (true);
create policy s_write      on sectors     for all to authenticated using (true) with check (true);
create policy ss_write     on sub_sectors for all to authenticated using (true) with check (true);
create policy p_read       on profiles    for select to authenticated using (true);

-- one flat view the dashboard and the case list both read
create view v_cases with (security_invoker = on) as
select c.id, c.sl_no, c.case_year, c.case_number,
       d.name as district, d.id as district_id, d.geo_key,
       ct.name as court, c.complainant, c.accused, c.establishment,
       s.name as sector, ss.name as sub_sector, c.sector_id, c.sub_sector_id,
       c.date_of_notice, c.nature, c.status, c.disposal_date,
       c.fine_amount, c.fine_unknown, c.outcome_note, c.rehab_note,
       (select count(*) from children ch where ch.case_id = c.id) as child_count
from cases c
join districts d      on d.id = c.district_id
join courts ct        on ct.id = c.court_id
left join sectors s   on s.id = c.sector_id
left join sub_sectors ss on ss.id = c.sub_sector_id;

create view v_children with (security_invoker = on) as
select ch.id, ch.case_id, ch.name, ch.age, ch.age_group, ch.gender, ch.address,
       ch.guardian_name, ch.guardian_relation, ch.guardian_occupation, ch.guardian_phone,
       c.case_year, c.district_id, c.nature, c.status
from children ch join cases c on c.id = ch.case_id;
