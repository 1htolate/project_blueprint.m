'use client';

import { useActionState } from 'react';
import { enter } from './actions';
import s from './zugang.module.css';

export default function Form() {
  const [state, action, pending] = useActionState(enter, {});
  return (
    <form action={action} className={s.form}>
      <label>Einladungscode
        <input name="code" type="password" required autoComplete="off" />
      </label>
      <label>Dein Codename (nicht dein echter Name)
        <input name="codename" required minLength={3} maxLength={20} autoComplete="off" />
      </label>
      {state.error && <p role="alert">{state.error}</p>}
      <button disabled={pending}>{pending ? 'Wird geprüft …' : 'Eintreten'}</button>
    </form>
  );
}
