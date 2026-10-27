create table if not exists public.quiz_state (
  id integer primary key check (id = 1),
  state jsonb not null
);

insert into public.quiz_state (id, state)
values (
  1,
  '{"screen":"teams","activeTeam":null,"questionIndex":0,"startedAt":null,"finished":false,"teams":[{"name":"Kelompok 1","score":0,"completed":false,"color":"#7c5cff"},{"name":"Kelompok 2","score":0,"completed":false,"color":"#16c7a1"},{"name":"Kelompok 3","score":0,"completed":false,"color":"#ffb547"},{"name":"Kelompok 4","score":0,"completed":false,"color":"#ff6b7a"}]}'::jsonb
)
on conflict (id) do nothing;

alter table public.quiz_state enable row level security;

create or replace function public.update_quiz_state(p_patch jsonb)
returns jsonb
language sql
security definer
set search_path = public
as $$
  update public.quiz_state
  set state = state || p_patch
  where id = 1
  returning state;
$$;

revoke all on table public.quiz_state from anon, authenticated;
revoke all on function public.update_quiz_state(jsonb) from public, anon, authenticated;
grant select, update on table public.quiz_state to service_role;
grant execute on function public.update_quiz_state(jsonb) to service_role;
