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
      <form action={post} className={s.form}>
        <input type="hidden" name="kind" value="chat" />
        <input name="body" required maxLength={500} placeholder="Nachricht schreiben" />
        <button>Senden</button>
      </form>
      <section>
        {rows.length === 0 && <p>Noch still hier.</p>}
        {rows.map((r) => <p className="post" key={r.id}>{r.codename}: {r.body}</p>)}
      </section>
    </main>
  );
}
