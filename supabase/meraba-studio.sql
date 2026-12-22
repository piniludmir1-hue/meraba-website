-- Apply to an isolated staging project first. Never run from the application.
begin;
create table if not exists public.meraba_editions (
 id int primary key check (id = 1),
 highest int not null default 14,
 revision bigint not null check (revision >= 0),
 published jsonb not null,
 draft jsonb,
 history jsonb not null default '[]'::jsonb,
 changed_at timestamptz default now() not null
);
alter table public.meraba_editions enable row level security;
-- Supabase projects may assign ALL to service_role via default privileges.
revoke all on table public.meraba_editions from public, anon, authenticated, service_role;
grant select, insert, update on table public.meraba_editions to service_role;
insert into storage.buckets(id,name,public,file_size_limit)
 values('meraba-studio-private','meraba-studio-private',false,33554432)
 on conflict(id) do nothing;
do $$ begin
 if not exists(select from storage.buckets where id='meraba-studio-private'
   and name='meraba-studio-private' and public is false and file_size_limit=33554432)
 then raise exception 'Verify private media bucket and 32 MiB limit before continuing'; end if;
end $$;
commit;
