'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { sql } from '../../../lib/db';
import { requireMember } from '../../../lib/session';

const CATS = ['Auftrag/Kunde', 'Kooperation/Partner', 'Kapitalbedarf', 'Vertrieb/Marketing', 'Operative Unterstützung', 'Sonstiges'];
const KINDS = ['Angebot', 'Gesuch'];
const STATUSES = ['Offen', 'In Gesprächen', 'Vergeben', 'Erledigt'];

const text = (form, key, max) => String(form.get(key) ?? '').trim().slice(0, max);

export async function createOpportunity(form) {
  const me = await requireMember();
  const title = text(form, 'title', 120);
  const body = text(form, 'body', 3000);
  const category = text(form, 'category', 40);
  const kind = text(form, 'kind', 20);
  const value_note = text(form, 'value_note', 120);
  const support_note = text(form, 'support_note', 300);
  if (!title || !body || !CATS.includes(category) || !KINDS.includes(kind)) {
    return { error: 'Bitte Titel, Beschreibung, Kategorie und Typ prüfen.' };
  }
  const [row] = await sql`insert into opportunities (member, title, body, category, kind, value_note, support_note)
    values (${me.id}, ${title}, ${body}, ${category}, ${kind}, ${value_note}, ${support_note}) returning id`;
  revalidatePath('/vault/chancen');
  redirect(`/vault/chancen/${row.id}`);
}

export async function setStatus(form) {
  const me = await requireMember();
  const id = Number(form.get('id'));
  const status = text(form, 'status', 30);
  if (!Number.isInteger(id) || !STATUSES.includes(status)) return { error: 'Ungültiger Status.' };
  const rows = await sql`update opportunities set status = ${status}, updated = now()
    where id = ${id} and member = ${me.id} returning id`;
  if (!rows.length) return { error: 'Nur der Ersteller kann den Status ändern.' };
  revalidatePath(`/vault/chancen/${id}`);
  revalidatePath('/vault/chancen');
}

export async function expressInterest(form) {
  const me = await requireMember();
  const id = Number(form.get('id'));
  const note = text(form, 'note', 500);
  if (!Number.isInteger(id)) return { error: 'Ungültige Chance.' };
  const [op] = await sql`select id, member from opportunities where id = ${id}`;
  if (!op) return { error: 'Chance nicht gefunden.' };
  if (op.member === me.id) return { error: 'Du kannst kein Interesse an deiner eigenen Chance bekunden.' };
  try {
    await sql`insert into opportunity_interest (opportunity, member, note) values (${id}, ${me.id}, ${note})
      on conflict (opportunity, member) do update set note = excluded.note`;
  } catch {
    return { error: 'Interesse konnte nicht gespeichert werden.' };
  }
  revalidatePath(`/vault/chancen/${id}`);
}
