'use server';

import { cookies } from 'next/headers';
import { revalidatePath } from 'next/cache';
import { LANGS } from '../../lib/i18n';

export async function setLang(form) {
  const lang = String(form.get('lang') ?? '');
  if (!LANGS.includes(lang)) return;
  (await cookies()).set('lang', lang, {
    path: '/',
    maxAge: 60 * 60 * 24 * 365,
    sameSite: 'lax',
  });
  revalidatePath('/', 'layout');
}
