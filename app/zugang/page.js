import Form from './form';
import Link from 'next/link';

export const metadata = { title: 'Zugang – Die Loge' };

export default function Zugang() {
  return (
    <main>
      <p><Link href="/">← Zur Startseite</Link></p>
      <h2>Zugang zur Loge</h2>
      <p className="lead">Codename und Passwort – kein Klarname, kein Profilbild.</p>
      <Form />
    </main>
  );
}
