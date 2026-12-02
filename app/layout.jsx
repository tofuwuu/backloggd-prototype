import '@/styles/tokens.css';
import './globals.css';
import '@/styles/cover-focus.css';
import { AppState } from '@/components/AppState';
import AiPanel from '@/components/ai/AiPanel';
import { MotionProvider } from '@/components/Motion';

export const metadata = {
  title: 'backloggd — prototype',
  description: 'A redesign prototype of Backloggd, the video game journal.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Funnel+Display:wght@400;600;800&family=Funnel+Sans:ital,wght@0,400;0,600;1,600&family=Geist+Mono:wght@600&display=swap"
        />
        {/* decide before first paint whether the splash runs (once per session per entry; ?splash replays) */}
        <script dangerouslySetInnerHTML={{ __html: `try{var k='backloggd:seen-'+(location.pathname.indexOf('/onboarding')===0?'logo':'splash');if((sessionStorage.getItem(k)!=='1'||/[?&]splash/.test(location.search))&&!matchMedia('(prefers-reduced-motion: reduce)').matches)document.documentElement.setAttribute('data-splash','')}catch(e){}` }} />
      </head>
      <body>
        <AppState>
          <MotionProvider>
            <AiPanel />
            <div className="app">{children}</div>
          </MotionProvider>
        </AppState>
      </body>
    </html>
  );
}
