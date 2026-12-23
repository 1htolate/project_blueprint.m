import Link from 'next/link';
import { sql } from '../../lib/db';
import { requireMember } from '../../lib/session';
import { t } from '../../lib/i18n';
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
  const { m } = await t();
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
      <h2>{m.vaultTitle}</h2>
      <p>{m.welcome(me.codename)}</p>

      <section aria-label={m.findIdeas}>
        <h2>{m.findIdeas}</h2>
        <form method="get" className={s.form} role="search">
          <label>
            {m.search}
            <input
              name="q"
              type="search"
              defaultValue={q}
              maxLength={80}
              placeholder={m.searchPh}
              autoComplete="off"
            />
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
            <p>
              <Link href="/vault">{m.resetFilter}</Link>
            </p>
          )}
        </form>
      </section>

      <section aria-label={m.ideas}>
        <h2>{m.ideas}</h2>
        {ideas.length === 0 && !q && <p className="empty">{m.noIdeas}</p>}
        {ideas.length === 0 && q && <p className="empty">{m.noHits(q)}</p>}
        {ideas.map((i) => (
          <p className="post" key={i.id}>
            <Link href={`/vault/${i.id}`}>{i.title}</Link>
            <span className="lead">
              {' '}· {i.codename}{' '}· {m.contrib(i.contributions)}
            </span>
          </p>
        ))}
      </section>

      <section>
        <h2>{m.pitch}</h2>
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
      </section>

      <section>
        <h2>{m.invite}</h2>
        <Invite />
      </section>

      <section>
        <form action={leave} className={s.form}>
          <button type="submit">{m.logout}</button>
        </form>
      </section>
    </main>
  );
}
