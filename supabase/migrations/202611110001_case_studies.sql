begin;

create function public.case_study_topic_key(p_topic text) returns text
language sql immutable strict set search_path = '' as $$
  select btrim(regexp_replace(lower(p_topic), '[^[:alnum:]]+', ' ', 'g'))
$$;

create table public.case_study_registrations (
  id uuid primary key default gen_random_uuid(),
  register_number text not null constraint case_study_register_format check (register_number ~ '^[A-Z0-9/-]{1,32}$'),
  name text not null check (length(name) between 2 and 80),
  topic text not null check (length(topic) between 10 and 240),
  topic_key text generated always as (public.case_study_topic_key(topic)) stored,
  created_at timestamptz not null default now(),
  constraint case_study_register_unique unique(register_number),
  constraint case_study_topic_unique unique(topic_key),
  constraint case_study_topic_not_empty check (length(topic_key)>0)
);

-- Table Editor corrections go through the same normalization and constraints.
create function public.normalize_case_study() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.register_number := upper(btrim(new.register_number));
  new.name := btrim(regexp_replace(new.name, '[[:space:]]+', ' ', 'g'));
  new.topic := btrim(regexp_replace(new.topic, '[[:space:]]+', ' ', 'g'));
  return new;
end $$;
create trigger case_study_normalize before insert or update on public.case_study_registrations
  for each row execute function public.normalize_case_study();

alter table public.case_study_registrations enable row level security;
revoke all on public.case_study_registrations from public,anon,authenticated;
grant all on public.case_study_registrations to service_role;

create function public.case_study_registry() returns jsonb
language sql stable set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object(
    'register_number',register_number,'name',name,'topic',topic
  ) order by register_number), '[]'::jsonb) from public.case_study_registrations
$$;

create function public.register_case_study(p_register_number text, p_name text, p_topic text) returns jsonb
language plpgsql set search_path = '' as $$
declare saved public.case_study_registrations; violated text;
begin
  insert into public.case_study_registrations(register_number,name,topic)
    values(p_register_number,p_name,p_topic) returning * into saved;
  return jsonb_build_object('register_number',saved.register_number,'name',saved.name,'topic',saved.topic);
exception
  when unique_violation then
    get stacked diagnostics violated = constraint_name;
    if violated='case_study_register_unique' then raise exception 'CASE_STUDY_REGISTER_TAKEN'; end if;
    if violated='case_study_topic_unique' then raise exception 'CASE_STUDY_TOPIC_TAKEN'; end if;
    raise;
  when check_violation or not_null_violation then raise exception 'CASE_STUDY_INVALID';
end $$;

revoke execute on function public.case_study_topic_key(text),public.normalize_case_study(),
  public.case_study_registry(),public.register_case_study(text,text,text) from public,anon,authenticated;
grant execute on function public.case_study_topic_key(text),public.case_study_registry(),
  public.register_case_study(text,text,text) to service_role;

commit;
