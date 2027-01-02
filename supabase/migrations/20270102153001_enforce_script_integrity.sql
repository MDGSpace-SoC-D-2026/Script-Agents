-- The version and scene must belong to the same script.
alter table public.script_versions
add unique (script_id, id);

alter table public.scenes
add unique (script_id, id);

alter table public.scene_texts
add column script_id uuid not null;

alter table public.scene_texts
add constraint scene_texts_version_script_fkey
foreign key (script_id, version_id)
references public.script_versions (script_id, id);

alter table public.scene_texts
add constraint scene_texts_scene_script_fkey
foreign key (script_id, scene_id)
references public.scenes (script_id, id);

-- Pending notes have a null version. A resolved note must reference
-- a version containing the noted scene.
alter table public.notes
add constraint notes_resolved_scene_fkey
foreign key (done_in_version, scene_id)
references public.scene_texts (version_id, scene_id);
