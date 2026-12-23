import { headers } from 'next/headers';
import { sql } from './db';
import { hash } from './session';

async function over(value, limit) {
  const key = hash(`${value}|${process.env.SESSION_SECRET}`);
  await sql`insert into attempts (key) values (${key})`;
  const [{ n }] = await sql`select count(*)::int as n from attempts where key = ${key} and at > now() - interval '15 minutes'`;
  return n > limit;
}

export async function tooMany(target) {
  const list = (await headers()).get('x-forwarded-for');
  const ip = list?.split(',')[0].trim() || 'unbekannt';
  await sql`delete from attempts where at < now() - interval '1 day'`;
  return (await over(ip, 20)) || (await over(`${ip}|${target}`, 5));
}
