-- Who is coming with the person registering: kids and adults, counted apart.
--
-- The day pages now ask in two steps: one registration type per group, then
-- how many kids and how many other adults come along. Each extra person is
-- already a $0 basket line and already lands in party_size; these columns keep
-- the split, so the morning-of roster can say "you + 2 kids, 1 adult" and the
-- under-14 caregiver rule can be checked against it.
--
-- Same p_meta pattern as teach_offer and learn_next: the client already sends
-- `kids` and `adults`, which the old register() ignores, so this can be applied
-- any time after the front end ships. Rows from before it read as null (not
-- recorded), not 0.

alter table public.rsvps
  add column if not exists kids_count   int,
  add column if not exists adults_count int;

create or replace function public.register(
  p_date  date,
  p_name  text,
  p_email text,
  p_party int,
  p_kit   boolean default false,
  p_kits  int     default 0,
  p_meta  jsonb   default '{}'::jsonb,
  p_key   text    default null
) returns json
language plpgsql
security definer
set search_path = public
as $$
declare
  cid      bigint;
  ckey     text;
  cdate    date;
  cap      int;
  lbl      text;
  taken    int;
  recent   int;
  per_hour int;
  global   int;
  n        int;
  today    date := (now() at time zone 'America/New_York')::date;
begin
  p_key := nullif(trim(coalesce(p_key, '')), '');

  if p_date < today then
    return json_build_object('ok', false, 'reason', 'past');
  end if;

  if p_party < 1 or p_party > 10 then
    return json_build_object('ok', false, 'reason', 'bad_party');
  end if;
  if coalesce(trim(p_name), '') = ''
     or p_email !~ '^[^@[:space:]]+@[^@[:space:]]+[.][^@[:space:]]+$' then
    return json_build_object('ok', false, 'reason', 'bad_details');
  end if;
  if p_kits < 0 or p_kits > 20 then
    return json_build_object('ok', false, 'reason', 'bad_kits');
  end if;

  -- Double-submit, per EVENT: the same person may come to the morning and the
  -- afternoon of one day. A row with no key yet is matched by date, as before.
  select count(*) into recent
    from rsvps
   where lower(email) = lower(p_email)
     and created_at > now() - interval '10 minutes'
     and (case when p_key is not null
               then session_key = p_key
                    or (session_key is null and session_date = p_date)
               else session_date = p_date
          end);
  if recent > 0 then
    return json_build_object('ok', false, 'reason', 'duplicate');
  end if;

  select count(*) into per_hour
    from rsvps
   where lower(email) = lower(p_email)
     and created_at > now() - interval '1 hour';
  if per_hour >= 10 then
    return json_build_object('ok', false, 'reason', 'rate_limited');
  end if;

  select count(*) into global
    from rsvps where created_at > now() - interval '1 hour';
  if global >= 100 then
    return json_build_object('ok', false, 'reason', 'too_busy');
  end if;

  if p_key is not null then
    select id, key, date, capacity, label into cid, ckey, cdate, cap, lbl
      from session_caps
     where key = p_key
       for update;
    if not found or cdate <> p_date then
      return json_build_object('ok', false, 'reason', 'unknown_session');
    end if;
  else
    select count(*) into n from session_caps where date = p_date;
    if n = 0 then
      return json_build_object('ok', false, 'reason', 'unknown_session');
    end if;
    if n > 1 then
      return json_build_object('ok', false, 'reason', 'ambiguous_session');
    end if;
    select id, key, date, capacity, label into cid, ckey, cdate, cap, lbl
      from session_caps
     where date = p_date
       for update;
    if not found then   -- deleted between the count and the lock
      return json_build_object('ok', false, 'reason', 'unknown_session');
    end if;
  end if;

  -- same rule as session_counts: keyed rows for this event, plus any not-yet-
  -- keyed rows on its date
  select coalesce(sum(party_size), 0) into taken
    from rsvps
   where session_key = ckey
      or (session_key is null and session_date = cdate);

  if taken + p_party > cap then
    return json_build_object('ok', false, 'reason', 'full',
                             'remaining', greatest(cap - taken, 0));
  end if;

  insert into rsvps (name, email, session, session_date, session_key,
                     wants_updates, wants_materials, party_size, kit_count,
                     tier, amount_paid, kit_amount, order_token, teach_offer,
                     learn_next, kids_count, adults_count)
  values (p_name, p_email, lbl, cdate, ckey,
          coalesce((p_meta->>'updates')::boolean, false),
          (p_kit or p_kits > 0), p_party, greatest(p_kits, 0),
          nullif(p_meta->>'tier', ''),
          greatest(coalesce((p_meta->>'amount')::numeric, 0), 0),
          greatest(coalesce((p_meta->>'kit_amount')::numeric, 0), 0),
          nullif(p_meta->>'order_token', ''),
          nullif(left(trim(coalesce(p_meta->>'teach', '')), 600), ''),
          nullif(left(trim(coalesce(p_meta->>'learn_next', '')), 600), ''),
          least(greatest(coalesce((p_meta->>'kids')::int, 0), 0), p_party),
          least(greatest(coalesce((p_meta->>'adults')::int, 0), 0), p_party));

  return json_build_object('ok', true, 'remaining', cap - taken - p_party,
                           'key', ckey);
end $$;

grant execute on function
  public.register(date, text, text, int, boolean, int, jsonb, text) to anon;
