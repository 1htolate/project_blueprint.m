import Link from 'next/link';
import { sql } from '../../lib/db';
import { requireMember } from '../../lib/session';
import { leave } from '../zugang/actions';
import { pitch } from './actions';
import Invite from './invite';
import s from '../zugang/zugang.module.css';

export const metadata = { title: 'The Vault', robots: { index: false } };

export default async function Vault() {
  const me = await requireMember();
  const ideas = await sql`select i.id, i.title, m.codename from ideas i join members m on m.id = i.owner order by i.id desc`;

  return (
    <main>
      <h2>The Vault</h2>
      <p>Willkommen, {me.codename}.</p>
      <section aria-label="Ideen">
        <h2>Ideen</h2>
        {ideas.length === 0 && (
          <p className="empty">Noch keine Idee. Mach den Anfang.</p>
        )}
        {ideas.map((i) => (
          <p className="post" key={i.id}>
            <Link href={`/vault/${i.id}`}>{i.title}</Link>
            <span className="lead"> · {i.codename}</span>
          </p>
        ))}
      </section>
      <section>
        <h2>Idee vorstellen</h2>
        <form action={pitch} className={s.form}>
          <label>
            Titel
            <input name="title" required maxLength={100} autoComplete="off" />
          </label>
          <label>
            Beschreibung
            <textarea name="body" rows={5} required maxLength={3000} />
          </label>
          <button>Idee veröffentlichen</button>
        </form>
      </section>
      <section>
        <h2>Einladung</h2>
        <Invite />
      </section>
      <section>
        <form action={leave} className={s.form}>
          <button type="submit">Abmelden</button>
        </form>
      </section>
    </main>
  );
}
