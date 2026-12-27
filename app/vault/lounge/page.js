import { sql } from '../../../lib/db';
import { requireMember } from '../../../lib/session';
import { post } from '../board';
import s from '../../zugang/zugang.module.css';

export default async function Lounge() {
  await requireMember();
  const rows = await sql`
    select p.id, p.body, m.codename
    from posts p join members m on m.id = p.member
    where p.kind = 'chat'
    order by p.id desc limit 50`;

  return (
    <main>
      <header className="page-head">
        <h2>Lounge</h2>
        <p className="lead">Short notes to the circle — under your codename only.</p>
      </header>

      <section aria-label="Messages">
        <h2>Feed</h2>
        {rows.length === 0 && <p className="empty">Quiet for now.</p>}
        {rows.map((r) => (
          <p className="post" key={r.id}>
            <strong>{r.codename}</strong>: {r.body}
          </p>
        ))}
      </section>

      <section>
        <details className="panel">
          <summary>New message</summary>
          <form action={post} className={s.form} aria-label="Send message">
            <input type="hidden" name="kind" value="chat" />
            <label>
              Message
              <input name="body" required maxLength={500} placeholder="Write a message" autoComplete="off" />
            </label>
            <button>Send</button>
          </form>
        </details>
      </section>
    </main>
  );
}
