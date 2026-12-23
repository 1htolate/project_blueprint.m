'use server';

import { randomBytes } from 'node:crypto';
import { revalidatePath } from 'next/cache';
import { sql } from '../../lib/db';
import { hash, requireMember } from '../../lib/session';

const text = (form, key, max) => String(form.get(key) ?? '').trim().slice(0, max);

export async function invite() {
  const me = await requireMember();
  const code = randomBytes(16).toString('hex');
  const rows = await sql`with m as (
      update members set invites_used = invites_used + 1 where id = ${me.id} and invites_used < 3 returning id)
    insert into invites (hash, creator) select ${hash(code)}, id from m returning 1`;
  return rows.length ? { code } : { error: 'Du hast deine 3 Einladungen verbraucht.' };
}

export async function pitch(form) {
  const me = await requireMember();
  const title = text(form, 'title', 100), body = text(form, 'body', 3000);
  if (title && body) await sql`insert into ideas (owner, title, body) values (${me.id}, ${title}, ${body})`;
  revalidatePath('/vault');
}

export async function contribute(form) {
  const me = await requireMember();
  const idea = Number(form.get('idea')), points = Number(form.get('points'));
  const kind = text(form, 'kind', 30), note = text(form, 'note', 500);
  if (note && Number.isInteger(points) && points >= 1 && points <= 100) {
    await sql`insert into contributions (idea, member, kind, note, points) values (${idea}, ${me.id}, ${kind}, ${note}, ${points})`;
  }
  revalidatePath(`/vault/${idea}`);
}

// Niemand bestätigt den eigenen Beitrag. Gründerbeiträge bestätigt ein bereits bestätigtes Teammitglied.
export async function confirm(form) {
  const me = await requireMember();
  await sql`update contributions c set confirmed = true from ideas i
    where c.id = ${Number(form.get('id'))} and i.id = c.idea and c.member <> ${me.id}
    and (i.owner = ${me.id} or (c.member = i.owner and exists
      (select 1 from contributions x where x.idea = i.id and x.member = ${me.id} and x.confirmed)))`;
  revalidatePath(`/vault/${Number(form.get('idea'))}`);
}
