'use client';
import { useEffect, useState } from 'react';
import Header from '@/components/Header';
import { getGame } from '@/lib/data';

// 2.1.0 Journal — full editor comes in the next push; this shows what carried over from the quick log.
export default function Journal() {
  const [draft, setDraft] = useState(null);
  useEffect(() => {
    try { setDraft(JSON.parse(sessionStorage.getItem('backloggd:draft'))); } catch {}
  }, []);
  const game = draft && getGame(draft.gameId);
  return (
    <>
      <Header />
      <main className="page" style={{ paddingTop: 48 }}>
        <a href="/" className="t-title-semi-bold-16" style={{ color: 'var(--brand-lavender)' }}>← back to quick log</a>
        <h1 className="t-title-semi-bold-36">journal</h1>
        {game ? (
          <p className="t-note-semi-bold-16">carried over: {game.title} · {draft.status} · {draft.rating ?? '–'} stars · {draft.platform ?? 'no platform'} · {draft.hours ?? '–'} hrs</p>
        ) : <p className="t-body-regular-18">No draft yet. Start from the log button on home.</p>}
        <p className="t-body-regular-14" style={{ color: 'var(--text-light-tertiary)' }}>The journal editor is the next push.</p>
      </main>
    </>
  );
}
