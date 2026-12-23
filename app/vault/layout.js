import Link from 'next/link';
import { sql } from '../../lib/db';
import { requireMember } from '../../lib/session';
import Refresh from './refresh';

export default async function VaultLayout({ children }) {
  const me = await requireMember();
  await sql`update members set last_seen = now() where id = ${me.id}`;
  const online = await sql`select codename from members where last_seen > now() - interval '2 minutes' order by codename`;
  return (
    <>
      <div className="top">
        <nav className="nav nav-5" aria-label="Vault">
          <Link href="/vault">Ideen</Link>
          <Link href="/vault/lounge">Lounge</Link>
          <Link href="/vault/markt">Markt</Link>
          <Link href="/vault/chancen">Chancen</Link>
          <Link href="/vault/projekte">Projekte</Link>
        </nav>
        <section aria-live="polite">
          <p className="count">Online: {online.length}</p>
          {online.length === 0 && <p className="empty">Niemand sonst ist gerade sichtbar.</p>}
          {online.map((m) => (
            <span className="tag" key={m.codename}>■ {m.codename}</span>
          ))}
        </section>
      </div>
      {children}
      <Refresh />
    </>
  );
}
