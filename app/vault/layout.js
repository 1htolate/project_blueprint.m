import { sql } from '../../lib/db';
import { t } from '../../lib/i18n';
import { requireMember } from '../../lib/session';
import Guard from './guard';
import Menu from './menu';
import Refresh from './refresh';

export default async function VaultLayout({ children }) {
  const me = await requireMember();
  const { m } = await t();
  await sql`update members set last_seen = now() where id = ${me.id}`;
  const online = await sql`select codename from members where last_seen > now() - interval '2 minutes' order by codename`;
  return (
    <>
      <Guard codename={me.codename} />
      <div className="top">
        <Menu labels={{
          navIdeas: m.navIdeas,
          navSignals: m.navSignals,
          navLounge: m.navLounge,
          navMarket: m.navMarket,
          navOpps: m.navOpps,
          navProjects: m.navProjects,
          close: m.close,
        }} />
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
