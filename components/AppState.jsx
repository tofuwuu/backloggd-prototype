'use client';
import { createContext, useContext, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { journal as seed } from '@/lib/data';

// App-wide state that has to survive page changes: the AI panel (open + conversation) and game statuses.
const Ctx = createContext(null);
export const useApp = () => useContext(Ctx);

export function AppState({ children }) {
  const [aiOpen, setAiOpen] = useState(false);
  const [chat, setChat] = useState([]);       // rendered messages
  const [step, setStep] = useState('start');  // where we are in the script
  const [statuses, setStatuses] = useState({}); // gameId → status (e.g. wishlist)
  const [entries, setEntries] = useState(seed);   // your journal, newest first
  const value = {
    aiOpen, setAiOpen, chat, setChat, step, setStep,
    statuses, setStatus: (id, s) => setStatuses((x) => ({ ...x, [id]: s })),
    resetAi: () => { setChat([]); setStep('start'); },
    entries,
    addEntry: (e) => setEntries((x) => [{ ...e, id: `new-${Date.now()}`, log: Math.max(...x.map((y) => y.log)) + 1 }, ...x]),
    // undo for "entry saved": drops the newest entry you wrote for that game this session
    removeLatestEntry: (gameId) => setEntries((x) => { const i = x.findIndex((y) => String(y.id).startsWith('new-') && y.gameId === gameId); return i < 0 ? x : [...x.slice(0, i), ...x.slice(i + 1)]; }),
  };
  const [flash, setFlash] = useState(false);
  const router = useRouter();
  // demo reset: back to a clean start between run-throughs
  const resetAll = () => {
    setAiOpen(false); setChat([]); setStep('start'); setStatuses({}); setEntries(seed);
    try { sessionStorage.clear(); } catch {}
    window.scrollTo(0, 0); router.push('/');
    setFlash(true); setTimeout(() => setFlash(false), 1600);
  };
  value.resetAll = resetAll;
  useEffect(() => {
    // shift + option/alt + r, or open any page with ?reset
    const key = (e) => { if (e.shiftKey && e.altKey && e.code === 'KeyR') { e.preventDefault(); resetAll(); } };
    window.addEventListener('keydown', key);
    if (new URLSearchParams(window.location.search).has('reset')) resetAll();
    return () => window.removeEventListener('keydown', key);
  }, []);
  return (
    <Ctx.Provider value={value}>
      {children}
      {flash && <p role="status" className="t-note-semi-bold-16 demo-reset">demo reset</p>}
    </Ctx.Provider>
  );
}
