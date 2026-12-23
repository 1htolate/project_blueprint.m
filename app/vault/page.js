import Link from 'next/link';
import { sql } from '../../lib/db';
import { requireMember } from '../../lib/session';
import { leave } from '../zugang/actions';
import { pitch } from './actions';
import Invite from './invite';
import s from '../zugang/zugang.module.css';

export const metadata = { title: 'The Vault', robots: { index: false } };

function sanitizeQuery(raw) {
  return String(raw ?? '')
    .trim()
    .slice(0, 80)
    .replace(/[%_\\]/g, '');
}

export default async function Vault({ searchParams }) {
  const me = await requireMember();
  const params = await searchParams;
  const q = sanitizeQuery(params.q);
  const sort = params.sort === 'oldest' ? 'oldest' : 'newest';
  const pattern = q ? `%${q}%` : null;

  const ideas = pattern
    ? sort === 'oldest'
      ? await sql`
          select i.id, i.title, m.codename,
            (select count(*)::int from contributions c where c.idea = i.id) as contributions
          from ideas i
          join members m on m.id = i.owner
          where i.title ilike ${pattern} or i.body ilike ${pattern}
          order by i.id asc`
      : await sql`
          select i.id, i.title, m.codename,
            (select count(*)::int from contributions c where c.idea = i.id) as contributions
          from ideas i
          join members m on m.id = i.owner
          where i.title ilike ${pattern} or i.body ilike ${pattern}
          order by i.id desc`
    : sort === 'oldest'
      ? await sql`
          select i.id, i.title, m.codename,
            (select count(*)::int from contributions c where c.idea = i.id) as contributions
          from ideas i
          join members m on m.id = i.owner
          order by i.id asc`
      : await sql`
          select i.id, i.title, m.codename,
            (select count(*)::int from contributions c where c.idea = i.id) as contributions
          from ideas i
          join members m on m.id = i.owner
          order by i.id desc`;

  return (
    <main>
      <h2>The Vault</h2>
      <p>Willkommen, {me.codename}.</p>

      <section aria-label="Ideen finden">
        <h2>Ideen finden</h2>
        <form method="get" className={s.form} role="search">
          <label>
            Suche
            <input
              name="q"
              type="search"
              defaultValue={q}
              maxLength={80}
              placeholder="Titel oder Beschreibung"
              autoComplete="off"
            />
          </label>
          <label>
            Sortierung
            <select name="sort" defaultValue={sort}>
              <option value="newest">Neueste zuerst</option>
              <option value="oldest">Älteste zuerst</option>
            </select>
          </label>
          <button type="submit">Filtern</button>
          {(q || sort === 'oldest') && (
            <p>
              <Link href="/vault">Filter zurücksetzen</Link>
            </p>
          )}
        </form>
      </section>

      <section aria-label="Ideen">
        <h2>Ideen</h2>
        {ideas.length === 0 && !q && (
          <p className="empty">Noch keine Idee. Mach den Anfang.</p>
        )}
        {ideas.length === 0 && q && (
          <p className="empty">Keine Treffer für „{q}“.</p>
        )}
        {ideas.map((i) => (
          <p className="post" key={i.id}>
            <Link href={`/vault/${i.id}`}>{i.title}</Link>
            <span className="lead">
              {' '}
              · {i.codename}
              {' '}
              · {i.contributions} Beitrag{i.contributions === 1 ? '' : 'e'}
            </span>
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
