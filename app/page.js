import Link from 'next/link';
import { sql } from '../lib/db';

export const dynamic = 'force-dynamic';

export default async function Home() {
  let count = null;
  try {
    [{ count }] = await sql`select count(*)::int as count from members`;
  } catch {}

  return (
    <main>
      <h1>Die Loge</h1>
      <p className="lead">Ein geschlossener Kreis für Unternehmer und Macher. Du trittst unter einem Codenamen auf, und deine Arbeit spricht für dich.</p>
      {count !== null && (
        <section>
          <p className="count">{count} von 150 Plätzen belegt</p>
          <div className="seats" aria-hidden="true">
            {Array.from({ length: 150 }, (_, i) => <i key={i} className={i < count ? 'taken' : ''} />)}
          </div>
        </section>
      )}
      <section>
        <p><Link href="/zugang" style={{ color: 'var(--brass)' }}>Zum Zugang</Link></p>
      </section>
    </main>
  );
}
