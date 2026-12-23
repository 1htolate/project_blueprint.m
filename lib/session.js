import { createHash, randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';
import { cookies } from 'next/headers';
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
  return member;
}

export async function endSession() {
  await revoke();
  (await cookies()).delete(NAME);
}
