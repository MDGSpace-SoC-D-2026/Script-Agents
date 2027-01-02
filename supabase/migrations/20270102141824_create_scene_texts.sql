create table public.scene_texts (
    version_id uuid not null references public.script_versions(id),
    scene_id uuid not null references public.scenes(id),
    position integer not null check (position > 0),
    body text not null,
    primary key (version_id, scene_id),
    unique (version_id, position)
);
alter table public.scene_texts enable row level security;