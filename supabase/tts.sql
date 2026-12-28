begin;

create table if not exists public.tts_state (
  id integer primary key check (id = 1),
  revision bigint not null default 0,
  state jsonb not null
);

insert into public.tts_state (id, state) values
  (1, '{"selected":0,"turn":0,"stealer":null,"openSteal":false,"solved":{},"draft":"","reviewing":false,"notice":""}')
on conflict (id) do nothing;

alter table public.tts_state enable row level security;
revoke all on public.tts_state from public, anon, authenticated;
grant select on public.tts_state to anon, authenticated;
grant select, update on public.tts_state to service_role;

drop policy if exists "Read shared crossword" on public.tts_state;
create policy "Read shared crossword" on public.tts_state
  for select to anon, authenticated using (id = 1);

do $$
begin
  if not exists (
    select 1 from pg_publication_tables where pubname = 'supabase_realtime'
      and schemaname = 'public' and tablename = 'tts_state'
  ) then
    alter publication supabase_realtime add table public.tts_state;
  end if;
end $$;

commit;
