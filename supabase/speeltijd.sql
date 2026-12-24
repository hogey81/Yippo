-- Yippo: gespeelde tijd bijhouden (alleen een totaal per dag, niet per speler) en tonen in /beheer.
-- Plak dit bestand in Supabase: SQL Editor -> New query -> Run. Veilig om opnieuw te draaien.
-- Het spel stuurt af en toe een paar seconden (alleen als het scherm aan staat en er gespeeld wordt).
-- Er wordt geen account, naam of toestel bij bewaard: alleen "op deze dag zijn er zoveel seconden en bezoeken bijgekomen".

create table if not exists yippo_playtime (
  day      date primary key,
  seconds  bigint not null default 0,
  sessions integer not null default 0
);
alter table yippo_playtime enable row level security;
revoke all on yippo_playtime from public, anon, authenticated;

-- Het spel roept deze aan. Per aanroep maximaal 10 minuten en 1 bezoek, zodat een grappenmaker de cijfers niet kan opblazen.
create or replace function yippo_playtime_add(p_seconds integer, p_sessions integer default 0)
returns void
language plpgsql security definer set search_path = public as $$
declare
  s integer := greatest(0, least(coalesce(p_seconds, 0), 600));
  n integer := greatest(0, least(coalesce(p_sessions, 0), 1));
begin
  if s = 0 and n = 0 then return; end if;
  insert into yippo_playtime (day, seconds, sessions)
  values ((now() at time zone 'Europe/Amsterdam')::date, s, n)
  on conflict (day) do update
    set seconds = yippo_playtime.seconds + excluded.seconds,
        sessions = yippo_playtime.sessions + excluded.sessions;
end $$;
revoke all on function yippo_playtime_add(integer, integer) from public;
grant execute on function yippo_playtime_add(integer, integer) to anon, authenticated;

-- Alleen voor de beheerders (zelfde lijst als de beheerpagina)
create or replace function yippo_admin_playtime()
returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  v_email text := lower(coalesce(auth.jwt() ->> 'email', ''));
begin
  if auth.uid() is null or v_email = '' or not exists (select 1 from yippo_admins where email = v_email) then
    raise exception 'not_admin';
  end if;
  return jsonb_build_object(
    'total_seconds',  coalesce((select sum(seconds) from yippo_playtime), 0),
    'total_sessions', coalesce((select sum(sessions) from yippo_playtime), 0),
    'seconds_1d',     coalesce((select sum(seconds) from yippo_playtime where day >= (now() at time zone 'Europe/Amsterdam')::date), 0),
    'seconds_7d',     coalesce((select sum(seconds) from yippo_playtime where day > (now() at time zone 'Europe/Amsterdam')::date - 7), 0),
    'seconds_30d',    coalesce((select sum(seconds) from yippo_playtime where day > (now() at time zone 'Europe/Amsterdam')::date - 30), 0),
    'since',          (select min(day) from yippo_playtime),
    'days', coalesce((
      select jsonb_agg(jsonb_build_object('day', d::date, 'seconds', coalesce(p.seconds, 0), 'sessions', coalesce(p.sessions, 0)) order by d)
      from generate_series((now() at time zone 'Europe/Amsterdam')::date - 29, (now() at time zone 'Europe/Amsterdam')::date, interval '1 day') d
      left join yippo_playtime p on p.day = d::date
    ), '[]'::jsonb)
  );
end $$;
revoke all on function yippo_admin_playtime() from public, anon;
grant execute on function yippo_admin_playtime() to authenticated;
