begin;

-- A readable organizer column, maintained from the team's canonical name.
alter table public.members add column team_name text;
update public.members m set team_name=t.team_name
from public.teams t where t.id=m.team_id;
alter table public.members alter column team_name set not null;
alter table public.teams add constraint teams_id_name_unique unique(id,team_name);
alter table public.members add constraint members_team_name_fkey
  foreign key(team_id,team_name) references public.teams(id,team_name)
  on update cascade on delete cascade;

create function public.fill_member_team_name() returns trigger
language plpgsql set search_path = '' as $$
begin
  select t.team_name into new.team_name from public.teams t where t.id=new.team_id;
  if not found then raise exception 'INVALID_TEAM'; end if;
  return new;
end $$;
create trigger member_team_name_fill before insert or update of team_id,team_name
on public.members for each row execute function public.fill_member_team_name();
revoke execute on function public.fill_member_team_name() from public,anon,authenticated;

comment on column public.members.team_name is 'Automatically copied from teams; rename the team in the teams table.';
commit;
