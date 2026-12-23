import { createHash, createHmac, randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { sql } from './db';

const NAME = 'loge_session';
const MAX_AGE = 60 * 60 * 8;

export const isOpen = () =>
  Boolean(process.env.DATABASE_URL && process.env.SESSION_SECRET?.length >= 32);

export const hash = (v) => createHash('sha256').update(v).digest('hex');
const sign = (v) => createHmac('sha256', process.env.SESSION_SECRET).update(v).digest('hex');
const same = (a, b) => timingSafeEqual(Buffer.from(hash(a)), Buffer.from(hash(b)));

export const hashPassword = (pw, salt = randomBytes(16).toString('hex')) =>
  `${salt}:${scryptSync(pw, salt, 32).toString('hex')}`;
export const checkPassword = (pw, stored) => same(hashPassword(pw, stored.split(':')[0]), stored);

export async function createSession(id) {
  const data = `${id}.${Math.floor(Date.now() / 1000) + MAX_AGE}`;
  (await cookies()).set(NAME, `${data}.${sign(data)}`, {
    httpOnly: true, secure: true, sameSite: 'lax', path: '/', maxAge: MAX_AGE,
  });
}

export async function requireMember() {
  const [id, exp, mac] = (await cookies()).get(NAME)?.value.split('.') ?? [];
  if (!isOpen() || !mac || !same(mac, sign(`${id}.${exp}`)) || Number(exp) < Date.now() / 1000) {
    redirect('/zugang');
  }
  const [member] = await sql`select id, codename from members where id = ${id}`;
  if (!member) redirect('/zugang');
  return member;
}

export async function endSession() {
  (await cookies()).delete(NAME);
}
