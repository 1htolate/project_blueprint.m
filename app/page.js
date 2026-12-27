import Link from 'next/link';
import { MAX_MEMBERS } from '../lib/config';
import { sql } from '../lib/db';

export const dynamic = 'force-dynamic';

export default async function Home() {
  let count = null;
  try {
    [{ count }] = await sql`select count(*)::int as count from members`;
  } catch {}

  return (
    <main>
      <h1>The Lodge</h1>
      <p className="lead">
        A closed circle for founders and builders. You appear under a codename, and your work speaks for you.
      </p>
      {count !== null ? (
        <section aria-label="Members">
          <p className="count">{count} of {MAX_MEMBERS} seats taken</p>
          <div className="seats" aria-hidden="true">
            {Array.from({ length: MAX_MEMBERS }, (_, i) => (
              <i key={i} className={i < count ? 'taken' : ''} />
            ))}
          </div>
        </section>
      ) : (
        <section>
          <p className="empty">Member count loading …</p>
        </section>
      )}
      <section>
        <p className="lead">Access by invitation and codename only.</p>
        <p style={{ marginTop: '1rem' }}>
          <Link href="/zugang">Enter →</Link>
        </p>
      </section>
    </main>
  );
}
