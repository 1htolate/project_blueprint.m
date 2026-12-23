import './globals.css';
import { getLang, t } from '../lib/i18n';
import LangSwitch from './lang-switch';

export async function generateMetadata() {
  const { m } = await t();
  return {
    title: m.siteTitle,
    description: m.siteDesc,
  };
}

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#000000',
};

export default async function RootLayout({ children }) {
  const lang = await getLang();
  const { m } = await t();
  return (
    <html lang={lang}>
      <body>
        <div className="lang-bar">
          <LangSwitch lang={lang} label={m.language} />
        </div>
        {children}
      </body>
    </html>
  );
}
