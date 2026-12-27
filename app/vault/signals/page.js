import { sql } from '../../../lib/db';
import { getLang, t } from '../../../lib/i18n';
import { requireMember } from '../../../lib/session';
import { translate } from '../../../lib/translate';
import { post, removeSignal } from '../board';
import s from '../../zugang/zugang.module.css';

export const metadata = { title: 'Signals' };

export default async function Signals() {
  const me = await requireMember();
  const { m } = await t();
  const lang = await getLang();

  await sql`delete from posts where kind = 'signal' and created < now() - interval '7 days'`;

  const rows = await sql`
    select p.id, p.body, p.member, m.codename,
      to_char(p.created, 'DD Mon, HH24:MI') as time
    from posts p
    join members m on m.id = p.member
    where p.kind = 'signal'
    order by p.id desc
    limit 100`;

  const bodies = await Promise.all(rows.map((r) => translate(r.body, lang)));

  return (
    <main>
      <header className="page-head">
        <h2>{m.signalsTitle}</h2>
        <p className="lead">{m.signalsLead}</p>
        <p className="lead">{m.signalsExpiry}</p>
      </header>

      <section aria-label="Feed">
        <h2>{m.feed}</h2>
        {rows.length === 0 && <p className="empty">{m.noSignals}</p>}
        {rows.map((r, i) => (
          <article className="post" key={r.id}>
            <p>
              <strong>{r.codename}</strong>{' '}
              <span className="lead">{r.time} UTC</span>
            </p>
            <p style={{ whiteSpace: 'pre-wrap', marginTop: '0.35rem' }}>{bodies[i]}</p>
            {r.member === me.id && (
              <form action={removeSignal} className={s.form} style={{ marginTop: '0.5rem' }}>
                <input type="hidden" name="id" value={r.id} />
                <button type="submit">{m.delete}</button>
              </form>
            )}
          </article>
        ))}
      </section>

      <section>
        <details className="panel">
          <summary>{m.newSignal}</summary>
          <form action={post} className={s.form}>
            <input type="hidden" name="kind" value="signal" />
            <label>
              {m.messageMax}
              <textarea name="body" required maxLength={280} rows={3} placeholder={m.signalPh} />
            </label>
            <button>{m.sendSignal}</button>
          </form>
        </details>
      </section>
    </main>
  );
}
