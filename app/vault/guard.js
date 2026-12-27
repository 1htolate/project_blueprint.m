'use client';

import { useEffect } from 'react';

export default function Guard({ codename }) {
  useEffect(() => {
    const stop = (e) => {
      if (!e.target.closest?.('input, textarea, code')) e.preventDefault();
    };
    const types = ['copy', 'cut', 'contextmenu', 'dragstart'];
    types.forEach((t) => document.addEventListener(t, stop));
    document.body.classList.add('guarded');
    return () => {
      types.forEach((t) => document.removeEventListener(t, stop));
      document.body.classList.remove('guarded');
    };
  }, []);
  return (
    <div className="watermark" aria-hidden="true">
      {Array.from({ length: 40 }, (_, i) => (
        <span key={i}>{codename}</span>
      ))}
    </div>
  );
}
