import Link from 'next/link';
import { sql } from '../../lib/db';
import { requireMember } from '../../lib/session';
import { t } from '../../lib/i18n';
import Refresh from './refresh';

export default async function VaultLayout({ children }) {
  const me = await requireMember();
  const { m } = await t();
  await sql`update members set last_seen = now() where id = ${me.id}`;
  const online = await sql`select codename from members where last_seen > now() - interval '2 minutes' order by codename`;
  return (
    <>
      <div className="top">
        <nav className="nav nav-5" aria-label="Vault">
          <Link href="/vault">{m.navIdeas}</Link>
          <Link href="/vault/lounge">{m.navLounge}</Link>
          <Link href="/vault/markt">{m.navMarket}</Link>
          <Link href="/vault/chancen">{m.navOpps}</Link>
          <Link href="/vault/projekte">{m.navProjects}</Link>
        </nav>
        <section aria-live="polite">
          <p className="count">{m.online(online.length)}</p>
          {online.length === 0 && <p className="empty">{m.onlineEmpty}</p>}
          {online.map((row) => (
            <span className="tag" key={row.codename}>■ {row.codename}</span>
          ))}
        </section>
      </div>
      {children}
      <Refresh />
    </>
  );
}
