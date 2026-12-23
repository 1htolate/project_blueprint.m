'use server';

import { revalidatePath } from 'next/cache';
import { sql } from '../../lib/db';
import { requireMember } from '../../lib/session';

export async function post(form) {
  const me = await requireMember();
  const kind = String(form.get('kind'));
  const body = String(form.get('body') ?? '').trim().slice(0, 500);
  if (body && ['chat', 'Suche', 'Biete'].includes(kind)) {
    await sql`insert into posts (member, kind, body) values (${me.id}, ${kind}, ${body})`;
  }
  revalidatePath('/vault', 'layout');
}
