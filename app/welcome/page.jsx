'use client';
import { useEffect, useMemo, useState } from 'react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import Button from '@/components/Button';
import Icon from '@/components/Icon';
import LogButton from '@/components/LogButton';
import LogEntryModal from '@/components/LogEntryModal';
import Shelf from '@/components/home/Shelf';
import { Activity, Featured, GameRow, GenreRow } from '@/components/home/Sections';
import { catalogGame, PEOPLE, TRENDING } from '@/lib/onboarding';
import { avatarFor } from '@/lib/avatars';
import { getGame } from '@/lib/data';
import { titleCase } from '@/lib/titleCase';
import { TODAY } from '@/lib/today';
import home from '@/data/home.json';
import pageStyles from '../page.module.css';
import styles from './welcome.module.css';

const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const ACT_DATE = `${String(TODAY.getMonth() + 1).padStart(2, '0')}.${String(TODAY.getDate()).padStart(2, '0')}.${String(TODAY.getFullYear()).slice(2)}`;

// what someone you follow did lately (the people from onboarding's "find your people")
// [action, game id, wide art for the card, badge icon, badge colour]. The card's art slot is wide, so it only
// uses wide media (screenshots, clips, banners), never a cover cropped to fit.
const LATELY = {
  'elias.plays': ['completed', 'devil-may-cry-5', '/game/dmc-clip-1.jpg', 'mastered', 'completed'],
  juno: ['reviewed', 'control-resonant', '/game/cr-shot-parking.jpg', 'star-line', 'playing'],
  kat_m: ['logged', 'rocket-league', '/home/clip-rocket-league.jpg', 'play-line', 'playing'],
  '5tet': ['completed', 'hollow-knight', '/home/act-hollow-knight.jpg', 'mastered', 'completed'],
  mrprog: ['reviewed', 'celeste', '/home/clip-celeste.jpg', 'star-line', 'playing'],
  shynamu: ['favorited', 'wuthering-waves', '/home/act-wuthering-waves.jpg', 'heart', 'playing'],
  'nova.sav': ['logged', 'elden-ring', '/home/clip-elden-ring.jpg', 'play-line', 'playing'],
};
const NAMES = { celeste: 'Celeste', 'wuthering-waves': 'Wuthering Waves' };
const YEARS = { celeste: 2018, 'wuthering-waves': 2024 };

// someone arriving here without going through onboarding gets a typical new account
const FALLBACK = {
  username: 'player01', display: 'player01', pfp: null, connected: [],
  shelf: [{ id: 'hollow-knight-silksong', status: 'playing' }, { id: 'resident-evil-2', status: 'playing' }, { id: 'balatro', status: 'playing' }, { id: 'elden-ring', status: 'completed' }],
  top5: [], genres: ['combat', 'adventure'], often: null, following: ['juno', 'kat_m'],
};

// 0.0.0 Home, new user: straight out of onboarding. Everything here comes from what they picked there —
// the games they're playing, the genres they like and the people they followed — plus a short checklist.
export default function Welcome() {
  const [me, setMe] = useState(null);
  // the setup banner can be dismissed; it stays gone for this browser tab (sessionStorage), so a fresh demo brings it back
  const [setupHidden, setSetupHidden] = useState(false);
  const [setupLeaving, setSetupLeaving] = useState(false);
  useEffect(() => { try { if (sessionStorage.getItem('backloggd.setupHidden') === '1') setSetupHidden(true); } catch {} }, []);
  const dismissSetup = () => { setSetupLeaving(true); try { sessionStorage.setItem('backloggd.setupHidden', '1'); } catch {} setTimeout(() => setSetupHidden(true), 420); };
  const [shelf, setShelf] = useState([]);
  const [following, setFollowing] = useState([]);
  const [logged, setLogged] = useState(false);
  const [logging, setLogging] = useState(false);
  const [draft, setDraft] = useState(null);
  const [justAdded, setJustAdded] = useState(null);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    let data = FALLBACK;
    try { data = JSON.parse(sessionStorage.getItem('backloggd:newuser')) || FALLBACK; } catch {}
    try { sessionStorage.setItem('backloggd:home', '/welcome'); } catch {}
    setMe(data);
    setFollowing(data.following || []);
    setShelf(data.shelf.filter((s) => s.status === 'playing').map((s) => ({ ...s, added: true, game: catalogGame(s.id) })).filter((s) => s.game).slice(0, 10)); // the shelf holds 10
  }, []);

  const say = (t) => { setToast(t); setTimeout(() => setToast(null), 2600); };
  const onLogged = (game, log) => {
    const playing = log.status === 'playing';
    setShelf((s) => [...(playing ? [{ id: game.id, game, status: log.status, lastPlayed: iso(TODAY) }] : []), ...s.filter((x) => x.id !== game.id)].slice(0, 10));
    setJustAdded(playing ? { id: game.id, at: Date.now() } : null);
    setLogged(true);
    say(`logged · ${game.title} · ${log.status}`);
  };
  const follow = (user) => setFollowing((f) => (f.includes(user) ? f.filter((u) => u !== user) : [...f, user]));

  const owned = useMemo(() => new Set((me?.shelf || []).map((s) => s.id)), [me]);
  const rows = useMemo(() => {
    if (!me) return null;
    const [g1, g2] = me.genres.length ? me.genres : ['adventure', 'combat'];
    const pool = [...new Set([...TRENDING.map((g) => g.id), ...home.rows.since.games.map((g) => g.id), ...home.rows.eldenring.games.map((g) => g.id),
      ...home.rows.lastofus.games.map((g) => g.id), ...home.rows.friends.games.map((g) => g.id)])]
      .map(catalogGame).filter((g) => g && g.cover && !g.searchOnly && !owned.has(g.id));
    const score = (g) => (g.genres.includes(g1) ? 2 : 0) + (g2 && g.genres.includes(g2) ? 1 : 0);
    const taste = pool.filter((g) => score(g) > 0).sort((a, b) => score(b) - score(a)).slice(0, 6);
    const tasteIds = new Set(taste.map((g) => g.id));
    const popular = TRENDING.filter((g) => g && !owned.has(g.id) && !tasteIds.has(g.id)).slice(0, 6);
    const pick = (g) => ({ id: g.id, title: g.title, genres: g.genres.slice(0, 3), cover: g.cover });
    return {
      taste: { title: `because you're into ${g1}${g2 ? ` and ${g2}` : ''}`, games: taste.map(pick) },
      popular: { title: 'popular on backloggd this week', games: popular.map(pick) },
    };
  }, [me, owned]);

  if (!me) return <><Header /><main className={`page ${pageStyles.main}`} /></>;

  const activity = {
    title: 'from people you follow',
    items: following.filter((u) => LATELY[u]).slice(0, 4).map((user) => {
      const [action, id, art, badge, badgeColor] = LATELY[user];
      const g = catalogGame(id);
      return { user, avatar: avatarFor(user), action, game: g ? titleCase(g.title) : NAMES[id], year: g?.year ?? getGame(id)?.year ?? YEARS[id], gameId: getGame(id) ? id : undefined, art, date: ACT_DATE, badge, badgeColor };
    }),
  };
  const suggestions = PEOPLE.filter((p) => !following.includes(p.user)).slice(0, 4);

  const steps = [
    { label: 'set up your profile', done: true },
    { label: 'pick your top 5', done: me.top5.length >= 5 },
    { label: 'follow 3 players', done: following.length >= 3, progress: `${Math.min(following.length, 3)}/3`, go: () => document.getElementById('people')?.scrollIntoView({ behavior: 'smooth', block: 'center' }) },
    { label: 'log your first session', done: logged, go: () => { setDraft(null); setLogging(true); } },
    { label: 'connect a library', done: me.connected.length > 0 },
  ];
  const doneCount = steps.filter((s) => s.done).length;

  return (
    <>
      <Header />
      <main className={`page ${pageStyles.main}`}>
        {!setupHidden && <div className={`${styles.checkWrap} ${setupLeaving ? styles.checkLeaving : ''}`}><section className={styles.checklist}>
          <div className={styles.checkHead}>
            <h2 className="t-title-semi-bold-24">finish setting up</h2>
            <div className={styles.checkMeta}>
              <p className={`t-note-semi-bold-16 ${styles.muted}`}>{doneCount} of {steps.length} done</p>
              <button className={styles.dismiss} onClick={dismissSetup} aria-label="dismiss finish setting up"><Icon name="close" size={24} /></button>
            </div>
          </div>
          <span className={styles.progress}><span style={{ width: `${(doneCount / steps.length) * 100}%` }} /></span>
          <div className={styles.steps}>
            {steps.map((s) => (
              <button key={s.label} className={`${styles.step} ${s.done ? styles.stepDone : ''}`} onClick={s.done ? undefined : s.go} disabled={s.done || !s.go}
                aria-label={`${s.label}${s.done ? ', done' : ''}`}>
                <span className={styles.tick}>{s.done ? <Icon name="check" size={24} /> : s.progress ? <span className="t-note-semi-bold-12">{s.progress}</span> : null}</span>
                <span className="t-note-semi-bold-16">{s.label}</span>
                {!s.done && s.go && <Icon name="arrow-right" size={24} />}
              </button>
            ))}
          </div>
        </section></div>}

        <Shelf items={shelf} start={0} justAdded={justAdded} onLog={(g) => { setDraft({ gameId: g.id }); setLogging(true); }} />

        <div className={pageStyles.sections}>

          <hr className={pageStyles.divider} />
          {activity.items.length > 0
            ? <Activity data={activity} />
            : <section className={styles.emptyRow}><h2 className="t-title-semi-bold-24">from people you follow</h2><p className={`t-body-regular-18 ${styles.muted}`}>Follow a few players and their logs, reviews and journals show up here.</p></section>}

          {suggestions.length > 0 && (
            <section className={styles.people} id="people">
              <h2 className="t-title-semi-bold-24">players like you</h2>
              <div className={styles.peopleGrid}>
                {suggestions.map((p) => (
                  <article key={p.user} className={styles.person}>
                    <img src={avatarFor(p.user)} alt="" />
                    <div>
                      <p className="t-title-semi-bold-24">{p.user}</p>
                      <p className={`t-note-semi-bold-12 ${styles.muted}`}>{p.common} games in common · loves {p.loves.toLowerCase()}</p>
                    </div>
                    <Button variant="outline" iconRight="arrow-right" onClick={() => { follow(p.user); say(`following ${p.user}`); }}>follow</Button>
                  </article>
                ))}
              </div>
            </section>
          )}

          <hr className={pageStyles.divider} />
          {rows.taste.games.length > 0 && <GameRow row={rows.taste} />}
          <hr className={pageStyles.divider} />
          <GenreRow data={home.genres} />
          <hr className={pageStyles.divider} />
          <GameRow row={rows.popular} />
          <Featured data={home.featured} />
          <hr className={pageStyles.divider} />
          <GameRow row={home.rows.anticipated} />
        </div>
      </main>
      <Footer />

      <LogButton open={logging} onClick={() => { setDraft(null); setLogging((x) => !x); }} />
      {logging && <LogEntryModal key={draft?.gameId || 'new'} draft={draft} onClose={() => { setLogging(false); setDraft(null); }} onLogged={onLogged} />}
      {toast && <p role="status" className={`t-note-semi-bold-16 ${pageStyles.toast}`}>{toast}</p>}
    </>
  );
}
