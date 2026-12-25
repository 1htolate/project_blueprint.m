import Link from 'next/link';
import { notFound } from 'next/navigation';
import { sql } from '../../../../lib/db';
import { requireMember } from '../../../../lib/session';
import { expressInterest, setStatus } from '../actions';
import s from '../../../zugang/zugang.module.css';

const STATUSES = ['Open', 'In talks', 'Filled', 'Done'];

export default async function OpportunityDetail({ params }) {
  const me = await requireMember();
  const id = Number((await params).id);
  if (!Number.isInteger(id)) notFound();

  const [op] = await sql`
    select o.*, m.codename
    from opportunities o
    join members m on m.id = o.member
    where o.id = ${id}`;
  if (!op) notFound();

  const isOwner = op.member === me.id;
  const interests = isOwner
    ? await sql`select i.note, i.created, m.codename from opportunity_interest i
        join members m on m.id = i.member where i.opportunity = ${id} order by i.id desc`
    : [];
  const [mine] = !isOwner
    ? await sql`select note from opportunity_interest where opportunity = ${id} and member = ${me.id}`
    : [];

  return (
    <main>
      <p><Link href="/vault/chancen">← All opportunities</Link></p>
      <header className="page-head">
        <h2>{op.title}</h2>
        <p>
          <span className="tag">{op.kind}</span>
          <span className="tag">{op.category}</span>
          <span className="tag">{op.status}</span>
        </p>
        <p className="lead">by {op.codename}</p>
      </header>

      <section>
        <p style={{ whiteSpace: 'pre-wrap' }}>{op.body}</p>
        {op.value_note && <p className="lead">Value / capital: {op.value_note}</p>}
        {op.support_note && <p className="lead">Support: {op.support_note}</p>}
      </section>

      {isOwner && (
        <section>
          <h2>Status</h2>
          <form action={setStatus} className={s.form}>
            <input type="hidden" name="id" value={id} />
            <label>
              Status
              <select name="status" defaultValue={op.status}>
                {STATUSES.map((st) => <option key={st}>{st}</option>)}
              </select>
            </label>
            <button>Save</button>
          </form>
          <h2>Interest (private)</h2>
          {interests.length === 0 && <p className="empty">No interest yet.</p>}
          {interests.map((i, idx) => (
            <p className="post" key={idx}>
              <strong>{i.codename}</strong>
              {i.note ? `: ${i.note}` : ''}
            </p>
          ))}
        </section>
      )}

      {!isOwner && (
        <section>
          <h2>Express interest</h2>
          <p className="lead">Only the owner sees your codename and message.</p>
          <form action={expressInterest} className={s.form}>
            <input type="hidden" name="id" value={id} />
            <label>
              Short note (optional)
              <textarea name="note" maxLength={500} rows={3} defaultValue={mine?.note ?? ''} />
            </label>
            <button>{mine ? 'Update interest' : 'Send interest'}</button>
          </form>
        </section>
      )}
    </main>
  );
}
