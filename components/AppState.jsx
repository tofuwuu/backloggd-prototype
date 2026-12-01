'use client';
import { createContext, useContext, useState } from 'react';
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
  };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
