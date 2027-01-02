create table public.formats (
    id text primary key,
    name text not null,
    use_when text not null,
    material_needed jsonb not null default '[]'::jsonb,
    parts jsonb not null
);
alter table public.formats enable row level security;