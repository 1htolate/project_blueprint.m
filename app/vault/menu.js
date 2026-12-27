'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';

const LINKS = [
  { href: '/vault', label: 'Ideas' },
  { href: '/vault/signals', label: 'Signals' },
  { href: '/vault/lounge', label: 'Lounge' },
  { href: '/vault/markt', label: 'Market' },
  { href: '/vault/chancen', label: 'Opportunities' },
  { href: '/vault/projekte', label: 'Projects' },
];

export default function Menu() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [open]);

  const current = LINKS.find((l) =>
    l.href === '/vault' ? pathname === '/vault' : pathname.startsWith(l.href),
  );

  return (
    <>
      <div className="menu-bar">
        <button
          type="button"
          className="menu-toggle"
          aria-label="Open menu"
          aria-expanded={open}
          onClick={() => setOpen(true)}
        >
          <span />
          <span />
          <span />
        </button>
        <span className="menu-title">{current?.label ?? 'Vault'}</span>
      </div>

      {open && (
        <>
          <div className="menu-backdrop" onClick={() => setOpen(false)} aria-hidden="true" />
          <nav className="menu-drawer" aria-label="Vault sections">
            <button type="button" className="menu-close" onClick={() => setOpen(false)}>
              Close
            </button>
            {LINKS.map((l) => {
              const active =
                l.href === '/vault' ? pathname === '/vault' : pathname.startsWith(l.href);
              return (
                <Link
                  key={l.href}
                  href={l.href}
                  aria-current={active ? 'page' : undefined}
                  onClick={() => setOpen(false)}
                >
                  {l.label}
                </Link>
              );
            })}
          </nav>
        </>
      )}
    </>
  );
}
