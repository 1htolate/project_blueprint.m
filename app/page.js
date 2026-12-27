import Link from 'next/link';
import { MAX_MEMBERS } from '../lib/config';
import { sql } from '../lib/db';
import { t } from '../lib/i18n';

export const dynamic = 'force-dynamic';

export default async function Home() {
  const { m } = await t();
  let count = null;
  try {
    [{ count }] = await sql`select count(*)::int as count from members`;
  } catch {}

  return (
    <main>
      <h1>{m.siteTitle}</h1>
      <p className="lead">{m.homeLead}</p>
      {count !== null ? (
        <section aria-label="Members">
          <p className="count">{m.seats(count, MAX_MEMBERS)}</p>
          <div className="seats" aria-hidden="true">
            {Array.from({ length: MAX_MEMBERS }, (_, i) => (
              <i key={i} className={i < count ? 'taken' : ''} />
            ))}
          </div>
        </section>
      ) : (
        <section>
          <p className="empty">{m.seatsLoading}</p>
        </section>
      )}
      <section>
        <p className="lead">{m.accessOnly}</p>
        <p style={{ marginTop: '1rem' }}>
          <Link href="/zugang">{m.toAccess}</Link>
        </p>
      </section>
    </main>
  );
}
