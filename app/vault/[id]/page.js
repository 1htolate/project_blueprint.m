import Link from 'next/link';
import { notFound } from 'next/navigation';
import { sql } from '../../../lib/db';
import { requireMember } from '../../../lib/session';
import { confirm, contribute } from '../actions';
import s from '../../zugang/zugang.module.css';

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
      <p><Link href="/vault" style={{ color: 'var(--brass)' }}>Zurück zum Vault</Link></p>
      <h2>{idea.title}</h2>
      <p style={{ whiteSpace: 'pre-wrap' }}>{idea.body}</p>
      <section>
        <h2>Anteile laut bestätigten Punkten</h2>
        {total === 0 && <p>Noch nichts bestätigt.</p>}
        {Object.entries(shares).map(([name, p]) => <p key={name}>{name}: {((p / total) * 100).toFixed(1)} %</p>)}
        <p className="lead">Dokumentation, noch kein Vertrag.</p>
      </section>
      <section>
        <h2>Beiträge</h2>
        {rows.map((r) => (
          <div key={r.id}>
            <p>{r.codename}, {r.kind}, {r.points} Punkte ({r.confirmed ? 'bestätigt' : 'offen'}): {r.note}</p>
            {mayConfirm(r) && (
              <form action={confirm} className={s.form}>
                <input type="hidden" name="id" value={r.id} />
                <input type="hidden" name="idea" value={id} />
                <button>Bestätigen</button>
              </form>
            )}
          </div>
        ))}
        <form action={contribute} className={s.form}>
          <input type="hidden" name="idea" value={id} />
          <label>Art<select name="kind">{['Idee', 'Umsetzung', 'Kapital', 'Netzwerk', 'Marketing', 'Strategie'].map((k) => <option key={k}>{k}</option>)}</select></label>
          <label>Was bringst du ein?<textarea name="note" required maxLength={500} /></label>
          <label>Vorgeschlagene Punkte (1 bis 100)<input name="points" type="number" min="1" max="100" required /></label>
          <button>Beitrag eintragen</button>
        </form>
      </section>
    </main>
  );
}
