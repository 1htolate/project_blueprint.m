import './globals.css';

export const metadata = {
  title: 'Die Loge',
  description: 'Ein geschlossener Kreis für 150 Unternehmer und Macher.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="de">
      <body>{children}</body>
    </html>
  );
}
