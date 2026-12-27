import Link from 'next/link';
import { sql } from '../../../lib/db';
import { getLang, t } from '../../../lib/i18n';
import { requireMember } from '../../../lib/session';
import { translate } from '../../../lib/translate';
import { createOpportunity } from './actions';
import s from '../../zugang/zugang.module.css';

const CATS = ['Client / job', 'Partnership', 'Capital', 'Sales / marketing', 'Operations', 'Other'];
const KINDS = ['Offer', 'Seek'];
const STATUSES = ['Open', 'In talks', 'Filled', 'Done'];

function sanitize(raw) {
  return String(raw ?? '').trim().slice(0, 80).replace(/[%_\\]/g, '');
}

export default async function Opportunities({ searchParams }) {
  await requireMember();
  const { m } = await t();
  const lang = await getLang();
  const params = await searchParams;
  const q = sanitize(params.q);
  const category = CATS.includes(params.category) ? params.category : '';
  const kind = KINDS.includes(params.kind) ? params.kind : '';
  const status = STATUSES.includes(params.status) ? params.status : '';
  const pattern = q ? `%${q}%` : null;

  const rows = await sql`
    select o.id, o.title, o.category, o.kind, o.status, o.created, m.codename
    from opportunities o
    join members m on m.id = o.member
    where (${pattern}::text is null or o.title ilike ${pattern} or o.body ilike ${pattern})
      and (${category || null}::text is null or o.category = ${category || null})
      and (${kind || null}::text is null or o.kind = ${kind || null})
      and (${status || null}::text is null or o.status = ${status || null})
    order by o.id desc
    limit 100`;

  const titles = await Promise.all(rows.map((r) => translate(r.title, lang)));

  return (
    <main>
      <header className="page-head">
        <h2>{m.oppsTitle}</h2>
        <p className="lead">{m.oppsLead}</p>
      </header>

      <section aria-label={m.filter}>
        <h2>{m.filter}</h2>
        <form method="get" className={s.form} role="search">
          <label>{m.search}<input name="q" type="search" defaultValue={q} maxLength={80} placeholder={m.searchPh} /></label>
          <label>{m.category}
            <select name="category" defaultValue={category}>
              <option value="">{m.all}</option>
              {CATS.map((c) => <option key={c}>{c}</option>)}
            </select>
          </label>
          <label>{m.type}
            <select name="kind" defaultValue={kind}>
              <option value="">{m.all}</option>
              {KINDS.map((k) => <option key={k}>{k}</option>)}
            </select>
          </label>
          <label>{m.status}
            <select name="status" defaultValue={status}>
              <option value="">{m.all}</option>
              {STATUSES.map((st) => <option key={st}>{st}</option>)}
            </select>
          </label>
          <button type="submit">{m.apply}</button>
          {(q || category || kind || status) && <p><Link href="/vault/chancen">{m.clearFilters}</Link></p>}
        </form>
      </section>

      <section aria-label={m.listings}>
        <h2>{m.listings}</h2>
        {rows.length === 0 && !q && !category && !kind && !status && (
          <p className="empty">{m.noOpps}</p>
        )}
        {rows.length === 0 && (q || category || kind || status) && (
          <p className="empty">{m.noMatches}</p>
        )}
        {rows.map((r, i) => (
          <p className="post" key={r.id}>
            <span className="tag">{r.kind}</span>
            <span className="tag">{r.category}</span>
            <span className="tag">{r.status}</span>
            {' '}
            <Link href={`/vault/chancen/${r.id}`}>{titles[i]}</Link>
            <span className="lead"> · {r.codename}</span>
          </p>
        ))}
      </section>

      <section>
        <details className="panel">
          <summary>{m.newOpp}</summary>
          <form action={createOpportunity} className={s.form}>
            <label>{m.title}<input name="title" required maxLength={120} autoComplete="off" /></label>
            <label>{m.body}<textarea name="body" required maxLength={3000} rows={4} /></label>
            <label>{m.category}
              <select name="category" required>{CATS.map((c) => <option key={c}>{c}</option>)}</select>
            </label>
            <label>{m.type}
              <select name="kind" required>{KINDS.map((k) => <option key={k}>{k}</option>)}</select>
            </label>
            <label>{m.valueNote}<input name="value_note" maxLength={120} /></label>
            <label>{m.supportNote}<textarea name="support_note" maxLength={300} rows={2} /></label>
            <button>{m.publishOpp}</button>
          </form>
        </details>
      </section>
    </main>
  );
}
