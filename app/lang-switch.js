import { setLang } from './lang/actions';

export default function LangSwitch({ lang, label }) {
  return (
    <form action={setLang} className="lang" aria-label={label}>
      <input type="hidden" name="lang" value={lang === 'en' ? 'de' : 'en'} />
      <button type="submit" aria-pressed={lang === 'en' ? 'true' : 'false'}>
        {lang === 'en' ? 'EN · DE' : 'DE · EN'}
      </button>
    </form>
  );
}
