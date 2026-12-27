'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { sql } from '../../../lib/db';
import { requireMember } from '../../../lib/session';
import { eng } from '../../../lib/translate';

const CATS = ['Client / job', 'Partnership', 'Capital', 'Sales / marketing', 'Operations', 'Other'];
const KINDS = ['Offer', 'Seek'];
const STATUSES = ['Open', 'In talks', 'Filled', 'Done'];

const text = (form, key, max) => String(form.get(key) ?? '').trim().slice(0, max);

export async function createOpportunity(form) {
  const me = await requireMember();
  let title = text(form, 'title', 120);
  let body = text(form, 'body', 3000);
  const category = text(form, 'category', 40);
  const kind = text(form, 'kind', 20);
  let value_note = text(form, 'value_note', 120);
  let support_note = text(form, 'support_note', 300);
  if (!title || !body || !CATS.includes(category) || !KINDS.includes(kind)) {
    return { error: 'Check title, description, category, and type.' };
  }
  title = await eng(title, 120);
  body = await eng(body, 3000);
  if (value_note) value_note = await eng(value_note, 120);
  if (support_note) support_note = await eng(support_note, 300);
  const [row] = await sql`insert into opportunities (member, title, body, category, kind, value_note, support_note)
    values (${me.id}, ${title}, ${body}, ${category}, ${kind}, ${value_note}, ${support_note}) returning id`;
  revalidatePath('/vault/chancen');
  redirect(`/vault/chancen/${row.id}`);
}

export async function setStatus(form) {
  const me = await requireMember();
  const id = Number(form.get('id'));
  const status = text(form, 'status', 30);
  if (!Number.isInteger(id) || !STATUSES.includes(status)) return { error: 'Invalid status.' };
  const rows = await sql`update opportunities set status = ${status}, updated = now()
    where id = ${id} and member = ${me.id} returning id`;
  if (!rows.length) return { error: 'Only the owner can change status.' };
  revalidatePath(`/vault/chancen/${id}`);
  revalidatePath('/vault/chancen');
}

export async function expressInterest(form) {
  const me = await requireMember();
  const id = Number(form.get('id'));
  let note = text(form, 'note', 500);
  if (!Number.isInteger(id)) return { error: 'Invalid opportunity.' };
  const [op] = await sql`select id, member from opportunities where id = ${id}`;
  if (!op) return { error: 'Opportunity not found.' };
  if (op.member === me.id) return { error: 'You cannot express interest in your own listing.' };
  if (note) note = await eng(note, 500);
  try {
    await sql`insert into opportunity_interest (opportunity, member, note) values (${id}, ${me.id}, ${note})
      on conflict (opportunity, member) do update set note = excluded.note`;
  } catch {
    return { error: 'Could not save interest.' };
  }
  revalidatePath(`/vault/chancen/${id}`);
}
