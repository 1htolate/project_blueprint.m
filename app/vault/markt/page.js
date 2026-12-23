import { sql } from '../../../lib/db';
import { requireMember } from '../../../lib/session';
import { post } from '../board';
import s from '../../zugang/zugang.module.css';

export default async function Markt() {
  await requireMember();
  const rows = await sql`select p.id, p.kind, p.body, m.codename from posts p join members m on m.id = p.member where p.kind in ('Suche', 'Biete') order by p.id desc limit 50`;
  return (
    <main>
      <h2>Markt</h2>
      <p className="lead">Suche oder biete Kapital, Netzwerk, Umsetzung – ohne Klarnamen.</p>
      <form action={post} className={s.form} aria-label="Markt-Eintrag">
        <label>
          Art
          <select name="kind">
            <option>Suche</option>
            <option>Biete</option>
          </select>
        </label>
        <label>
          Beschreibung
          <textarea name="body" required maxLength={500} rows={3} placeholder="Was suchst oder bietest du?" />
        </label>
        <button>Eintragen</button>
      </form>
      <section aria-label="Einträge">
        {rows.length === 0 && <p className="empty">Noch keine Einträge.</p>}
        {rows.map((r) => (
          <p className="post" key={r.id}>
            <span className="tag">{r.kind}</span>
            <strong>{r.codename}</strong>: {r.body}
          </p>
        ))}
      </section>
    </main>
  );
}
