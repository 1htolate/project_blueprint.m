import { redirect } from 'next/navigation';
import { readSession } from '../../lib/session';
import { leave } from '../zugang/actions';
import s from '../zugang/zugang.module.css';

export const metadata = { title: 'The Vault', robots: { index: false } };

export default async function Vault() {
  const session = await readSession();
  if (!session) redirect('/zugang');

  return (
    <main>
      <h2>The Vault</h2>
      <p>Willkommen, {session.codename}. Hier entstehen bald die ersten Ideen.</p>
      <form action={leave} className={s.form}>
        <button>Abmelden</button>
      </form>
    </main>
  );
}
