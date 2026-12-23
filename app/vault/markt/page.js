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
      <form action={post} className={s.form}>
        <select name="kind"><option>Suche</option><option>Biete</option></select>
        <textarea name="body" required maxLength={500} rows={3} placeholder="Was suchst oder bietest du?" />
        <button>Eintragen</button>
      </form>
      <section>
        {rows.length === 0 && <p>Noch keine Einträge.</p>}
        {rows.map((r) => <p className="post" key={r.id}><span className="tag">{r.kind}</span>{r.codename}: {r.body}</p>)}
      </section>
    </main>
  );
}
