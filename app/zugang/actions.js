'use server';

import { redirect } from 'next/navigation';
import { MAX_MEMBERS } from '../../lib/config';
import { sql } from '../../lib/db';
import { tooMany } from '../../lib/ratelimit';
import { checkPassword, createSession, endSession, hash, hashPassword, isOpen } from '../../lib/session';

export async function enter(_state, form) {
  const get = (k) => String(form.get(k) ?? '').trim();
  const codename = get('codename');
  const password = String(form.get('password') ?? '');
  const code = get('code');
  if (!isOpen()) return { error: 'Access is not open yet.' };
  if (!/^[A-Za-z0-9ÄÖÜäöüß_-]{3,20}$/.test(codename)) {
    return { error: 'Codename: 3–20 characters, letters, digits, _ and - only.' };
  }
  if (password.length < 12 || password.length > 100) {
    return { error: 'Password: 12–100 characters.' };
  }

  const target = form.get('mode') === 'login' ? codename.toLowerCase() : 'join';
  if (await tooMany(target, code)) return { error: 'Too many attempts. Wait 15 minutes.' };

  let member;
  if (form.get('mode') === 'login') {
    [member] = await sql`select id, pw from members where lower(codename) = lower(${codename})`;
    if (!member || !checkPassword(password, member.pw)) {
      return { error: 'Codename or password is incorrect.' };
    }
  } else {
    if (password.toLowerCase().includes(codename.toLowerCase()) || new Set(password).size < 6) {
      return {
        error: 'Password too weak: do not use your codename, use more varied characters.',
      };
    }
    const pw = hashPassword(password);
    const founder = Boolean(process.env.INVITE_CODE) && code === process.env.INVITE_CODE;
    try {
      [member] = founder
        ? await sql`insert into members (seat, codename, pw)
            select 1, ${codename}, ${pw} where not exists (select 1 from members) returning id`
        : await sql`with inv as (
              update invites set used = true where hash = ${hash(code)} and not used
              and (select count(*) from members) < ${MAX_MEMBERS} returning 1)
            insert into members (seat, codename, pw)
            select s, ${codename}, ${pw} from generate_series(1, ${MAX_MEMBERS}) s, inv
            where s not in (select seat from members) order by s limit 1 returning id`;
    } catch (e) {
      if (e.code !== '23505') throw e;
      return { error: 'Codename taken or concurrent signup. Try again.' };
    }
    if (!member) return { error: 'Invite invalid, used, or all seats are taken.' };
  }
  await createSession(member.id);
  redirect('/vault');
}

export async function leave() {
  await endSession();
  redirect('/zugang');
}
