import '@/styles/tokens.css';
import './globals.css';
import '@/styles/cover-focus.css';
import { AppState } from '@/components/AppState';
import AiPanel from '@/components/ai/AiPanel';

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
      <body>
        <AppState>
          <AiPanel />
          <div className="app">{children}</div>
        </AppState>
      </body>
    </html>
  );
}
