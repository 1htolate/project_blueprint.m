import { sql } from '../../../lib/db';
import { getLang, t } from '../../../lib/i18n';
import { requireMember } from '../../../lib/session';
import { translate } from '../../../lib/translate';
import { post } from '../board';
import s from '../../zugang/zugang.module.css';

export default async function Market() {
  await requireMember();
  const { m } = await t();
  const lang = await getLang();
  const rows = await sql`
    select p.id, p.kind, p.body, m.codename
    from posts p join members m on m.id = p.member
    where p.kind in ('Seeking', 'Offering', 'Suche', 'Biete')
    order by p.id desc limit 50`;
  const bodies = await Promise.all(rows.map((r) => translate(r.body, lang)));

  const kindLabel = (k) => {
    if (k === 'Suche' || k === 'Seeking') return m.seeking;
    if (k === 'Biete' || k === 'Offering') return m.offering;
    return k;
  };

  return (
    <main>
      <header className="page-head">
        <h2>{m.marketTitle}</h2>
        <p className="lead">{m.marketLead}</p>
      </header>

      <section aria-label="Listings">
        <h2>{m.listings}</h2>
        {rows.length === 0 && <p className="empty">{m.noListings}</p>}
        {rows.map((r, i) => (
          <p className="post" key={r.id}>
            <span className="tag">{kindLabel(r.kind)}</span>
            <strong>{r.codename}</strong>: {bodies[i]}
          </p>
        ))}
      </section>

      <section>
        <details className="panel">
          <summary>{m.newPost}</summary>
          <form action={post} className={s.form} aria-label="Market post">
            <label>
              {m.type}
              <select name="kind">
                <option value="Seeking">{m.seeking}</option>
                <option value="Offering">{m.offering}</option>
              </select>
            </label>
            <label>
              {m.body}
              <textarea name="body" required maxLength={500} rows={3} />
            </label>
            <button>{m.post}</button>
          </form>
        </details>
      </section>
    </main>
  );
}
