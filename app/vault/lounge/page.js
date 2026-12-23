import { sql } from '../../../lib/db';
import { requireMember } from '../../../lib/session';
import { post } from '../board';
import s from '../../zugang/zugang.module.css';

export default async function Lounge() {
  await requireMember();
  const rows = await sql`select p.id, p.body, m.codename from posts p join members m on m.id = p.member where p.kind = 'chat' order by p.id desc limit 50`;
  return (
    <main>
      <h2>Lounge</h2>
      <p className="lead">Kurze Nachrichten an die Loge – unter deinem Codenamen.</p>
      <form action={post} className={s.form} aria-label="Nachricht senden">
        <input type="hidden" name="kind" value="chat" />
        <label>
          Nachricht
          <input name="body" required maxLength={500} placeholder="Nachricht schreiben" autoComplete="off" />
        </label>
        <button>Senden</button>
      </form>
      <section aria-label="Nachrichten">
        {rows.length === 0 && <p className="empty">Noch still hier.</p>}
        {rows.map((r) => (
          <p className="post" key={r.id}>
            <strong>{r.codename}</strong>: {r.body}
          </p>
        ))}
      </section>
    </main>
  );
}
