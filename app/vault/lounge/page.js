import { sql } from '../../../lib/db';
import { getLang, t } from '../../../lib/i18n';
import { requireMember } from '../../../lib/session';
import { translate } from '../../../lib/translate';
import { post } from '../board';
import s from '../../zugang/zugang.module.css';

export default async function Lounge() {
  await requireMember();
  const { m } = await t();
  const lang = await getLang();
  const rows = await sql`
    select p.id, p.body, m.codename
    from posts p join members m on m.id = p.member
    where p.kind = 'chat'
    order by p.id desc limit 50`;
  const bodies = await Promise.all(rows.map((r) => translate(r.body, lang)));

  return (
    <main>
      <header className="page-head">
        <h2>{m.loungeTitle}</h2>
        <p className="lead">{m.loungeLead}</p>
      </header>

      <section aria-label="Messages">
        <h2>{m.feed}</h2>
        {rows.length === 0 && <p className="empty">{m.quiet}</p>}
        {rows.map((r, i) => (
          <p className="post" key={r.id}>
            <strong>{r.codename}</strong>: {bodies[i]}
          </p>
        ))}
      </section>

      <section>
        <details className="panel">
          <summary>{m.newMessage}</summary>
          <form action={post} className={s.form} aria-label="Send message">
            <input type="hidden" name="kind" value="chat" />
            <label>
              {m.message}
              <input name="body" required maxLength={500} placeholder={m.writeMessage} autoComplete="off" />
            </label>
            <button>{m.send}</button>
          </form>
        </details>
      </section>
    </main>
  );
}
