import { MAX_MEMBERS, MEMBERS } from '../lib/config';
import Link from 'next/link';

const seats = Array.from({ length: MAX_MEMBERS }, (_, i) => i < MEMBERS);

export default function Home() {
  return (
    <main>
      <header>
        <h1>Die Loge</h1>
        <p className="lead">
          Ein geschlossener Kreis für Unternehmer und Macher. Du trittst unter
          einem Codenamen auf, und deine Arbeit spricht für dich.
        </p>
      </header>

      <section aria-label="Mitgliederstand">
        <p className="count">{MEMBERS} von {MAX_MEMBERS} Plätzen belegt</p>
        <div className="seats" aria-hidden="true">
          {seats.map((taken, i) => <i key={i} className={taken ? 'taken' : ''} />)}
        </div>
      </section>

      <section>
        <h2>The Vault</h2>
        <p>Ideen vorstellen, gemeinsam weiterentwickeln und Teams bilden.</p>
        <h2>Faire Anteile</h2>
        <p>Wer Idee, Umsetzung, Kapital, Netzwerk oder Strategie einbringt, soll das nachvollziehbar dokumentiert sehen.</p>
        <h2>Zugang</h2>
        <p>Per Einladungscode und Codename. <Link href="/zugang">Zum Zugang →</Link></p>
      </section>
    </main>
  );
}
