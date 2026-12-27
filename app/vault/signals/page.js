import { sql } from '../../../lib/db';
import { requireMember } from '../../../lib/session';
import { post, removeSignal } from '../board';
import s from '../../zugang/zugang.module.css';

export const metadata = { title: 'Signals' };

export default async function Signals() {
  const me = await requireMember();
  // Signals are ephemeral: remove anything older than 7 days (Lounge/Market untouched)
  await sql`delete from posts where kind = 'signal' and created < now() - interval '7 days'`;

  const rows = await sql`
    select p.id, p.body, p.member, m.codename,
      to_char(p.created, 'DD Mon, HH24:MI') as time
    from posts p
    join members m on m.id = p.member
    where p.kind = 'signal'
    order by p.id desc
    limit 100`;

  return (
    <main>
      <header className="page-head">
        <h2>Signals</h2>
        <p className="lead">Short updates and things worth knowing — under your codename only.</p>
        <p className="lead">Signals disappear after 7 days.</p>
      </header>

      <section aria-label="Feed">
        <h2>Feed</h2>
        {rows.length === 0 && <p className="empty">No signals yet.</p>}
        {rows.map((r) => (
          <article className="post" key={r.id}>
            <p>
              <strong>{r.codename}</strong>{' '}
              <span className="lead">{r.time} UTC</span>
            </p>
            <p style={{ whiteSpace: 'pre-wrap', marginTop: '0.35rem' }}>{r.body}</p>
            {r.member === me.id && (
              <form action={removeSignal} className={s.form} style={{ marginTop: '0.5rem' }}>
                <input type="hidden" name="id" value={r.id} />
                <button type="submit">Delete</button>
              </form>
            )}
          </article>
        ))}
      </section>

      <section>
        <details className="panel">
          <summary>New signal</summary>
          <form action={post} className={s.form}>
            <input type="hidden" name="kind" value="signal" />
            <label>
              Message (max 280)
              <textarea
                name="body"
                required
                maxLength={280}
                rows={3}
                placeholder="Share news or something worth knowing"
              />
            </label>
            <button>Send signal</button>
          </form>
        </details>
      </section>
    </main>
  );
}
