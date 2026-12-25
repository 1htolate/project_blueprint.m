'use client';

import { useActionState } from 'react';
import { invite } from './actions';
import s from '../zugang/zugang.module.css';

export default function Invite() {
  const [state, action, pending] = useActionState(invite, {});
  return (
    <form action={action} className={s.form}>
      <button disabled={pending}>Generate invite</button>
      {state.code && (
        <p className="alert">
          Visible once: <code style={{ wordBreak: 'break-all' }}>{state.code}</code>
        </p>
      )}
      {state.error && <p role="alert">{state.error}</p>}
    </form>
  );
}
