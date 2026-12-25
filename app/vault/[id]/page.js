import Link from 'next/link';
import { notFound } from 'next/navigation';
import { sql } from '../../../lib/db';
import { requireMember } from '../../../lib/session';
import { confirm, contribute } from '../actions';
import s from '../../zugang/zugang.module.css';

const KINDS = ['Idea', 'Execution', 'Capital', 'Network', 'Marketing', 'Strategy'];

export default async function Idea({ params }) {
  const me = await requireMember();
  const id = Number((await params).id);
  if (!Number.isInteger(id)) notFound();
  const [idea] = await sql`select * from ideas where id = ${id}`;
  if (!idea) notFound();
  const rows = await sql`select c.*, m.codename from contributions c join members m on m.id = c.member where c.idea = ${id} order by c.id`;

  const shares = {};
  let total = 0;
  for (const r of rows.filter((r) => r.confirmed)) {
    shares[r.codename] = (shares[r.codename] ?? 0) + r.points;
    total += r.points;
  }
  const mayConfirm = (r) => !r.confirmed && r.member !== me.id &&
    (idea.owner === me.id || (r.member === idea.owner && rows.some((x) => x.member === me.id && x.confirmed)));

  return (
    <main>
      <p><Link href="/vault">← Back to ideas</Link></p>
      <header className="page-head">
        <h2>{idea.title}</h2>
        <p style={{ whiteSpace: 'pre-wrap' }}>{idea.body}</p>
      </header>

      <section>
        <h2>Shares (confirmed points)</h2>
        {total === 0 && <p className="empty">Nothing confirmed yet.</p>}
        {Object.entries(shares).map(([name, p]) => (
          <p key={name}>{name}: {((p / total) * 100).toFixed(1)}%</p>
        ))}
        <p className="lead">Internal record only — not a legal contract.</p>
      </section>

      <section>
        <h2>Contributions</h2>
        {rows.length === 0 && <p className="empty">No contributions yet.</p>}
        {rows.map((r) => (
          <div key={r.id} className="post">
            <p>
              <strong>{r.codename}</strong> · {r.kind} · {r.points} pts
              ({r.confirmed ? 'confirmed' : 'pending'}): {r.note}
            </p>
            {mayConfirm(r) && (
              <form action={confirm} className={s.form}>
                <input type="hidden" name="id" value={r.id} />
                <input type="hidden" name="idea" value={id} />
                <button>Confirm</button>
              </form>
            )}
          </div>
        ))}

        <h2>Add contribution</h2>
        <form action={contribute} className={s.form}>
          <input type="hidden" name="idea" value={id} />
          <label>Type
            <select name="kind">{KINDS.map((k) => <option key={k}>{k}</option>)}</select>
          </label>
          <label>What are you adding?<textarea name="note" required maxLength={500} /></label>
          <label>Suggested points (1–100)<input name="points" type="number" min="1" max="100" required /></label>
          <button>Submit</button>
        </form>
      </section>
    </main>
  );
}
