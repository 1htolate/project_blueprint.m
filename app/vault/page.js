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
  const isOwner = me.codename.toLowerCase() === 'obsidian';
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
      <header className="page-head">
        <h2>The Vault</h2>
        <p className="lead">Welcome, {me.codename}.</p>
      </header>

      <section aria-label="Find ideas">
        <h2>Find ideas</h2>
        <form method="get" className={s.form} role="search">
          <label>
            Search
            <input name="q" type="search" defaultValue={q} maxLength={80} placeholder="Title or description" autoComplete="off" />
          </label>
          <label>
            Sort
            <select name="sort" defaultValue={sort}>
              <option value="newest">Newest first</option>
              <option value="oldest">Oldest first</option>
            </select>
          </label>
          <button type="submit">Filter</button>
          {(q || sort === 'oldest') && (
            <p><Link href="/vault">Reset filters</Link></p>
          )}
        </form>
      </section>

      <section aria-label="Ideas">
        <h2>Ideas</h2>
        {ideas.length === 0 && !q && <p className="empty">No ideas yet. Be the first.</p>}
        {ideas.length === 0 && q && <p className="empty">No results for “{q}”.</p>}
        {ideas.map((i) => (
          <p className="post" key={i.id}>
            <Link href={`/vault/${i.id}`}>{i.title}</Link>
            <span className="lead">
              {' '}· {i.codename} · {i.contributions === 1 ? '1 contribution' : `${i.contributions} contributions`}
            </span>
          </p>
        ))}
      </section>

      <section>
        <details className="panel">
          <summary>New idea</summary>
          <form action={pitch} className={s.form}>
            <label>
              Title
              <input name="title" required maxLength={100} autoComplete="off" />
            </label>
            <label>
              Description
              <textarea name="body" rows={5} required maxLength={3000} />
            </label>
            <button>Publish idea</button>
          </form>
        </details>
      </section>

      {isOwner && (
        <section>
          <details className="panel">
            <summary>Invite</summary>
            <p className="lead">Only you can issue invite codes.</p>
            <Invite />
          </details>
        </section>
      )}

      <section>
        <form action={leave} className={s.form}>
          <button type="submit">Sign out</button>
        </form>
      </section>
    </main>
  );
}
