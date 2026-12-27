import './globals.css';

export const metadata = {
  title: 'The Lodge',
  description: 'A closed circle for 150 founders and builders.',
};

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#000000',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
