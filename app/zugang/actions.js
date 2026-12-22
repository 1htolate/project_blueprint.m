'use server';

import { redirect } from 'next/navigation';
import { codeMatches, createSession, endSession, isOpen } from '../../lib/session';

export async function enter(_state, form) {
  const code = String(form.get('code') ?? '').trim();
  const codename = String(form.get('codename') ?? '').trim();

  if (!isOpen()) return { error: 'Der Zugang ist noch nicht eröffnet.' };
  if (!/^[A-Za-z0-9ÄÖÜäöüß_-]{3,20}$/.test(codename)) {
    return { error: 'Codename: 3 bis 20 Zeichen, nur Buchstaben, Ziffern, _ und -.' };
  }
  if (!codeMatches(code)) return { error: 'Dieser Einladungscode ist nicht gültig.' };

  await createSession(codename);
  redirect('/vault');
}

export async function leave() {
  await endSession();
  redirect('/zugang');
}
