import { sql } from '../../../lib/db';
import { requireMember } from '../../../lib/session';
import { post } from '../board';
import s from '../../zugang/zugang.module.css';

export default async function Market() {
  await requireMember();
  const rows = await sql`
    select p.id, p.kind, p.body, m.codename
    from posts p join members m on m.id = p.member
    where p.kind in ('Seeking', 'Offering', 'Suche', 'Biete')
    order by p.id desc limit 50`;

  return (
    <main>
      <header className="page-head">
        <h2>Market</h2>
        <p className="lead">Quick seek / offer posts for capital, network, or execution — no real names.</p>
      </header>

      <section aria-label="Listings">
        <h2>Listings</h2>
        {rows.length === 0 && <p className="empty">No listings yet.</p>}
        {rows.map((r) => (
          <p className="post" key={r.id}>
            <span className="tag">{r.kind === 'Suche' ? 'Seeking' : r.kind === 'Biete' ? 'Offering' : r.kind}</span>
            <strong>{r.codename}</strong>: {r.body}
          </p>
        ))}
      </section>

      <section>
        <details className="panel">
          <summary>New post</summary>
          <form action={post} className={s.form} aria-label="Market post">
            <label>
              Type
              <select name="kind">
                <option value="Seeking">Seeking</option>
                <option value="Offering">Offering</option>
              </select>
            </label>
            <label>
              Description
              <textarea name="body" required maxLength={500} rows={3} placeholder="What are you seeking or offering?" />
            </label>
            <button>Post</button>
          </form>
        </details>
      </section>
    </main>
  );
}
