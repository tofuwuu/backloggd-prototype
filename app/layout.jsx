import '@/styles/tokens.css';
import './globals.css';

export const metadata = {
  title: 'backloggd — prototype',
  description: 'A redesign prototype of Backloggd, the video game journal.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Funnel+Display:wght@400;600;800&family=Funnel+Sans:ital,wght@0,400;0,600;1,600&family=Geist+Mono:wght@600&display=swap"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
