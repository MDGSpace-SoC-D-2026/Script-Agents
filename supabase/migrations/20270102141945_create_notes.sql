create table public.notes (
    id uuid primary key default gen_random_uuid(),
    scene_id uuid not null references public.scenes(id),
    body text not null,
    created_at timestamptz not null default now(),
    done_in_version uuid references public.script_versions(id)
);
alter table public.notes enable row level security;