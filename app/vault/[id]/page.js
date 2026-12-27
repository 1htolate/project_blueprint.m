import Link from 'next/link';
import { notFound } from 'next/navigation';
import { sql } from '../../../lib/db';
import { getLang, t } from '../../../lib/i18n';
import { requireMember } from '../../../lib/session';
import { translate } from '../../../lib/translate';
import { confirm, contribute } from '../actions';
import s from '../../zugang/zugang.module.css';

const KINDS = ['Idea', 'Execution', 'Capital', 'Network', 'Marketing', 'Strategy'];

export default async function Idea({ params }) {
  const me = await requireMember();
  const { m } = await t();
  const lang = await getLang();
  const id = Number((await params).id);
  if (!Number.isInteger(id)) notFound();
  const [idea] = await sql`select * from ideas where id = ${id}`;
  if (!idea) notFound();
  const rows = await sql`select c.*, m.codename from contributions c join members m on m.id = c.member where c.idea = ${id} order by c.id`;

  const [title, body] = await Promise.all([
    translate(idea.title, lang),
    translate(idea.body, lang),
  ]);
  const notes = await Promise.all(rows.map((r) => translate(r.note, lang)));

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
      <p><Link href="/vault">{m.backIdeas}</Link></p>
      <header className="page-head">
        <h2>{title}</h2>
        <p style={{ whiteSpace: 'pre-wrap' }}>{body}</p>
      </header>

      <section>
        <h2>{m.shares}</h2>
        {total === 0 && <p className="empty">{m.nothingConfirmed}</p>}
        {Object.entries(shares).map(([name, p]) => (
          <p key={name}>{name}: {((p / total) * 100).toFixed(1)}%</p>
        ))}
        <p className="lead">{m.sharesDisclaimer}</p>
      </section>

      <section>
        <h2>{m.contributions}</h2>
        {rows.length === 0 && <p className="empty">{m.noContributions}</p>}
        {rows.map((r, i) => (
          <div key={r.id} className="post">
            <p>
              <strong>{r.codename}</strong> · {r.kind} · {r.points} pts
              ({r.confirmed ? m.confirmed : m.pending}): {notes[i]}
            </p>
            {mayConfirm(r) && (
              <form action={confirm} className={s.form}>
                <input type="hidden" name="id" value={r.id} />
                <input type="hidden" name="idea" value={id} />
                <button>{m.confirmBtn}</button>
              </form>
            )}
          </div>
        ))}

        <h2>{m.addContribution}</h2>
        <form action={contribute} className={s.form}>
          <input type="hidden" name="idea" value={id} />
          <label>{m.type}
            <select name="kind">{KINDS.map((k) => <option key={k}>{k}</option>)}</select>
          </label>
          <label>{m.whatAdding}<textarea name="note" required maxLength={500} /></label>
          <label>{m.points}<input name="points" type="number" min="1" max="100" required /></label>
          <button>{m.submit}</button>
        </form>
      </section>
    </main>
  );
}
