'use client';

import { useActionState, useState } from 'react';
import { enter } from './actions';
import s from './zugang.module.css';

export default function Form({ labels }) {
  const [state, action, pending] = useActionState(enter, {});
  const [mode, setMode] = useState('login');
  const join = mode === 'join';
  return (
    <form action={action} className={s.form}>
      <input type="hidden" name="mode" value={mode} />
      {join && <label>{labels.inviteCode}<input name="code" type="password" required autoComplete="off" /></label>}
      <label>{labels.codename}<input name="codename" required autoComplete="username" /></label>
      <label>{labels.password}<input name="password" type="password" required minLength={12} autoComplete="current-password" /></label>
      {state.error && <p role="alert">{state.error}</p>}
      <button disabled={pending}>{join ? labels.takeSeat : labels.enter}</button>
      <button type="button" onClick={() => setMode(join ? 'login' : 'join')}>
        {join ? labels.alreadyMember : labels.haveInvite}
      </button>
    </form>
  );
}
