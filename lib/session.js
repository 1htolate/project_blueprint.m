import { createHash, randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';
import { cookies, headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { sql, dbUrl } from './db';

const NAME = 'loge_session';
const MAX_AGE = 60 * 60 * 8;

export const isOpen = () =>
  Boolean(dbUrl && process.env.SESSION_SECRET?.length >= 32);

export const hash = (v) => createHash('sha256').update(v).digest('hex');
const same = (a, b) => timingSafeEqual(Buffer.from(hash(a)), Buffer.from(hash(b)));

export const hashPassword = (pw, salt = randomBytes(16).toString('hex')) =>
  `${salt}:${scryptSync(pw, salt, 32).toString('hex')}`;
export const checkPassword = (pw, stored) => same(hashPassword(pw, stored.split(':')[0]), stored);

async function revoke() {
  const token = (await cookies()).get(NAME)?.value;
  if (token) await sql`delete from sessions where token = ${hash(token)}`;
}

export async function createSession(id) {
  await revoke();
  // One active session per member — new login kicks older devices
  await sql`delete from sessions where member = ${id}`;
  await sql`delete from sessions where expires < now()`;
  const token = randomBytes(32).toString('hex');
  await sql`insert into sessions (token, member, expires) values (${hash(token)}, ${id}, now() + interval '8 hours')`;
  (await cookies()).set(NAME, token, {
    httpOnly: true, secure: true, sameSite: 'lax', path: '/', maxAge: MAX_AGE,
  });
}

export async function requireMember() {
  const token = (await cookies()).get(NAME)?.value;
  if (!isOpen() || !token) redirect('/zugang');
  const [member] = await sql`select m.id, m.codename from sessions s join members m on m.id = s.member where s.token = ${hash(token)} and s.expires > now()`;
  if (!member) redirect('/zugang');

  // Rate-limit server actions (~90 / minute per member)
  if ((await headers()).get('next-action')) {
    const key = `act|${member.id}`;
    const [{ n }] = await sql`insert into limits as l (key, n, reset) values (${key}, 1, now() + interval '1 minute')
      on conflict (key) do update set
        n = case when l.reset < now() then 1 else l.n + 1 end,
        reset = case when l.reset < now() then excluded.reset else l.reset end
      returning n`;
    if (n > 90) throw new Error('Too many actions. Please wait a moment.');
  }

  return member;
}

export async function endSession() {
  await revoke();
  (await cookies()).delete(NAME);
}
