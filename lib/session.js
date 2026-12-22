import { createHash, createHmac, timingSafeEqual } from 'node:crypto';
import { cookies } from 'next/headers';

const NAME = 'loge_session';
const MAX_AGE = 60 * 60 * 8;

export const isOpen = () =>
  Boolean(process.env.INVITE_CODE && process.env.SESSION_SECRET?.length >= 32);

const hash = (v) => createHash('sha256').update(v).digest();
const sign = (v) => createHmac('sha256', process.env.SESSION_SECRET).update(v).digest('base64url');

export const codeMatches = (code) => timingSafeEqual(hash(code), hash(process.env.INVITE_CODE));

export async function createSession(codename) {
  const exp = Math.floor(Date.now() / 1000) + MAX_AGE;
  const data = `${codename}.${exp}`;
  (await cookies()).set(NAME, `${data}.${sign(data)}`, {
    httpOnly: true, secure: true, sameSite: 'lax', path: '/', maxAge: MAX_AGE,
  });
}

export async function readSession() {
  const value = (await cookies()).get(NAME)?.value;
  if (!value || !isOpen()) return null;
  const [codename, exp, mac] = value.split('.');
  if (!mac || !timingSafeEqual(hash(mac), hash(sign(`${codename}.${exp}`)))) return null;
  return Number(exp) > Date.now() / 1000 ? { codename } : null;
}

export async function endSession() {
  (await cookies()).delete(NAME);
}
