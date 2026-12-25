import Link from 'next/link';
import { notFound } from 'next/navigation';
import { sql } from '../../../../lib/db';
import { requireMember } from '../../../../lib/session';
import { addMember, deleteTask, removeMember, saveTask, setStatus } from '../actions';
import s from '../../../zugang/zugang.module.css';

const PROJECT_STATUS = ['planned', 'active', 'paused', 'done'];
const TASK_STATUS = ['open', 'in progress', 'done'];

function TaskForm({ project, team, task = {} }) {
  return (
    <form action={saveTask} className={s.form}>
      <input type="hidden" name="project" value={project} />
      <input type="hidden" name="id" value={task.id ?? ''} />
      <label>Task<input name="title" required maxLength={100} defaultValue={task.title} /></label>
      <label>Notes / result<textarea name="detail" maxLength={1000} defaultValue={task.detail} /></label>
      <label>Status
        <select name="status" defaultValue={task.status || 'open'}>
          {TASK_STATUS.map((x) => <option key={x}>{x}</option>)}
        </select>
      </label>
      <label>Assignee
        <select name="assignee" defaultValue={task.assignee ?? ''}>
          <option value="">Unassigned</option>
          {team.map((m) => <option key={m.id} value={m.id}>{m.codename}</option>)}
        </select>
      </label>
      <label>Due<input type="date" name="due" defaultValue={task.due ?? ''} /></label>
      <button>Save</button>
    </form>
  );
}

export default async function ProjectDetail({ params }) {
  const me = await requireMember();
  const id = Number((await params).id);
  if (!Number.isInteger(id) || id < 1 || id > 2e9) notFound();
  const [p] = await sql`select p.* from projects p join project_members pm on pm.project = p.id and pm.member = ${me.id} where p.id = ${id}`;
  if (!p) notFound();
  const team = await sql`select m.id, m.codename from project_members pm join members m on m.id = pm.member where pm.project = ${id} order by m.codename`;
  const tasks = await sql`select id, title, detail, status, assignee, to_char(due, 'YYYY-MM-DD') as due from tasks where project = ${id} order by status in ('done','erledigt'), due nulls last, id`;
  const owner = p.owner === me.id;
  const ready = tasks.filter((t) => t.status === 'done' || t.status === 'erledigt').length;
  const next = tasks.find((t) => t.status !== 'done' && t.status !== 'erledigt' && t.due);

  return (
    <main>
      <p><Link href="/vault/projekte">← All projects</Link></p>
      <header className="page-head">
        <h2>{p.title}</h2>
        <p style={{ whiteSpace: 'pre-wrap' }}>{p.goal}</p>
        <p className="lead">
          {p.status} · {tasks.length - ready} open · {ready} done
          {next && ` · next due ${next.due}`}
        </p>
      </header>

      {owner && (
        <section>
          <h2>Project status</h2>
          <form action={setStatus} className={s.form}>
            <input type="hidden" name="project" value={id} />
            <select name="status" defaultValue={PROJECT_STATUS.includes(p.status) ? p.status : 'planned'} aria-label="Project status">
              {PROJECT_STATUS.map((x) => <option key={x}>{x}</option>)}
            </select>
            <button>Update status</button>
          </form>
        </section>
      )}

      <section>
        <h2>Team</h2>
        {team.map((m) => (
          <div key={m.id} className="post">
            {m.codename}
            {owner && m.id !== p.owner && (
              <form action={removeMember} className={s.form}>
                <input type="hidden" name="project" value={id} />
                <input type="hidden" name="member" value={m.id} />
                <button type="submit">Remove</button>
              </form>
            )}
          </div>
        ))}
        {owner && (
          <form action={addMember} className={s.form}>
            <input type="hidden" name="project" value={id} />
            <input name="codename" required placeholder="Codename to add" maxLength={20} />
            <button>Add member</button>
          </form>
        )}
      </section>

      <section>
        <h2>Tasks</h2>
        {tasks.length === 0 && <p className="empty">No tasks yet.</p>}
        {tasks.map((t) => (
          <div key={t.id} className="post">
            <details>
              <summary>{t.title} · {t.status}</summary>
              <TaskForm project={id} team={team} task={t} />
              <form action={deleteTask} className={s.form}>
                <input type="hidden" name="project" value={id} />
                <input type="hidden" name="id" value={t.id} />
                <button>Delete</button>
              </form>
            </details>
          </div>
        ))}
      </section>

      <section>
        <h2>New task</h2>
        <TaskForm project={id} team={team} />
      </section>
    </main>
  );
}
