create table public.rubrics (
    owner_id uuid primary key references auth.users(id),
    rules jsonb not null,
    updated_at timestamptz not null default now()
);
alter table public.rubrics enable row level security;