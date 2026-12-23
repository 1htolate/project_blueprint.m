import { headers } from 'next/headers';
import { after } from 'next/server';
import { sql } from './db';
import { hash } from './session';
import { buckets, clientIp, isOver } from './limit-core.mjs';

// Ein atomarer Upsert für alle Eimer, ein Roundtrip.
const hit = (keys) => {
  const hashed = keys.map((k) => hash(`${k}|${process.env.SESSION_SECRET}`));
  return sql`insert into limits as l (key, n, reset)
    select k, 1, now() + interval '15 minutes' from unnest(${hashed}::text[]) k order by k
    on conflict (key) do update set
      n = case when l.reset < now() then 1 else l.n + 1 end,
      reset = case when l.reset < now() then excluded.reset else l.reset end
    returning key, n`.then((rows) => rows.map((r) => ({ key: keys[hashed.indexOf(r.key)], n: r.n })));
};

export async function tooMany(target, code) {
  const ip = clientIp((await headers()).get('x-forwarded-for'));
  if (Math.random() < 0.02) after(() => sql`delete from limits where reset < now()`);
  return isOver(hit, buckets(ip, target, code));
}
