import Link from 'next/link';
import { sql } from '../../lib/db';
import { getLang, t } from '../../lib/i18n';
import { requireMember } from '../../lib/session';
import { translate } from '../../lib/translate';
import { leave } from '../zugang/actions';
import { pitch } from './actions';
import Invite from './invite';
import s from '../zugang/zugang.module.css';

export const metadata = { title: 'Build together', robots: { index: false } };

function sanitizeQuery(raw) {
  return String(raw ?? '')
    .trim()
    .slice(0, 80)
    .replace(/[%_\\]/g, '');
}

export default async function Vault({ searchParams }) {
  const me = await requireMember();
  const { m } = await t();
  const lang = await getLang();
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

  const titles = await Promise.all(ideas.map((i) => translate(i.title, lang)));

  return (
    <main>
      <header className="page-head">
        <h2>{m.vaultTitle}</h2>
        <p className="lead">{m.welcome(me.codename)}</p>
      </header>

      <section aria-label={m.findIdeas}>
        <h2>{m.findIdeas}</h2>
        <form method="get" className={s.form} role="search">
          <label>
            {m.search}
            <input name="q" type="search" defaultValue={q} maxLength={80} placeholder={m.searchPh} autoComplete="off" />
          </label>
          <label>
            {m.sort}
            <select name="sort" defaultValue={sort}>
              <option value="newest">{m.newest}</option>
              <option value="oldest">{m.oldest}</option>
            </select>
          </label>
          <button type="submit">{m.filter}</button>
          {(q || sort === 'oldest') && (
            <p><Link href="/vault">{m.resetFilter}</Link></p>
          )}
        </form>
      </section>

      <section aria-label={m.ideas}>
        <h2>{m.ideas}</h2>
        {ideas.length === 0 && !q && <p className="empty">{m.noIdeas}</p>}
        {ideas.length === 0 && q && <p className="empty">{m.noHits(q)}</p>}
        {ideas.map((i, idx) => (
          <p className="post" key={i.id}>
            <Link href={`/vault/${i.id}`}>{titles[idx]}</Link>
            <span className="lead"> · {i.codename} · {m.contrib(i.contributions)}</span>
          </p>
        ))}
      </section>

      <section>
        <details className="panel">
          <summary>{m.newIdea}</summary>
          <form action={pitch} className={s.form}>
            <label>
              {m.title}
              <input name="title" required maxLength={100} autoComplete="off" />
            </label>
            <label>
              {m.body}
              <textarea name="body" rows={5} required maxLength={3000} />
            </label>
            <button>{m.publish}</button>
          </form>
        </details>
      </section>

      {isOwner && (
        <section>
          <details className="panel">
            <summary>{m.invite}</summary>
            <p className="lead">{m.inviteOnly}</p>
            <Invite />
          </details>
        </section>
      )}

      <section>
        <form action={leave} className={s.form}>
          <button type="submit">{m.logout}</button>
        </form>
      </section>
    </main>
  );
}
