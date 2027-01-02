create table public.scripts (
    id uuid primary key default gen_random_uuid(),
    owner_id uuid not null default auth.uid()
        references auth.users(id),
    format_id text not null references public.formats(id),
    title text not null,
    status text not null default 'open'
        check (status in ('open', 'closed')),
    approved_version integer,
    created_at timestamptz not null default now()
);
alter table public.scripts enable row level security;