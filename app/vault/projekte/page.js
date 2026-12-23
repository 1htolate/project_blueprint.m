import Link from 'next/link';
import { sql } from '../../../lib/db';
import { requireMember } from '../../../lib/session';
import { createProject } from './actions';
import s from '../../zugang/zugang.module.css';

export default async function Projekte() {
  const me = await requireMember();
  const rows = await sql`select p.id, p.title, p.goal, p.status, m.codename, to_char(p.updated, 'DD.MM.YYYY') as updated
    from projects p join project_members pm on pm.project = p.id and pm.member = ${me.id}
    join members m on m.id = p.owner order by p.updated desc`;
  const ideas = await sql`select id, title from ideas i where owner = ${me.id} and not exists (select 1 from projects where idea = i.id)`;
  return (
    <main>
      <h2>Projekte</h2>
      {rows.length === 0 && <p className="empty">Du bist noch in keinem Projekt.</p>}
      {rows.map((p) => (
        <section key={p.id}>
          <Link href={`/vault/projekte/${p.id}`}>{p.title}</Link>
          <p>{p.goal.slice(0, 120)}</p>
          <p className="lead">{p.status} · {p.codename} · {p.updated}</p>
        </section>
      ))}
      <h2>Neues Projekt</h2>
      <form action={createProject} className={s.form}>
        <label>Titel<input name="title" required maxLength={100} /></label>
        <label>Ziel und Beschreibung<textarea name="goal" required maxLength={2000} rows={4} /></label>
        <label>Aus deiner Idee (optional)
          <select name="idea">
            <option value="">Keine</option>
            {ideas.map((i) => <option key={i.id} value={i.id}>{i.title}</option>)}
          </select>
        </label>
        <button>Projekt starten</button>
      </form>
    </main>
  );
}
