import Link from 'next/link';
import { sql } from '../../../lib/db';
import { requireMember } from '../../../lib/session';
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

  return (
    <main>
      <header className="page-head">
        <h2>Opportunities</h2>
        <p className="lead">Structured offers and requests. Quick posts stay in Market.</p>
      </header>

      <section aria-label="Filter">
        <h2>Filter</h2>
        <form method="get" className={s.form} role="search">
          <label>Search<input name="q" type="search" defaultValue={q} maxLength={80} placeholder="Title or description" /></label>
          <label>Category
            <select name="category" defaultValue={category}>
              <option value="">All</option>
              {CATS.map((c) => <option key={c}>{c}</option>)}
            </select>
          </label>
          <label>Type
            <select name="kind" defaultValue={kind}>
              <option value="">All</option>
              {KINDS.map((k) => <option key={k}>{k}</option>)}
            </select>
          </label>
          <label>Status
            <select name="status" defaultValue={status}>
              <option value="">All</option>
              {STATUSES.map((st) => <option key={st}>{st}</option>)}
            </select>
          </label>
          <button type="submit">Apply</button>
          {(q || category || kind || status) && <p><Link href="/vault/chancen">Clear filters</Link></p>}
        </form>
      </section>

      <section aria-label="List">
        <h2>Listings</h2>
        {rows.length === 0 && !q && !category && !kind && !status && (
          <p className="empty">No opportunities yet. Post the first one.</p>
        )}
        {rows.length === 0 && (q || category || kind || status) && (
          <p className="empty">No matches for these filters.</p>
        )}
        {rows.map((r) => (
          <p className="post" key={r.id}>
            <span className="tag">{r.kind}</span>
            <span className="tag">{r.category}</span>
            <span className="tag">{r.status}</span>
            {' '}
            <Link href={`/vault/chancen/${r.id}`}>{r.title}</Link>
            <span className="lead"> · {r.codename}</span>
          </p>
        ))}
      </section>

      <section>
        <details className="panel">
          <summary>New opportunity</summary>
          <form action={createOpportunity} className={s.form}>
            <label>Title<input name="title" required maxLength={120} autoComplete="off" /></label>
            <label>Description<textarea name="body" required maxLength={3000} rows={4} /></label>
            <label>Category
              <select name="category" required>{CATS.map((c) => <option key={c}>{c}</option>)}</select>
            </label>
            <label>Type
              <select name="kind" required>{KINDS.map((k) => <option key={k}>{k}</option>)}</select>
            </label>
            <label>Value / capital (optional)<input name="value_note" maxLength={120} placeholder="e.g. ~50k or trade" /></label>
            <label>Support needed (optional)<textarea name="support_note" maxLength={300} rows={2} /></label>
            <button>Publish</button>
          </form>
        </details>
      </section>
    </main>
  );
}
