'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useRef, useState } from 'react';
import Icon from '@/components/Icon';
import Button from '@/components/Button';
import GenreGlyph from '@/components/GenreGlyph';
import StatusGroup from '@/components/inputs/StatusGroup';
import Rating from '@/components/inputs/Rating';
import Dropdown from '@/components/inputs/Dropdown';
import Field from '@/components/inputs/Field';
import { avatarFor } from '@/lib/avatars';
import { POPULAR_ALL, TRENDING_ALL, STEAM_IMPORT, PEOPLE, catalogGame, searchCatalog } from '@/lib/onboarding';
import { useLoading } from '@/components/Motion';
import styles from './onboarding.module.css';
import home from '../../components/home/Sections.module.css';

// Onboarding, from the Figma "ONBOARDING (mid-fi)" frames:
// 01 welcome → 02 profile → 03 connect → 03 add games (03b search) → 04 status → 05 top 5 → 06 taste → 07 friends → 08 privacy → 09 all set
const STEPS = ['welcome', 'profile', 'connect', 'games', 'status', 'top5', 'taste', 'friends', 'privacy', 'done'];
const PROGRESS = { profile: 1, connect: 1, games: 2, status: 3, top5: 4, taste: 5, friends: 6, privacy: 7 };
const STATUSES = ['playing', 'completed', 'backlog', 'shelved', 'abandoned'];
const GENRES = ['adventure', 'combat', 'tactical', 'simulation', 'tabletop', 'arcade'];
// genre buttons start dark, like the status chips' resting state (same palette steps)
const GENRE_DIM = { adventure: ['--mint-700', '--mint-800'], combat: ['--red-800', '--red-900'], tactical: ['--orange-700', '--orange-800'], simulation: ['--blue-800', '--blue-900'], tabletop: ['--violet-800', '--violet-900'], arcade: ['--yellow-700', '--yellow-800'] };
const PFPS = [1, 5, 13, 21, 26, 33].map((n) => `/avatars/pfp-${String(n).padStart(2, '0')}.jpg`);
const DEMO = { email: 'player01@gmail.com', password: 'hornet4ever', username: 'player01', display: 'player01', bio: 'Soulslikes, cozy farm sims and anything with a good map. Currently losing to Hornet.' };
// prototype shortcut: every field starts empty and fills with its demo text the moment it's clicked, so nobody has to type
const demoFill = (value, set, demo) => ({ value, onChange: (e) => set(e.target.value), onFocus: () => { if (!value) set(demo); } });

export default function Onboarding() {
  const router = useRouter();
  const loading = useLoading();
  const [step, setStep] = useState('welcome');
  const [profile, setProfile] = useState({ username: '', display: '', bio: '', pfp: null });
  const [connected, setConnected] = useState({});
  const [shelf, setShelf] = useState([]);            // game ids, in the order added
  const [imported, setImported] = useState(false);
  const [status, setStatus] = useState({});
  const [rating, setRating] = useState({});
  const [top5, setTop5] = useState([null, null, null, null, null]);
  const [genres, setGenres] = useState([]);
  const [often, setOften] = useState(null);
  const [following, setFollowing] = useState([]);
  const [privacy, setPrivacy] = useState({ journal: 'private', profile: 'public', playtime: 'friends', activity: 'friends' });

  // ?step=games etc. jumps straight to a step (handy for the demo)
  useEffect(() => { const s = new URLSearchParams(window.location.search).get('step'); if (STEPS.includes(s)) setStep(s); }, []);
  // steps cross-fade: the current one fades up and out, the next fades in
  const [leaving, setLeaving] = useState(false);
  const go = (s) => {
    setLeaving(true);
    setTimeout(() => { setStep(s); window.history.replaceState(null, '', s === 'welcome' ? '/onboarding' : `/onboarding?step=${s}`); window.scrollTo(0, 0); setLeaving(false); }, 200);
  };
  const next = () => go(STEPS[STEPS.indexOf(step) + 1] || 'done');
  const back = () => go(STEPS[Math.max(0, STEPS.indexOf(step) - 1)]);

  const importSteam = async () => { await loading(); setShelf((s) => [...new Set([...STEAM_IMPORT, ...s])]); setImported(true); go('games'); };
  const toggleGame = (id) => setShelf((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
  const addGame = (id) => setShelf((s) => (s.includes(id) ? s : [...s, id]));
  const statusOf = (id) => status[id] || 'playing'; // everything starts as playing

  return (
    <main className={`${styles.wrap} ${step === 'welcome' ? styles.welcomeWrap : ''} ${step === 'status' || step === 'friends' ? styles.wrapFit : ''} ${leaving ? styles.leaving : ''}`}>
      {step !== 'welcome' && step !== 'done' && (
        <nav className={styles.top}>
          <button className={`t-note-underline-12 ${styles.back}`} onClick={back}><Icon name="arrow-left" size={24} />back</button>
          <ol className={styles.progress} aria-label={`step ${PROGRESS[step]} of 7`}>
            {Array.from({ length: 7 }, (_, i) => <li key={i} className={i < PROGRESS[step] ? styles.done : ''} />)}
          </ol>
          <button className={`t-note-underline-12 ${styles.skip}`} onClick={next}>skip for now</button>
        </nav>
      )}

      {step === 'welcome' && <Welcome onNext={next} />}
      {step === 'profile' && <Profile profile={profile} setProfile={setProfile} onNext={next} />}
      {step === 'connect' && <Connect connected={connected} setConnected={setConnected} onImport={importSteam} onManual={() => go('games')} />}
      {step === 'games' && <Games shelf={shelf} toggle={toggleGame} add={addGame} imported={imported} onNext={next} onSkip={() => go('top5')} />}
      {step === 'status' && <Status shelf={shelf} statusOf={statusOf} setStatus={(id, v) => setStatus((s) => ({ ...s, [id]: v }))}
        setAll={(v) => setStatus(Object.fromEntries(shelf.map((id) => [id, v])))} rating={rating} setRating={(id, v) => setRating((r) => ({ ...r, [id]: v }))} imported={imported} onNext={next} />}
      {step === 'top5' && <Top5 shelf={shelf} top5={top5} setTop5={setTop5} onNext={next} />}
      {step === 'taste' && <Taste genres={genres} setGenres={setGenres} often={often} setOften={setOften} onNext={next} />}
      {step === 'friends' && <Friends following={following} setFollowing={setFollowing} onNext={next} />}
      {step === 'privacy' && <Privacy privacy={privacy} setPrivacy={setPrivacy} onNext={async () => { await loading(); next(); }} />}
      {step === 'done' && <Done profile={profile} shelf={shelf} statusOf={statusOf} top5={top5} following={following}
        onHome={() => {
          // hand the new account to the new-user home: what they picked here is all it knows about them
          try {
            sessionStorage.setItem('backloggd:newuser', JSON.stringify({
              username: profile.username, display: profile.display, pfp: profile.pfp, connected: Object.keys(connected).filter((k) => connected[k]),
              shelf: shelf.map((id) => ({ id, status: statusOf(id) })), top5: top5.filter(Boolean), genres, often, following,
            }));
          } catch {}
          router.push('/welcome');
        }} />}
    </main>
  );
}

/* 01 welcome */
function Welcome({ onNext }) {
  const [show, setShow] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const submit = (e) => { e.preventDefault(); onNext(); };
  return (
    <div className={styles.welcome}>
      <section className={styles.signup}>
        <form className={styles.signupForm} onSubmit={submit}>
          <img src="/logo.svg" alt="backloggd" width={133} height={58} className={styles.logo} />
          <h1 className="t-title-semi-bold-36">create your account</h1>
          <div className={styles.socials}>
            {[['steam', 'sign up with steam'], ['discord', 'sign up with discord'], ['google', 'continue with google']].map(([icon, label]) => (
              <button key={icon} type="button" className={`t-title-semi-bold-24 ${styles.social}`} onClick={onNext}>{label}<Icon name={icon} size={24} /></button>
            ))}
          </div>
          <p className={`t-note-semi-bold-12 ${styles.or}`}><span>or</span></p>
          <Field label="email"><input className={`t-body-regular-18 ${styles.input}`} type="email" autoComplete="off" {...demoFill(email, setEmail, DEMO.email)} /></Field>
          <Field label="password">
            <span className={styles.pw}>
              <input className={`t-body-regular-18 ${styles.input}`} type={show ? 'text' : 'password'} autoComplete="off" {...demoFill(password, setPassword, DEMO.password)} />
              <button type="button" className={`${styles.eye} ${show ? styles.eyeOn : ''}`} onClick={() => setShow((s) => !s)} aria-pressed={show} aria-label={show ? 'hide password' : 'show password'}><Icon name={show ? 'eye-off' : 'eye'} size={24} /></button>
            </span>
          </Field>
          <div className={styles.full}><Button type="submit" size="lg" iconRight="arrow-right">sign up</Button></div>
          <p className={`t-note-semi-bold-12 ${styles.center}`}>already have an account? <Link href="/" className={styles.u}>log in</Link></p>
        </form>
        <p className={`t-note-semi-bold-12 ${styles.terms}`}>by clicking “sign up”, you agree to our <a className={styles.u}>Terms of Service</a> and <a className={styles.u}>Privacy Policy</a>.</p>
      </section>
      <div className={styles.collage} aria-hidden="true"><video ref={(v) => { if (v && window.matchMedia('(prefers-reduced-motion: reduce)').matches) v.pause(); }} src="/onboarding/collage.mp4" poster="/onboarding/collage-poster.jpg" autoPlay muted loop playsInline preload="auto" /></div>
    </div>
  );
}

/* 02 profile */
function Profile({ profile, setProfile, onNext }) {
  const field = (k) => demoFill(profile[k], (v) => setProfile((p) => ({ ...p, [k]: v })), DEMO[k]);
  const pickPfp = () => setProfile((p) => ({ ...p, pfp: p.pfp == null ? 0 : (p.pfp + 1) % PFPS.length }));
  return (
    <section className={styles.step} style={{ width: 830 }}>
      <h1 className="t-title-semi-bold-36">set up your profile</h1>
      <div className={styles.profileRow}>
        <div className={styles.pfpCol}>
          {profile.pfp == null
            ? <button className={styles.pfpEmpty} onClick={pickPfp} aria-label="add a profile picture"><Icon name="add" size={48} /></button>
            : <img key={profile.pfp} src={PFPS[profile.pfp]} alt="your profile picture" className={styles.pfp} />}
          <button className={`t-note-underline-12 ${styles.linkBtn}`} onClick={pickPfp}>{profile.pfp == null ? 'add profile picture' : 'change profile picture'}</button>
        </div>
        <div className={styles.fields}>
          <Field label="username"><input className={`t-body-regular-18 ${styles.input}`} style={{ width: 434 }} autoComplete="off" {...field('username')} /></Field>
          <Field label="display name"><input className={`t-body-regular-18 ${styles.input}`} style={{ width: 434 }} autoComplete="off" {...field('display')} /></Field>
          <Field label="bio" optional><textarea className={`t-body-regular-18 ${styles.input} ${styles.textarea}`} {...field('bio')} /></Field>
          <div className={styles.right}><Button size="lg" iconRight="arrow-right" onClick={onNext} disabled={!profile.username.trim()}>continue</Button></div>
        </div>
      </div>
    </section>
  );
}

/* 03 connect platforms */
function Connect({ connected, setConnected, onImport, onManual }) {
  const rows = [['steam', 'Games · hours · achievements'], ['playstation', 'Games · trophies · hours'], ['xbox', 'Games · achievements · hours'], ['nintendo', 'No library sync · pick games manually']];
  const count = (connected.steam ? 214 : 0) + (connected.playstation ? 38 : 0) + (connected.xbox ? 12 : 0);
  return (
    <section className={styles.step} style={{ width: 1040 }}>
      <header className={styles.heading}><h1 className="t-title-semi-bold-36">bring your library with you</h1>
        <p className={`t-body-regular-18 ${styles.sub}`}>Connect where you play and we'll import your games and hours, so you don't start from zero.</p></header>
      <div className={styles.rows}>
        {rows.map(([p, meta]) => (
          <div key={p} className={styles.row}>
            <span className={styles.mark}>{p === 'steam' ? <Icon name="steam" size={28} /> : <span className="t-note-semi-bold-16">{p.slice(0, 2)}</span>}</span>
            <span className={styles.rowText}><span className="t-title-semi-bold-24">{p}</span><span className={`t-note-semi-bold-12 ${styles.muted}`}>{meta}</span></span>
            {p === 'nintendo'
              ? <Button variant="outline" onClick={onManual}>add manually</Button>
              : <Button variant="outline" icon={connected[p] ? 'check' : undefined} aria-pressed={!!connected[p]} onClick={() => setConnected((c) => ({ ...c, [p]: !c[p] }))}>{connected[p] ? 'connected' : 'connect'}</Button>}
          </div>
        ))}
      </div>
      <p className={`t-note-semi-bold-12 ${styles.muted}`}>We only read your library. We never post for you.</p>
      <div className={styles.footer}>
        <button className={`t-note-underline-12 ${styles.linkBtn}`} onClick={onManual}>i'd rather pick games myself</button>
        <Button size="lg" iconRight="arrow-right" onClick={onImport} disabled={!count}>{count ? `import ${count} games` : 'connect a platform'}</Button>
      </div>
    </section>
  );
}

/* 03 add games + 03b search
   the grid keeps loading as you scroll. prototype moment: the first cover you pick sets off a quick time-lapse that
   hovers, picks and shelves every loaded cover in turn, so the shelf fills up without twenty clicks */
const BATCH = 14;
function Games({ shelf, toggle, add, imported, onNext, onSkip }) {
  const [tab, setTab] = useState('popular');
  const [genre, setGenre] = useState(null);
  const [q, setQ] = useState('');
  const [shown, setShown] = useState(21);
  const [auto, setAuto] = useState(null); // { queue, i } while the time-lapse runs
  const started = useRef(false);
  const addRef = useRef(add); addRef.current = add;
  const sentinel = useRef(null), inputRef = useRef(null), listRef = useRef(null);
  const all = (tab === 'popular' ? POPULAR_ALL : TRENDING_ALL).filter((g) => !genre || g.genres?.includes(genre));
  const list = all.slice(0, shown);
  const results = useMemo(() => searchCatalog(q), [q]);
  const n = shelf.length;
  useEffect(() => setShown(21), [tab, genre]);
  // infinite scroll: load another two rows whenever the bottom of the grid comes into view
  useEffect(() => {
    const el = sentinel.current; if (!el) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) setShown((v) => v + BATCH); }, { rootMargin: '200px' });
    io.observe(el); return () => io.disconnect(); // re-observed after every batch, so it keeps loading while the bottom stays in view
  }, [tab, genre, shown]);
  // the time-lapse: a few covers, chosen at random, light up one at a time and drop onto the shelf
  useEffect(() => {
    if (!auto) return;
    if (auto.i >= auto.queue.length) { const t = setTimeout(() => setAuto(null), 250); return () => clearTimeout(t); }
    const id = auto.queue[auto.i], pick = auto.chosen.includes(id);
    // it speeds up as it goes, like a time-lapse: 420ms for the first pick, down to 220ms
    const step = Math.max(220, 420 - auto.i * 20);
    const t1 = pick ? setTimeout(() => addRef.current(id), step / 2) : null;
    const t2 = setTimeout(() => setAuto((a) => a && { ...a, i: a.i + 1 }), step);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, [auto]);
  useEffect(() => { const el = listRef.current; if (el) el.scrollTop = el.scrollHeight; }, [n]);
  const hot = auto && auto.queue[auto.i];
  const pickTile = (id) => {
    if (auto) return;
    if (!started.current && !shelf.includes(id)) {
      started.current = true;
      add(id);
      const ids = list.slice(0, 21).map((g) => g.id).filter((x) => x !== id && !shelf.includes(x));
      const chosen = [...ids].sort(() => Math.random() - 0.5).slice(0, 14); // 14 random covers (15 with yours), in random order
      setAuto({ queue: chosen, chosen, i: 0 });
      return;
    }
    toggle(id);
  };
  const clear = () => { setQ(''); inputRef.current?.blur(); };
  return (
    <section className={styles.gamesStep}>
      <div className={styles.gamesMain}>
        <header className={styles.heading}><h1 className="t-title-semi-bold-36">what have you played?</h1>
          <p className={`t-body-regular-18 ${styles.sub}`}>Pick at least 3 games to start your shelf. It doesn't have to be everything, you can add more anytime.</p></header>
        <div className={styles.searchWrap}>
          <label className={`${styles.search} ${q ? styles.searching : ''}`}>
            <input ref={inputRef} className="t-body-regular-24" placeholder="search 50,000+ games by name" value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => e.key === 'Escape' && clear()} aria-label="search games" />
            {q
              ? <button type="button" className={styles.clearBtn} onClick={(e) => { e.preventDefault(); clear(); }} aria-label="clear search"><Icon name="close" size={36} /></button>
              : <Icon name="search" size={36} />}
          </label>
          {q && (
            <div className={styles.results} role="listbox">
              {results.map((g) => { const on = shelf.includes(g.id); return (
                <button key={g.id} className={styles.result} onClick={() => { toggle(g.id); }} role="option" aria-selected={on}>
                  {g.cover ? <img src={g.cover} alt="" /> : <span className={styles.noArt}><Icon name="game" size={28} /></span>}
                  <span className={styles.rowText}><span className="t-title-semi-bold-24">{g.title}</span><span className={`t-note-semi-bold-12 ${styles.muted}`}>{g.year} · {g.studio}</span></span>
                  <span className={`t-note-semi-bold-16 ${styles.resultState} ${on ? styles.lav : ''}`}><Icon name={on ? 'check' : 'add'} size={24} />{on ? 'on your shelf' : 'add'}</span>
                </button>
              ); })}
              {!results.length && <p className={`t-note-semi-bold-12 ${styles.muted}`}>No games match “{q}”.</p>}
              <a className={`t-note-underline-12 ${styles.muted}`}>Can't find it? Request a game →</a>
            </div>
          )}
        </div>
        <div className={styles.filters}>
          {['popular', 'trending'].map((t) => <button key={t} className={`t-note-semi-bold-12 ${styles.tab} ${tab === t ? styles.tabOn : ''}`} onClick={() => setTab(t)}>{t[0].toUpperCase() + t.slice(1)}</button>)}
          <Dropdown label="genre" size="sm" value={genre} placeholder="genre" options={['all genres', ...GENRES]} onChange={(v) => setGenre(v === 'all genres' ? null : v)} />
        </div>
        <div className={`${styles.grid} ${q ? styles.dim : ''} ${auto ? styles.busy : ''}`}>
          {list.map((g) => { const on = shelf.includes(g.id); return (
            <button key={g.id} className={`${styles.tile} ${on ? styles.tileOn : ''} ${hot === g.id ? styles.tileHot : ''}`} onClick={() => pickTile(g.id)} aria-pressed={on} aria-label={`${on ? 'remove' : 'add'} ${g.title}`}>
              <img src={g.cover} alt="" loading="lazy" />
              <span className={styles.tileHover}><Icon name={on ? 'close' : 'add'} size={36} /></span>
              {on && <span className={styles.check}><Icon name="check" size={24} /></span>}
            </button>
          ); })}
        </div>
        {list.length < all.length
          ? <span ref={sentinel} className={styles.sentinel} aria-hidden="true" />
          : <p className={`t-note-semi-bold-12 ${styles.muted}`}>That's every cover for now. Search to find anything else.</p>}
      </div>
      <aside className={styles.shelfPanel}>
        <div className={styles.between}><h2 className="t-title-semi-bold-24">your shelf</h2><span className={`t-note-semi-bold-12 ${styles.lav}`}>{n} {n === 1 ? 'game' : 'games'}</span></div>
        <span className={styles.meter}><span style={{ width: `${Math.min(100, (n / 8) * 100)}%` }} /></span>
        <p className={`t-note-semi-bold-12 ${styles.muted}`}>{n < 3 ? `Pick ${3 - n} more to start your shelf.` : `Nice! ${n} games added. The more you add, the better your recommendations.`}</p>
        <ul className={styles.shelfList} ref={listRef}>
          {shelf.map((id) => { const g = catalogGame(id); return (
            <li key={id} className={styles.shelfItem}>
              {g.cover ? <img src={g.cover} alt="" /> : <span className={styles.noArtSm} />}
              <span className="t-note-semi-bold-12">{g.title}</span>
              <button aria-label={`remove ${g.title}`} onClick={() => toggle(id)}><Icon name="close" size={16} /></button>
            </li>
          ); })}
        </ul>
        <div className={styles.shelfFoot}>
          <Button size="lg" iconRight="arrow-right" disabled={n < 3 || !!auto} onClick={onNext}>continue with {n} games</Button>
          <button className={`t-note-underline-12 ${styles.linkBtn} ${styles.muted}`} onClick={onSkip}>skip, i'll add games later</button>
        </div>
        {imported && <p className={`t-note-semi-bold-12 ${styles.muted}`}>5 picked from your Steam library to start.</p>}
      </aside>
    </section>
  );
}

/* 04 set status */
function Status({ shelf, statusOf, setStatus, setAll, rating, setRating, imported, onNext }) {
  return (
    <section className={`${styles.step} ${styles.fit}`} style={{ width: 1240 }}>
      <header className={styles.heading}><h1 className="t-title-semi-bold-36">where are you with these?</h1>
        <p className={`t-body-regular-18 ${styles.sub}`}>Tap a status for each game. No dates or hours needed, just a rough idea. Rating is optional.</p></header>
      <div className={styles.setAll}><span className={`t-note-semi-bold-12 ${styles.muted}`}>set all to</span>
        <Dropdown label="set all to" size="sm" value={null} placeholder="pick a status" format={(v) => v} options={STATUSES.map((s) => ({ value: s }))} onChange={setAll} /></div>
      <div className={`${styles.rows} ${styles.scrollRows}`}>
        {shelf.map((id) => { const g = catalogGame(id); return (
          <div key={id} className={`${styles.row} ${styles.statusRow}`}>
            {g.cover ? <img src={g.cover} alt="" className={styles.rowCover} /> : <span className={`${styles.rowCover} ${styles.noArt}`} />}
            <span className={styles.rowText}><span className="t-title-semi-bold-24">{g.title}</span><span className={`t-note-semi-bold-12 ${styles.muted}`}>{imported && ['resident-evil-2', 'gears-of-war-e-day', 'hollow-knight', 'super-smash-bros-ultimate', 'elden-ring'].includes(id) ? 'from Steam' : 'just added'}</span></span>
            <StatusGroup options={STATUSES} value={statusOf(id)} onChange={(v) => setStatus(id, v)} />
            <Rating value={rating[id] ?? null} onChange={(v) => setRating(id, v)} />
          </div>
        ); })}
        {!shelf.length && <p className={`t-body-regular-18 ${styles.muted}`}>Your shelf is empty. Go back to add a few games, or skip for now.</p>}
      </div>
      <div className={styles.footer}><p className={`t-note-semi-bold-12 ${styles.muted}`}>You can change any of these later from your library.</p>
        <Button size="lg" iconRight="arrow-right" onClick={onNext}>continue</Button></div>
    </section>
  );
}

/* 05 top 5 */
function Top5({ shelf, top5, setTop5, onNext }) {
  const [q, setQ] = useState('');
  const pick = (id) => setTop5((t) => {
    if (t.includes(id)) return t.map((x) => (x === id ? null : x));
    const i = t.indexOf(null); if (i < 0) return t;
    const n = [...t]; n[i] = id; return n;
  });
  const pool = q ? searchCatalog(q).filter((g) => g.cover).map((g) => g.id) : shelf;
  return (
    <section className={styles.step} style={{ width: 1240 }}>
      <header className={styles.heading}><h1 className="t-title-semi-bold-36">pick your top 5</h1>
        <p className={`t-body-regular-18 ${styles.sub}`}>Your all-time favorites sit at the top of your profile. It's the first thing people see.</p></header>
      <div className={styles.slots}>
        {top5.map((id, i) => { const g = id && catalogGame(id); return g
          ? <button key={i} className={styles.slotFilled} onClick={() => pick(id)} aria-label={`remove ${g.title} from #${i + 1}`}><img src={g.cover} alt="" /><span className={`t-note-semi-bold-12 ${styles.rank}`}>#{i + 1}</span><span className={styles.tileHover}><Icon name="close" size={36} /></span></button>
          : <div key={i} className={`${styles.slot} ${i === top5.indexOf(null) ? styles.slotNext : ''}`}><span className={`t-note-semi-bold-12 ${styles.muted}`}>#{i + 1}</span></div>; })}
      </div>
      <label className={`${styles.search} ${styles.searchSm}`}>
        <input className="t-body-regular-18" placeholder="search for a game" value={q} onChange={(e) => setQ(e.target.value)} aria-label="search for a favorite" />
        {q ? <button type="button" className={styles.clearBtn} onClick={(e) => { e.preventDefault(); setQ(''); }} aria-label="clear search"><Icon name="close" size={24} /></button> : <Icon name="search" size={24} />}
      </label>
      <h2 className="t-title-semi-bold-24">{q ? 'results' : 'from your shelf'}</h2>
      <div className={styles.shelfRow}>
        {pool.map((id) => { const g = catalogGame(id); const r = top5.indexOf(id); if (!g?.cover) return null; return (
          <button key={id} className={`${styles.small} ${r >= 0 ? styles.smallOn : ''}`} onClick={() => pick(id)} aria-pressed={r >= 0} aria-label={`${r >= 0 ? 'remove' : 'add'} ${g.title}`}>
            <img src={g.cover} alt="" />{r >= 0 && <span className={`t-note-semi-bold-12 ${styles.badge}`}>#{r + 1}</span>}
          </button>
        ); })}
      </div>
      <div className={styles.right}><Button size="lg" iconRight="arrow-right" onClick={onNext}>continue</Button></div>
    </section>
  );
}

/* 06 your taste */
function Taste({ genres, setGenres, often, setOften, onNext }) {
  const toggle = (g) => setGenres((s) => (s.includes(g) ? s.filter((x) => x !== g) : [...s, g]));
  return (
    <section className={styles.step} style={{ width: 1040 }}>
      <header className={styles.heading}><h1 className="t-title-semi-bold-36">what are you into?</h1>
        <p className={`t-body-regular-18 ${styles.sub}`}>We'll use this to personalize home: “Because you liked…”, hidden gems, and what friends are playing.</p></header>
      <h2 className="t-title-semi-bold-24">genres you love</h2>
      <div className={styles.genreGrid}>
        {GENRES.map((g) => (
          <button key={g} className={`t-title-semi-bold-36 ${home.genreBtn} ${home['g-' + g]} ${styles.genre} ${genres.includes(g) ? styles.genreOn : ''}`} style={{ '--dim': `var(${GENRE_DIM[g][0]})`, '--dim-text': `var(${GENRE_DIM[g][1]})` }} aria-pressed={genres.includes(g)} onClick={() => toggle(g)}>
            <GenreGlyph genre={g} size={64} />{g}
          </button>
        ))}
      </div>
      <header className={styles.heading}><h2 className="t-title-semi-bold-24">how often do you play?</h2>
        <p className={`t-body-regular-18 ${styles.sub}`}>Helps us suggest games that fit your time, e.g. “short games for your weekend.”</p></header>
      <div className={styles.chips} role="radiogroup" aria-label="how often do you play">
        {['a little every day', 'mostly weekends', 'binge, then break', 'whenever i can'].map((o) => (
          <button key={o} role="radio" aria-checked={often === o} className={`t-title-semi-bold-16 ${styles.chip} ${often === o ? styles.chipOn : ''}`} onClick={() => setOften(o)}>{o}</button>
        ))}
      </div>
      <div className={styles.right}><Button size="lg" iconRight="arrow-right" onClick={onNext}>continue</Button></div>
    </section>
  );
}

/* 07 find friends */
function Friends({ following, setFollowing, onNext }) {
  const [tab, setTab] = useState('similar');
  const [q, setQ] = useState('');
  const [copied, setCopied] = useState(false);
  const toggle = (u) => setFollowing((f) => (f.includes(u) ? f.filter((x) => x !== u) : [...f, u]));
  const people = tab === 'search' && q ? PEOPLE.filter((p) => p.user.includes(q.toLowerCase())) : PEOPLE;
  return (
    <section className={`${styles.step} ${styles.fit}`} style={{ width: 1040 }}>
      <header className={styles.heading}><h1 className="t-title-semi-bold-36">find your people</h1>
        <p className={`t-body-regular-18 ${styles.sub}`}>Follow players who like what you like, or invite friends with a link.</p></header>
      <div className={styles.filters}>
        {[['similar', `similar taste · ${PEOPLE.length}`], ['search', 'search by username'], ['invite', 'invite with a link']].map(([k, l]) => (
          <button key={k} className={`t-note-semi-bold-12 ${styles.tab} ${tab === k ? styles.tabOn : ''}`} onClick={() => setTab(k)}>{l}</button>
        ))}
      </div>
      {tab === 'search' && <label className={`${styles.search} ${styles.searchSm}`}><input className="t-body-regular-18" placeholder="search by username" value={q} onChange={(e) => setQ(e.target.value)} aria-label="search by username" autoFocus />{q ? <button type="button" className={styles.clearBtn} onClick={(e) => { e.preventDefault(); setQ(''); }} aria-label="clear search"><Icon name="close" size={24} /></button> : <Icon name="search" size={24} />}</label>}
      {tab === 'invite'
        ? <div className={styles.row}><span className={styles.rowText}><span className="t-title-semi-bold-24">backloggd.com/invite/player01</span><span className={`t-note-semi-bold-12 ${styles.muted}`}>anyone with the link can follow you back</span></span>
            <Button variant={copied ? 'outline' : 'fill'} icon={copied ? 'check' : undefined} onClick={() => setCopied(true)}>{copied ? 'copied' : 'copy link'}</Button></div>
        : <div className={`${styles.rows} ${styles.scrollRows}`}>
            {people.map((p) => { const on = following.includes(p.user); return (
              <div key={p.user} className={styles.row}>
                <img src={avatarFor(p.user)} alt="" className={styles.avatar} />
                <span className={styles.rowText}><span className="t-title-semi-bold-24">{p.user}</span><span className={`t-note-semi-bold-12 ${styles.muted}`}>{p.common} games in common · loves {p.loves.replace(/\b[a-z]/g, (c) => c.toUpperCase())}</span></span>
                <Button variant={on ? 'outline' : 'fill'} iconRight={on ? undefined : 'arrow-right'} aria-pressed={on} onClick={() => toggle(p.user)}>{on ? 'following' : 'follow'}</Button>
              </div>
            ); })}
          </div>}
      <div className={styles.footer}>
        <button className={`t-note-underline-12 ${styles.linkBtn}`} onClick={() => setFollowing(PEOPLE.map((p) => p.user))}>Follow all {PEOPLE.length}</button>
        <Button size="lg" iconRight="arrow-right" onClick={onNext}>continue</Button>
      </div>
    </section>
  );
}

/* 08 privacy */
function Privacy({ privacy, setPrivacy, onNext }) {
  const rows = [['journal', 'your entries, notes and screenshots'], ['profile', 'favorites, reviews and pinned stats'], ['playtime', 'show hours played on your profile'], ['activity', "show what you're playing in friends' feeds"]];
  const icon = { public: 'globe', friends: 'friends', private: 'lock' };
  return (
    <section className={styles.step} style={{ width: 1040 }}>
      <header className={styles.heading}><h1 className="t-title-semi-bold-36">you decide what's public</h1>
        <p className={`t-body-regular-18 ${styles.sub}`}>Your journal is private by default. Pin anything to your profile when you want to share it.</p></header>
      <div className={styles.rows}>
        {rows.map(([k, d]) => (
          <div key={k} className={styles.row}>
            <span className={styles.rowText}><span className="t-title-semi-bold-24">{k}</span><span className={`t-note-semi-bold-12 ${styles.muted}`}>{d}</span></span>
            <Dropdown label={`${k} privacy`} size="sm" align="right" value={privacy[k]} icon={icon[privacy[k]]}
              options={['public', 'friends', 'private'].map((v) => ({ value: v, icon: icon[v] }))} onChange={(v) => setPrivacy((p) => ({ ...p, [k]: v }))} />
          </div>
        ))}
      </div>
      <div className={styles.right}><Button size="lg" iconRight="arrow-right" onClick={onNext}>finish setup</Button></div>
    </section>
  );
}

/* 09 you're all set: confetti + the logo mark assembling */
function Done({ profile, shelf, statusOf, top5, following, onHome }) {
  const count = (s) => shelf.filter((id) => statusOf(id) === s).length;
  const favs = top5.filter(Boolean).length ? top5.filter(Boolean) : shelf.slice(0, 5);
  const mix = useMemo(() => {
    const c = {}; let t = 0;
    for (const id of shelf) for (const g of catalogGame(id)?.genres || []) { c[g] = (c[g] || 0) + 1; t++; }
    return Object.entries(c).sort((a, b) => b[1] - a[1]).map(([g, n]) => [g, Math.round((n / t) * 100)]);
  }, [shelf]);
  const confetti = useMemo(() => Array.from({ length: 70 }, (_, i) => ({
    left: Math.random() * 100, delay: Math.random() * 0.6, dur: 1.6 + Math.random() * 1.4, rot: Math.random() * 720 - 360,
    size: 6 + Math.round(Math.random() * 8), color: ['var(--brand-lavender)', 'var(--genre-adventure)', 'var(--genre-combat)', 'var(--genre-arcade)', 'var(--genre-simulation)', 'var(--genre-tactical)', 'var(--genre-tabletop)'][i % 7],
  })), []);
  return (
    <section className={`${styles.step} ${styles.doneStep}`} style={{ width: 1040 }}>
      <div className={styles.confetti} aria-hidden="true">
        {confetti.map((c, i) => <i key={i} style={{ left: `${c.left}%`, width: c.size, height: c.size, background: c.color, animationDelay: `${c.delay}s`, animationDuration: `${c.dur}s`, '--rot': `${c.rot}deg` }} />)}
      </div>
      <img src="/logo.svg" alt="backloggd" className={styles.doneLogo} width={180} height={79} />
      <header className={styles.heading}><h1 className="t-title-semi-bold-36">{profile.display || profile.username ? `you're all set, ${profile.display || profile.username}!` : "you're all set!"}</h1>
        <p className={`t-body-regular-18 ${styles.sub}`}>Your shelf has a head start. Keep adding games whenever you remember one.</p></header>
      <div className={styles.card}>
        <div className={styles.who}>
          {profile.pfp == null ? <span className={`${styles.whoPfp} ${styles.whoPfpEmpty}`}><Icon name="profile" size={36} /></span> : <img src={PFPS[profile.pfp]} alt="" className={styles.whoPfp} />}
          <span className={styles.rowText}><span className="t-title-semi-bold-24">{profile.display || profile.username || 'your profile'}</span><span className={`t-note-semi-bold-12 ${styles.muted}`}>{profile.username ? `@${profile.username} · ` : ''}Following {following.length}</span></span>
        </div>
        <div className={styles.stats}>
          {[[shelf.length, 'games'], [count('completed'), 'completed'], [count('playing'), 'playing'], [count('backlog'), 'in backlog']].map(([n, l]) => (
            <div key={l} className={styles.stat}><span className="t-title-semi-bold-36">{n}</span><span className={`t-note-semi-bold-12 ${styles.muted}`}>{l}</span></div>
          ))}
        </div>
        <h2 className="t-title-semi-bold-24">top 5 favorites</h2>
        {favs.length
          ? <div className={styles.favs}>{favs.map((id) => { const g = catalogGame(id); return g?.cover ? <img key={id} src={g.cover} alt={g.title} /> : null; })}</div>
          : <p className={`t-body-regular-18 ${styles.sub}`}>No favorites yet. Pick them anytime from your profile.</p>}
        {mix.length > 0 && <>
          <span className={styles.mixBar}>{mix.map(([g, p]) => <span key={g} style={{ width: `${p}%`, background: `var(--genre-${g})` }} />)}</span>
          <p className={`t-note-semi-bold-12 ${styles.muted}`}>Genre mix · {mix.slice(0, 4).map(([g, p]) => `${g[0].toUpperCase() + g.slice(1)} ${p}%`).join(' · ')}</p>
        </>}
      </div>
      <div className={styles.right}><Button size="lg" iconRight="arrow-right" onClick={onHome}>start exploring</Button></div>
    </section>
  );
}
