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
      <section>
        {ideas.length === 0 && <p>Noch keine Idee. Mach den Anfang.</p>}
        {ideas.map((i) => <p key={i.id}><Link href={`/vault/${i.id}`} style={{ color: 'var(--brass)' }}>{i.title}</Link> von {i.codename}</p>)}
      </section>
      <section>
        <h2>Idee vorstellen</h2>
        <form action={pitch} className={s.form}>
          <label>Titel<input name="title" required maxLength={100} /></label>
          <label>Beschreibung<textarea name="body" rows={5} required maxLength={3000} /></label>
          <button>Idee veröffentlichen</button>
        </form>
      </section>
      <section><Invite /></section>
      <section><form action={leave} className={s.form}><button>Abmelden</button></form></section>
    </main>
  );
}
