import Form from './form';
import Link from 'next/link';
import { t } from '../../lib/i18n';

export async function generateMetadata() {
  const { m } = await t();
  return { title: `${m.accessTitle} – ${m.siteTitle}` };
}

export default async function Zugang() {
  const { m, lang } = await t();
  return (
    <main>
      <p><Link href="/">{m.backHome}</Link></p>
      <h2>{m.accessTitle}</h2>
      <p className="lead">{m.accessLead}</p>
      <Form labels={{
        inviteCode: m.inviteCode,
        codename: m.codename,
        password: m.password,
        enter: m.enter,
        takeSeat: m.takeSeat,
        alreadyMember: m.alreadyMember,
        haveInvite: m.haveInvite,
      }} />
    </main>
  );
}
