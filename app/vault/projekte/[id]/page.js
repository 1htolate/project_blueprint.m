import { notFound } from 'next/navigation';
import { sql } from '../../../../lib/db';
import { requireMember } from '../../../../lib/session';
import { addMember, deleteTask, removeMember, saveTask, setStatus } from '../actions';
import s from '../../../zugang/zugang.module.css';

function TaskForm({ project, team, task = {} }) {
  return (
    <form action={saveTask} className={s.form}>
      <input type="hidden" name="project" value={project} />
      <input type="hidden" name="id" value={task.id ?? ''} />
      <label>Aufgabe<input name="title" required maxLength={100} defaultValue={task.title} /></label>
      <label>Beschreibung und Ergebnis<textarea name="detail" maxLength={1000} defaultValue={task.detail} /></label>
      <label>Status<select name="status" defaultValue={task.status}>{['offen', 'in Arbeit', 'erledigt'].map((x) => <option key={x}>{x}</option>)}</select></label>
      <label>Verantwortlich<select name="assignee" defaultValue={task.assignee ?? ''}><option value="">Niemand</option>{team.map((m) => <option key={m.id} value={m.id}>{m.codename}</option>)}</select></label>
      <label>Fällig<input type="date" name="due" defaultValue={task.due ?? ''} /></label>
      <button>Speichern</button>
    </form>
  );
}

export default async function Projekt({ params }) {
  const me = await requireMember();
  const id = Number((await params).id);
  if (!Number.isInteger(id) || id < 1 || id > 2e9) notFound();
  const [p] = await sql`select p.* from projects p join project_members pm on pm.project = p.id and pm.member = ${me.id} where p.id = ${id}`;
  if (!p) notFound();
  const team = await sql`select m.id, m.codename from project_members pm join members m on m.id = pm.member where pm.project = ${id} order by m.codename`;
  const tasks = await sql`select id, title, detail, status, assignee, to_char(due, 'YYYY-MM-DD') as due from tasks where project = ${id} order by status = 'erledigt', due nulls last, id`;
  const owner = p.owner === me.id;
  const ready = tasks.filter((t) => t.status === 'erledigt').length;
  const next = tasks.find((t) => t.status !== 'erledigt' && t.due);
  return (
    <main>
      <h2>{p.title}</h2>
      <p style={{ whiteSpace: 'pre-wrap' }}>{p.goal}</p>
      <p className="lead">{p.status} · {tasks.length - ready} offen · {ready} erledigt{next && ` · nächste Fälligkeit ${next.due}`}</p>
      {owner && (
        <form action={setStatus} className={s.form}>
          <input type="hidden" name="project" value={id} />
          <select name="status" defaultValue={p.status} aria-label="Projektstatus">{['geplant', 'aktiv', 'pausiert', 'abgeschlossen'].map((x) => <option key={x}>{x}</option>)}</select>
          <button>Status ändern</button>
        </form>
      )}
      <section>
        <h2>Team</h2>
        {team.map((m) => (
          <div key={m.id} className="post">
            {m.codename}
            {owner && m.id !== p.owner && (
              <form action={removeMember} className={s.form}>
                <input type="hidden" name="project" value={id} /><input type="hidden" name="member" value={m.id} />
                <button>Entfernen</button>
              </form>
            )}
          </div>
        ))}
        {owner && (
          <form action={addMember} className={s.form}>
            <input type="hidden" name="project" value={id} />
            <input name="codename" required placeholder="Codename hinzufügen" maxLength={20} />
            <button>Hinzufügen</button>
          </form>
        )}
      </section>
      <h2>Aufgaben</h2>
      {tasks.map((t) => (
        <section key={t.id}>
          <details>
            <summary>{t.title} · {t.status}</summary>
            <TaskForm project={id} team={team} task={t} />
            <form action={deleteTask} className={s.form}>
              <input type="hidden" name="project" value={id} /><input type="hidden" name="id" value={t.id} />
              <button>Löschen</button>
            </form>
          </details>
        </section>
      ))}
      <section><h2>Neue Aufgabe</h2><TaskForm project={id} team={team} /></section>
    </main>
  );
}
