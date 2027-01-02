create table public.script_versions (
    id uuid primary key default gen_random_uuid(),
    script_id uuid not null references public.scripts(id),
    number integer not null check (number > 0),
    saved_by text not null check (saved_by in ('ai', 'creator')),
    created_at timestamptz not null default now(),
    unique (script_id, number)
);

alter table public.script_versions enable row level security;
alter table public.scripts
add constraint scripts_approved_version_fkey
foreign key (id, approved_version)
references public.script_versions (script_id, number);