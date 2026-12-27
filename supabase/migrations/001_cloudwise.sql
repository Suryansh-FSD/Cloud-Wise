-- Run once in a new Supabase project, as postgres.
begin;
create role cloudwise_app nologin nobypassrls;
grant cloudwise_app to postgres;
create schema cloudwise;
grant usage on schema cloudwise to cloudwise_app;
create table cloudwise.scenarios (
 id uuid primary key default gen_random_uuid(),
 owner_id uuid not null references auth.users(id) on delete cascade,
 share_id uuid unique,
 name text not null check (char_length(name) between 2 and 120),
 workload_name text not null,
 users integer not null check(users>0),
 workload_type text not null,
 traffic_curve jsonb not null check(jsonb_array_length(traffic_curve)=24),
 storage_gb double precision not null check(storage_gb>=0),
 data_out_gb double precision not null check(data_out_gb>=0),
 os_control_required boolean not null,
 campus_data_required boolean not null,
 recommendation jsonb not null,
 cost_breakdown jsonb not null,
 elasticity_results jsonb not null,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
create index scenarios_owner_idx on cloudwise.scenarios(owner_id,created_at desc);
grant select, insert, update, delete on cloudwise.scenarios to cloudwise_app;
alter table cloudwise.scenarios enable row level security;
create policy own_scenarios on cloudwise.scenarios for all to cloudwise_app
using (owner_id::text = current_setting('cloudwise.owner',true))
with check (owner_id::text = current_setting('cloudwise.owner',true));
create policy read_link on cloudwise.scenarios for select to cloudwise_app
using (share_id::text = current_setting('cloudwise.link',true));
commit;
