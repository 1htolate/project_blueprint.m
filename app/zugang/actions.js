'use server';

import { redirect } from 'next/navigation';
import { sql } from '../../lib/db';
import { tooMany } from '../../lib/ratelimit';
import { checkPassword, createSession, endSession, hash, hashPassword, isOpen } from '../../lib/session';

export async function enter(_state, form) {
  const get = (k) => String(form.get(k) ?? '').trim();
  const codename = get('codename');
  const password = String(form.get('password') ?? '');
  const code = get('code');
  if (!isOpen()) return { error: 'Der Zugang ist noch nicht eröffnet.' };
  if (!/^[A-Za-z0-9ÄÖÜäöüß_-]{3,20}$/.test(codename)) return { error: 'Codename: 3 bis 20 Zeichen, nur Buchstaben, Ziffern, _ und -.' };
  if (password.length < 12 || password.length > 100) return { error: 'Passwort: 12 bis 100 Zeichen.' };

  const target = form.get('mode') === 'login' ? codename.toLowerCase() : 'join';
  if (await tooMany(target, code)) return { error: 'Zu viele Versuche. Warte 15 Minuten.' };

  let member;
  if (form.get('mode') === 'login') {
    [member] = await sql`select id, pw from members where lower(codename) = lower(${codename})`;
    if (!member || !checkPassword(password, member.pw)) return { error: 'Codename oder Passwort stimmt nicht.' };
  } else {
    const pw = hashPassword(password);
    const founder = Boolean(process.env.INVITE_CODE) && code === process.env.INVITE_CODE;
    try {
      [member] = founder
        ? await sql`insert into members (seat, codename, pw)
            select 1, ${codename}, ${pw} where not exists (select 1 from members) returning id`
        : await sql`with inv as (
              update invites set used = true where hash = ${hash(code)} and not used
              and (select count(*) from members) < 150 returning 1)
            insert into members (seat, codename, pw)
            select s, ${codename}, ${pw} from generate_series(1, 150) s, inv
            where s not in (select seat from members) order by s limit 1 returning id`;
    } catch (e) {
      if (e.code !== '23505') throw e;
      return { error: 'Codename vergeben oder gleichzeitige Anmeldung. Versuch es noch einmal.' };
    }
    if (!member) return { error: 'Einladung ungültig, verbraucht oder alle Plätze belegt.' };
  }
  await createSession(member.id);
  redirect('/vault');
}

export async function leave() {
  await endSession();
  redirect('/zugang');
}
