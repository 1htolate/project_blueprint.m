import Link from 'next/link';
import { sql } from '../../../lib/db';
import { requireMember } from '../../../lib/session';
import { createOpportunity } from './actions';
import s from '../../zugang/zugang.module.css';

const CATS = ['Auftrag/Kunde', 'Kooperation/Partner', 'Kapitalbedarf', 'Vertrieb/Marketing', 'Operative Unterstützung', 'Sonstiges'];
const KINDS = ['Angebot', 'Gesuch'];
const STATUSES = ['Offen', 'In Gesprächen', 'Vergeben', 'Erledigt'];

function sanitize(raw) {
  return String(raw ?? '').trim().slice(0, 80).replace(/[%_\\]/g, '');
}

export default async function Chancen({ searchParams }) {
  await requireMember();
  const params = await searchParams;
  const q = sanitize(params.q);
  const category = CATS.includes(params.category) ? params.category : '';
  const kind = KINDS.includes(params.kind) ? params.kind : '';
  const status = STATUSES.includes(params.status) ? params.status : '';
  const pattern = q ? `%${q}%` : null;

  // Filter serverseitig, parametrisiert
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
      <h2>Chancen</h2>
      <p className="lead">
        Konkrete Angebote und Gesuche – Auftrag, Kooperation, Kapital, Vertrieb.
        Der kurze Markt bleibt unter „Markt“.
      </p>

      <section aria-label="Filter">
        <form method="get" className={s.form} role="search">
          <label>Suche<input name="q" type="search" defaultValue={q} maxLength={80} placeholder="Titel oder Beschreibung" /></label>
          <label>Kategorie
            <select name="category" defaultValue={category}>
              <option value="">Alle</option>
              {CATS.map((c) => <option key={c}>{c}</option>)}
            </select>
          </label>
          <label>Typ
            <select name="kind" defaultValue={kind}>
              <option value="">Alle</option>
              {KINDS.map((k) => <option key={k}>{k}</option>)}
            </select>
          </label>
          <label>Status
            <select name="status" defaultValue={status}>
              <option value="">Alle</option>
              {STATUSES.map((st) => <option key={st}>{st}</option>)}
            </select>
          </label>
          <button type="submit">Filtern</button>
          {(q || category || kind || status) && <p><Link href="/vault/chancen">Filter zurücksetzen</Link></p>}
        </form>
      </section>

      <section aria-label="Liste">
        <h2>Einträge</h2>
        {rows.length === 0 && !q && !category && !kind && !status && (
          <p className="empty">Noch keine Chancen. Erstelle die erste.</p>
        )}
        {rows.length === 0 && (q || category || kind || status) && (
          <p className="empty">Keine Treffer für diese Filter.</p>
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
        <h2>Chance eintragen</h2>
        <form action={createOpportunity} className={s.form}>
          <label>Titel<input name="title" required maxLength={120} autoComplete="off" /></label>
          <label>Beschreibung<textarea name="body" required maxLength={3000} rows={4} /></label>
          <label>Kategorie
            <select name="category" required>{CATS.map((c) => <option key={c}>{c}</option>)}</select>
          </label>
          <label>Typ
            <select name="kind" required>{KINDS.map((k) => <option key={k}>{k}</option>)}</select>
          </label>
          <label>Wert / Kapitalbedarf (optional)<input name="value_note" maxLength={120} placeholder="z. B. ca. 50k oder Tausch" /></label>
          <label>Gesuchte Unterstützung (optional)<textarea name="support_note" maxLength={300} rows={2} /></label>
          <button>Veröffentlichen</button>
        </form>
      </section>
    </main>
  );
}
