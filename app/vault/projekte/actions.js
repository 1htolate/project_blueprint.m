'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { sql } from '../../../lib/db';
import { requireMember } from '../../../lib/session';
import { eng } from '../../../lib/translate';

const txt = (f, k, max) => String(f.get(k) ?? '').trim().slice(0, max);
const num = (f, k) => { const n = Number(f.get(k)); return Number.isInteger(n) && n > 0 && n < 2e9 ? n : 0; };
const pick = (v, list) => (list.includes(v) ? v : list[0]);
const done = () => revalidatePath('/vault/projekte', 'layout');

export async function createProject(f) {
  const me = await requireMember();
  let title = txt(f, 'title', 100);
  let goal = txt(f, 'goal', 2000);
  const idea = num(f, 'idea') || null;
  if (!title || !goal) return;
  title = await eng(title, 100);
  goal = await eng(goal, 2000);
  const [row] = await sql`with p as (
      insert into projects (owner, title, goal, idea)
      values (${me.id}, ${title}, ${goal}, (select id from ideas where id = ${idea} and owner = ${me.id}))
      on conflict (idea) do nothing returning id)
    insert into project_members (project, member) select id, ${me.id} from p returning project`;
  done();
  if (row) redirect(`/vault/projekte/${row.project}`);
}

export async function setStatus(f) {
  const me = await requireMember();
  const status = pick(txt(f, 'status', 20), ['planned', 'active', 'paused', 'done']);
  await sql`update projects set status = ${status}, updated = now() where id = ${num(f, 'project')} and owner = ${me.id}`;
  done();
}

export async function addMember(f) {
  const me = await requireMember();
  await sql`insert into project_members (project, member)
    select p.id, m.id from projects p, members m
    where p.id = ${num(f, 'project')} and p.owner = ${me.id} and lower(m.codename) = lower(${txt(f, 'codename', 20)})
    on conflict do nothing`;
  done();
}

export async function removeMember(f) {
  const me = await requireMember();
  await sql`delete from project_members pm using projects p
    where p.id = pm.project and p.id = ${num(f, 'project')} and p.owner = ${me.id}
    and pm.member = ${num(f, 'member')} and pm.member <> p.owner`;
  done();
}

export async function saveTask(f) {
  const me = await requireMember();
  const project = num(f, 'project'), id = num(f, 'id');
  let title = txt(f, 'title', 100);
  let detail = txt(f, 'detail', 1000);
  const status = pick(txt(f, 'status', 20), ['open', 'in progress', 'done']);
  const assignee = num(f, 'assignee') || null;
  const due = /^\d{4}-\d{2}-\d{2}$/.test(txt(f, 'due', 10)) ? txt(f, 'due', 10) : null;
  if (!title) return;
  title = await eng(title, 100);
  if (detail) detail = await eng(detail, 1000);
  if (id) {
    await sql`update tasks set title = ${title}, detail = ${detail}, status = ${status}, assignee = ${assignee}, due = ${due}
      where id = ${id} and project = ${project}
      and exists (select 1 from project_members where project = ${project} and member = ${me.id})`;
  } else {
    await sql`insert into tasks (project, title, detail, status, assignee, due)
      select project, ${title}, ${detail}, ${status}, ${assignee}::int, ${due}::date
      from project_members where project = ${project} and member = ${me.id}`;
  }
  await sql`update projects set updated = now() where id = ${project}
    and exists (select 1 from project_members where project = ${project} and member = ${me.id})`;
  done();
}

export async function deleteTask(f) {
  const me = await requireMember();
  const project = num(f, 'project');
  await sql`delete from tasks where id = ${num(f, 'id')} and project = ${project}
    and exists (select 1 from project_members where project = ${project} and member = ${me.id})`;
  done();
}
