'use client';

import { useActionState, useState } from 'react';
import { enter } from './actions';
import s from './zugang.module.css';

export default function Form() {
  const [state, action, pending] = useActionState(enter, {});
  const [mode, setMode] = useState('login');
  const join = mode === 'join';
  return (
    <form action={action} className={s.form}>
      <input type="hidden" name="mode" value={mode} />
      {join && <label>Einladungscode<input name="code" type="password" required /></label>}
      <label>Codename (nicht dein echter Name)<input name="codename" required /></label>
      <label>Passwort (mindestens 12 Zeichen)<input name="password" type="password" required minLength={12} /></label>
      {state.error && <p role="alert">{state.error}</p>}
      <button disabled={pending}>{join ? 'Platz annehmen' : 'Eintreten'}</button>
      <button type="button" onClick={() => setMode(join ? 'login' : 'join')}>
        {join ? 'Ich bin schon Mitglied' : 'Ich habe eine Einladung'}
      </button>
    </form>
  );
}
