import Link from 'next/link';
import { sql } from '../../../lib/db';
import { requireMember } from '../../../lib/session';
import { createProject } from './actions';
import s from '../../zugang/zugang.module.css';

export default async function Projects() {
  const me = await requireMember();
  const rows = await sql`select p.id, p.title, p.goal, p.status, m.codename, to_char(p.updated, 'YYYY-MM-DD') as updated
    from projects p join project_members pm on pm.project = p.id and pm.member = ${me.id}
    join members m on m.id = p.owner order by p.updated desc`;
  const ideas = await sql`select id, title from ideas i where owner = ${me.id} and not exists (select 1 from projects where idea = i.id)`;

  return (
    <main>
      <header className="page-head">
        <h2>Projects</h2>
        <p className="lead">Turn ideas into teams, tasks, and status — visible only to members.</p>
      </header>

      <section aria-label="Your projects">
        <h2>Your projects</h2>
        {rows.length === 0 && <p className="empty">You are not in a project yet.</p>}
        {rows.map((p) => (
          <p className="post" key={p.id}>
            <Link href={`/vault/projekte/${p.id}`}>{p.title}</Link>
            <span className="lead"> · {p.status} · {p.codename} · {p.updated}</span>
            <br />
            <span className="lead">{p.goal.slice(0, 120)}</span>
          </p>
        ))}
      </section>

      <section>
        <details className="panel">
          <summary>New project</summary>
          <form action={createProject} className={s.form}>
            <label>Title<input name="title" required maxLength={100} /></label>
            <label>Goal<textarea name="goal" required maxLength={2000} rows={4} /></label>
            <label>From your idea (optional)
              <select name="idea">
                <option value="">None</option>
                {ideas.map((i) => <option key={i.id} value={i.id}>{i.title}</option>)}
              </select>
            </label>
            <button>Start project</button>
          </form>
        </details>
      </section>
    </main>
  );
}
