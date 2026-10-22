begin;

create table public.topics (
  id text primary key,
  title text not null,
  category text not null check (category in ('Memory','Storage','Security')),
  coverage text[] not null,
  weightage smallint not null check (weightage between 1 and 3),
  max_teams smallint not null default 1 check (max_teams in (1,2)),
  display_order smallint not null unique
);
create table public.event_settings (
  id boolean primary key default true check (id),
  opens_at timestamptz,
  selection_enabled boolean not null default true
);
insert into public.event_settings(id) values (true);

create table public.teams (
  id uuid primary key default gen_random_uuid(),
  team_name text not null check (length(btrim(team_name)) between 2 and 60),
  team_key text not null unique check (team_key ~ '^[A-HJ-NP-Z2-9]{8}$'),
  leader_name text not null,
  leader_register_number text not null,
  topic_id text references public.topics(id),
  created_at timestamptz not null default now()
);
create unique index teams_name_unique on public.teams(lower(btrim(team_name)));
create index teams_topic_idx on public.teams(topic_id);
create table public.members (
  id uuid primary key default gen_random_uuid(),
  team_id uuid not null references public.teams(id) on delete cascade,
  position smallint not null check (position between 1 and 5),
  name text not null check (length(btrim(name)) between 2 and 80),
  register_number text not null check (register_number ~ '^[A-Z0-9/-]{1,32}$'),
  unique(team_id, position),
  unique(register_number)
);
create table public.request_limits (
  bucket text primary key,
  started_at timestamptz not null default now(),
  attempts integer not null default 1
);

-- All access goes through the Next.js server with a secret key. There are no
-- public policies or functions that expose keys, names or register numbers.
alter table public.topics enable row level security;
alter table public.event_settings enable row level security;
alter table public.teams enable row level security;
alter table public.members enable row level security;
alter table public.request_limits enable row level security;
revoke all on public.topics, public.event_settings, public.teams, public.members, public.request_limits from anon, authenticated;
grant all on public.topics, public.event_settings, public.teams, public.members, public.request_limits to service_role;

create function public.public_catalog() returns jsonb
language sql stable set search_path = '' as $$
  select jsonb_build_object(
    'topics', coalesce((select jsonb_agg(to_jsonb(t) || jsonb_build_object('occupied',
      (select count(*) from public.teams x where x.topic_id=t.id)) order by t.display_order) from public.topics t), '[]'::jsonb),
    'settings', (select jsonb_build_object('opens_at',s.opens_at,'selection_enabled',s.selection_enabled) from public.event_settings s where s.id),
    'server_time', clock_timestamp()
  )
$$;

create function public.get_team(p_team uuid) returns jsonb
language plpgsql stable set search_path = '' as $$
declare result jsonb;
begin
  select jsonb_build_object('id',t.id,'team_name',t.team_name,'leader_name',t.leader_name,
    'topic_id',t.topic_id,'member_count',(select count(*) from public.members m where m.team_id=t.id))
    into result from public.teams t where t.id=p_team;
  if result is null then raise exception 'INVALID_TEAM'; end if;
  return result;
end $$;

create function public.authenticate_team(p_key text) returns jsonb
language plpgsql stable set search_path = '' as $$
declare team uuid;
begin
  select id into team from public.teams where team_key=p_key;
  if team is null then raise exception 'INVALID_KEY'; end if;
  return public.get_team(team);
end $$;

create function public.register_team(p_name text, p_key text, p_members jsonb) returns jsonb
language plpgsql set search_path = '' as $$
declare team uuid; member jsonb; i integer := 0;
begin
  if jsonb_typeof(p_members) is distinct from 'array' then raise exception 'INVALID_REGISTRATION'; end if;
  if jsonb_array_length(p_members) not between 1 and 5 or length(btrim(p_name)) not between 2 and 60
    then raise exception 'INVALID_REGISTRATION'; end if;
  perform pg_catalog.pg_advisory_xact_lock(72834109);
  if exists(select 1 from public.teams where lower(btrim(team_name))=lower(btrim(p_name)))
    then raise exception 'TEAM_NAME_TAKEN'; end if;
  for member in select value from jsonb_array_elements(p_members) loop
    if length(btrim(coalesce(member->>'name',''))) not between 2 and 80
       or upper(btrim(coalesce(member->>'register_number',''))) !~ '^[A-Z0-9/-]{1,32}$'
       then raise exception 'INVALID_REGISTRATION'; end if;
    if exists(select 1 from public.members where register_number=upper(btrim(member->>'register_number')))
       then raise exception 'REGISTER_NUMBER_TAKEN'; end if;
  end loop;
  if (select count(distinct upper(btrim(value->>'register_number'))) from jsonb_array_elements(p_members)) <> jsonb_array_length(p_members)
    then raise exception 'INVALID_REGISTRATION'; end if;
  insert into public.teams(team_name,team_key,leader_name,leader_register_number)
    values (btrim(p_name),p_key,btrim(p_members->0->>'name'),upper(btrim(p_members->0->>'register_number'))) returning id into team;
  for member in select value from jsonb_array_elements(p_members) loop
    i := i+1;
    insert into public.members(team_id,position,name,register_number)
      values(team,i,btrim(member->>'name'),upper(btrim(member->>'register_number')));
  end loop;
  return public.get_team(team);
end $$;

-- One short transaction lock serializes selection and capacity edits for this
-- small class event. Never use separate client-side count / insert operations.
create function public.choose_topic(p_team uuid, p_topic text) returns jsonb
language plpgsql set search_path = '' as $$
declare current_topic text; capacity integer; opening timestamptz; enabled boolean;
begin
  perform pg_catalog.pg_advisory_xact_lock(72834109);
  select opens_at,selection_enabled into opening,enabled from public.event_settings where id;
  if not coalesce(enabled,false) or opening is null or clock_timestamp()<opening
    then raise exception 'SELECTION_LOCKED'; end if;
  select topic_id into current_topic from public.teams where id=p_team;
  if not found then raise exception 'INVALID_TEAM'; end if;
  if current_topic=p_topic then return public.get_team(p_team); end if;
  select max_teams into capacity from public.topics where id=p_topic;
  if not found then raise exception 'TOPIC_NOT_FOUND'; end if;
  if (select count(*) from public.teams where topic_id=p_topic)>=capacity
    then raise exception 'TOPIC_FULL'; end if;
  update public.teams set topic_id=p_topic where id=p_team;
  return public.get_team(p_team);
end $$;

create function public.guard_topic_capacity() returns trigger
language plpgsql set search_path = '' as $$
begin
  perform pg_catalog.pg_advisory_xact_lock(72834109);
  if new.max_teams < (select count(*) from public.teams where topic_id=new.id)
    then raise exception 'Capacity cannot be lower than the number of assigned teams.'; end if;
  return new;
end $$;
create trigger topic_capacity_guard before update of max_teams on public.topics
  for each row execute function public.guard_topic_capacity();

-- Also protect assignments made directly in Table Editor.
create function public.guard_team_assignment() returns trigger
language plpgsql set search_path = '' as $$
begin
  if new.topic_id is not null then
    perform pg_catalog.pg_advisory_xact_lock(72834109);
    if (select count(*) from public.teams where topic_id=new.topic_id and id<>new.id)
        >= (select max_teams from public.topics where id=new.topic_id)
      then raise exception 'TOPIC_FULL'; end if;
  end if;
  return new;
end $$;
create trigger team_assignment_guard before insert or update of topic_id on public.teams
  for each row execute function public.guard_team_assignment();

create function public.consume_rate_limit(p_bucket text, p_limit integer, p_seconds integer) returns boolean
language plpgsql set search_path = '' as $$
declare hits integer;
begin
  insert into public.request_limits as r(bucket,started_at,attempts) values(p_bucket,clock_timestamp(),1)
  on conflict(bucket) do update set
    attempts=case when r.started_at<clock_timestamp()-make_interval(secs=>p_seconds) then 1 else r.attempts+1 end,
    started_at=case when r.started_at<clock_timestamp()-make_interval(secs=>p_seconds) then clock_timestamp() else r.started_at end
  returning attempts into hits;
  -- Bound storage to recent request buckets. No raw IP addresses are stored.
  delete from public.request_limits where started_at<clock_timestamp()-interval '1 day';
  return hits<=p_limit;
end $$;

revoke execute on function public.public_catalog(),public.get_team(uuid),public.authenticate_team(text),
  public.register_team(text,text,jsonb),public.choose_topic(uuid,text),public.guard_topic_capacity(),
  public.guard_team_assignment(),public.consume_rate_limit(text,integer,integer) from public,anon,authenticated;
grant execute on function public.public_catalog(),public.get_team(uuid),public.authenticate_team(text),
  public.register_team(text,text,jsonb),public.choose_topic(uuid,text),public.consume_rate_limit(text,integer,integer) to service_role;

commit;
