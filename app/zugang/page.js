import Form from './form';
import Link from 'next/link';

export const metadata = { title: 'Access – The Lodge' };

export default function Zugang() {
  return (
    <main>
      <p><Link href="/">← Home</Link></p>
      <h2>Access</h2>
      <p className="lead">Codename and password – no real name, no profile photo.</p>
      <Form labels={{
        inviteCode: 'Invite code',
        codename: 'Codename (not your real name)',
        password: 'Password (at least 12 characters)',
        enter: 'Enter',
        takeSeat: 'Take seat',
        alreadyMember: 'I am already a member',
        haveInvite: 'I have an invite',
      }} />
    </main>
  );
}
