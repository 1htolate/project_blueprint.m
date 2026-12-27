'use server';

import { revalidatePath } from 'next/cache';
import { sql } from '../../lib/db';
import { requireMember } from '../../lib/session';

const KINDS = ['chat', 'Seeking', 'Offering', 'Suche', 'Biete', 'signal'];

export async function post(form) {
  const me = await requireMember();
  let kind = String(form.get('kind'));
  if (kind === 'Suche') kind = 'Seeking';
  if (kind === 'Biete') kind = 'Offering';
  const max = kind === 'signal' ? 280 : 500;
  const body = String(form.get('body') ?? '').trim().slice(0, max);
  // Store original language; translate only on display
  if (body && KINDS.includes(kind)) {
    await sql`insert into posts (member, kind, body) values (${me.id}, ${kind}, ${body})`;
  }
  revalidatePath('/vault', 'layout');
  if (kind === 'signal') revalidatePath('/vault/signals');
}

export async function removeSignal(form) {
  const me = await requireMember();
  const id = Number(form.get('id'));
  if (Number.isInteger(id) && id > 0) {
    await sql`delete from posts where id = ${id} and member = ${me.id} and kind = 'signal'`;
  }
  revalidatePath('/vault', 'layout');
  revalidatePath('/vault/signals');
}
