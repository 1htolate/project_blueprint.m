'use server';

import { revalidatePath } from 'next/cache';
import { sql } from '../../lib/db';
import { requireMember } from '../../lib/session';
import { eng } from '../../lib/translate';

const KINDS = ['chat', 'Seeking', 'Offering', 'Suche', 'Biete'];

export async function post(form) {
  const me = await requireMember();
  let kind = String(form.get('kind'));
  if (kind === 'Suche') kind = 'Seeking';
  if (kind === 'Biete') kind = 'Offering';
  let body = String(form.get('body') ?? '').trim().slice(0, 500);
  if (body && KINDS.includes(kind)) {
    body = await eng(body, 500);
    await sql`insert into posts (member, kind, body) values (${me.id}, ${kind}, ${body})`;
  }
  revalidatePath('/vault', 'layout');
}
