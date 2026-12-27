'use client';

import { useTransition } from 'react';
import { setLang } from './lang/actions';

export default function LangSwitch({ lang }) {
  const [pending, start] = useTransition();
  return (
    <form
      className="lang"
      action={(fd) => start(() => setLang(fd))}
    >
      {['en', 'de', 'fr'].map((code) => (
        <button
          key={code}
          type="submit"
          name="lang"
          value={code}
          disabled={pending || lang === code}
          aria-pressed={lang === code}
        >
          {code.toUpperCase()}
        </button>
      ))}
    </form>
  );
}
