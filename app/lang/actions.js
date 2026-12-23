'use server';

import { cookies } from 'next/headers';
import { revalidatePath } from 'next/cache';
import { DEFAULT_LANG, LANGS } from '../../lib/i18n';

export async function setLang(form) {
  const lang = String(form.get('lang') ?? '');
  const value = LANGS.includes(lang) ? lang : DEFAULT_LANG;
  (await cookies()).set('loge_lang', value, {
    httpOnly: true,
    secure: true,
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 24 * 365,
  });
  revalidatePath('/', 'layout');
}
