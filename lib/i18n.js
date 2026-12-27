// Platform is English-only. Kept as a no-op shim so accidental imports fail soft.
export const DEFAULT_LANG = 'en';
export const LANGS = ['en'];

export async function getLang() {
  return 'en';
}

export async function t() {
  return { lang: 'en', m: {} };
}
