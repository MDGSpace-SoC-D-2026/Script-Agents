create table public.scenes (
    id uuid primary key default gen_random_uuid(),
    script_id uuid not null references public.scripts(id),
    part text not null,
    locked boolean not null default false
);
alter table public.scenes enable row level security;