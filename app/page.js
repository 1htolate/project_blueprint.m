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
      <p className="lead">
        Ein geschlossener Kreis für Unternehmer und Macher. Du trittst unter einem
        Codenamen auf, und deine Arbeit spricht für dich.
      </p>
      {count !== null ? (
        <section aria-label="Mitgliederstand">
          <p className="count">{count} von 150 Plätzen belegt</p>
          <div className="seats" aria-hidden="true">
            {Array.from({ length: 150 }, (_, i) => (
              <i key={i} className={i < count ? 'taken' : ''} />
            ))}
          </div>
        </section>
      ) : (
        <section>
          <p className="empty">Mitgliederstand wird geladen …</p>
        </section>
      )}
      <section>
        <p className="lead">Zugang nur mit Einladung und Codename.</p>
        <p style={{ marginTop: '1rem' }}>
          <Link href="/zugang">Zum Zugang →</Link>
        </p>
      </section>
    </main>
  );
}
