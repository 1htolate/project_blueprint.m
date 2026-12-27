import Link from 'next/link';
import { sql } from '../../../lib/db';
import { getLang, t } from '../../../lib/i18n';
import { requireMember } from '../../../lib/session';
import { translate } from '../../../lib/translate';
import { createProject } from './actions';
import s from '../../zugang/zugang.module.css';

export default async function Projects() {
  const me = await requireMember();
  const { m } = await t();
  const lang = await getLang();
  const rows = await sql`select p.id, p.title, p.goal, p.status, m.codename, to_char(p.updated, 'YYYY-MM-DD') as updated
    from projects p join project_members pm on pm.project = p.id and pm.member = ${me.id}
    join members m on m.id = p.owner order by p.updated desc`;
  const ideas = await sql`select id, title from ideas i where owner = ${me.id} and not exists (select 1 from projects where idea = i.id)`;

  const titles = await Promise.all(rows.map((p) => translate(p.title, lang)));
  const goals = await Promise.all(rows.map((p) => translate(p.goal.slice(0, 120), lang)));

  return (
    <main>
      <header className="page-head">
        <h2>{m.projectsTitle}</h2>
        <p className="lead">{m.projectsLead}</p>
      </header>

      <section aria-label={m.yourProjects}>
        <h2>{m.yourProjects}</h2>
        {rows.length === 0 && <p className="empty">{m.noProjects}</p>}
        {rows.map((p, i) => (
          <p className="post" key={p.id}>
            <Link href={`/vault/projekte/${p.id}`}>{titles[i]}</Link>
            <span className="lead"> · {p.status} · {p.codename} · {p.updated}</span>
            <br />
            <span className="lead">{goals[i]}</span>
          </p>
        ))}
      </section>

      <section>
        <details className="panel">
          <summary>{m.newProject}</summary>
          <form action={createProject} className={s.form}>
            <label>{m.title}<input name="title" required maxLength={100} /></label>
            <label>{m.goal}<textarea name="goal" required maxLength={2000} rows={4} /></label>
            <label>{m.fromIdea}
              <select name="idea">
                <option value="">{m.none}</option>
                {ideas.map((i) => <option key={i.id} value={i.id}>{i.title}</option>)}
              </select>
            </label>
            <button>{m.startProject}</button>
          </form>
        </details>
      </section>
    </main>
  );
}
