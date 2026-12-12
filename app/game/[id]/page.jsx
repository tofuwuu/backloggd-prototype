'use client';
import { withYear } from '@/lib/withYear';
import Link from 'next/link';
import { use, useState, useRef, useEffect } from 'react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import ArrowSlide from '@/components/ArrowSlide';
import Icon from '@/components/Icon';
import AskAi from '@/components/AskAi';
import GameCard from '@/components/GameCard';
import LogButton from '@/components/LogButton';
import LogEntryModal from '@/components/LogEntryModal';
import Rating from '@/components/inputs/Rating';
import { Stars } from '@/components/home/Sections';
import { useApp } from '@/components/AppState';
import { getGame, reviewsFor } from '@/lib/data';
import { avatarFor } from '@/lib/avatars';
import { titleCase, lower } from '@/lib/titleCase';

const sentence = (t = '') => String(t).toLowerCase(); // labels and dates are lowercase
import styles from './game.module.css';

const STAT_ROWS = [['plays', 'plays', 'game'], ['playing', 'playing', 'play-line'], ['backlogs', 'backlogs', 'backlog'], ['wishlists', 'wishlists', 'wishlist'], ['ratings', 'ratings', 'star-solid']];
const FILTERS = [['latest', 198], ['everyone', 198], ['all editions', 336]];

// 5.0.0 Game Detail, laid out 1:1 from the Figma frame
export default function GamePage({ params }) {
  const { id } = use(params);
  const g = getGame(id);
  const { statuses, setStatus, aiOpen } = useApp();
  const [logging, setLogging] = useState(false);
  const [myRating, setMyRating] = useState(null);
  const [liked, setLiked] = useState(false);
  // sticky sidebar: on short windows the poster shrinks (keeping its ratio) so
  // the whole sidebar stays on screen; below the poster's minimum size the
  // sidebar scrolls until its bottom edge meets the window, then pins there
  const sideRef = useRef(null);
  useEffect(() => {
    const el = sideRef.current;
    if (!el) return;
    const poster = el.querySelector('[data-poster]');
    const PAD = 156, DESIGNED_TOP = 107 + 29 - PAD, GAP = 48, MAX = 391, MIN = 200;
    const fit = () => {
      const rest = el.offsetHeight - PAD - poster.offsetHeight;
      const room = window.innerHeight - (DESIGNED_TOP + PAD) - rest - GAP;
      const h = Math.max(MIN, Math.min(MAX, room));
      el.style.setProperty('--poster-h', `${h}px`);
      const total = PAD + h + rest;
      el.style.setProperty('--side-top', `${Math.min(DESIGNED_TOP, window.innerHeight - total - GAP)}px`);
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    window.addEventListener('resize', fit);
    return () => { ro.disconnect(); window.removeEventListener('resize', fit); };
  }, [id]);
  const [tabPick, setTab] = useState(null);
  const [toast, setToast] = useState(null);
  if (!g) return <><Header /><main className="page"><p>Game not found.</p></main></>;

  const status = statuses[g.id];
  const reviews = reviewsFor(g.id);
  const tags = g.tags || g.genres.map((x) => ({ genre: x, label: x }));
  const tabs = Object.keys(g.related || {});
  const tab = tabs.includes(tabPick) ? tabPick : tabs[0];
  const related = g.related?.[tab] || [];
  const trailers = g.trailers || (g.trailer ? [g.trailer, g.trailer, g.trailer] : []);
  const say = (t) => { setToast(t); setTimeout(() => setToast(null), 2400); };

  return (
    <>
      <Header />
      <div className={styles.hero} key={g.id} style={{ viewTransitionName: 'game-hero' }}>
        <img src={g.hero || g.cover} alt="" style={g.heroPos ? { objectPosition: g.heroPos } : undefined} />
      </div>
      <main className={`page ${styles.main}`} key={`m-${g.id}`} data-game={g.id} style={{ viewTransitionName: 'game-main' }}>
        <aside ref={sideRef} className={styles.side}>
          <div className={styles.sideTop}>
            <div className={styles.poster} data-poster><img src={g.poster || g.cover} alt={g.title} /></div>
            <div className={styles.actions}>
              <button className={`t-title-semi-bold-24 ${styles.logBtn}`} onClick={() => setLogging(true)}>log game <ArrowSlide size={24} /></button>
              <button className={`${styles.square} ${status === 'wishlist' ? styles.squareOn : ''}`} aria-pressed={status === 'wishlist'} aria-label="add to wishlist"
                onClick={() => { const on = status !== 'wishlist'; setStatus(g.id, on ? 'wishlist' : undefined); say(on ? `added ${g.title} to your wishlist` : 'removed from wishlist'); }}>
                <Icon name="wishlist" size={28} />
              </button>
              <button className={`${styles.square} ${liked ? styles.squareOn : ''}`} aria-pressed={liked} aria-label="favorite" onClick={() => setLiked((l) => !l)}>
                <Icon name={liked ? 'heart-filled' : 'heart'} size={28} />
              </button>
            </div>
            {status && <span className={`t-note-semi-bold-16 ${styles.onYour} ${styles[status]}`}>on your {status}</span>}
            <div className={styles.review}>
              <p className="t-note-semi-bold-16">leave a review</p>
              <Rating value={myRating} onChange={setMyRating} size={48} mono />
            </div>
          </div>
          <div className={styles.platforms}>
            <p className="t-note-semi-bold-16">platforms</p>
            <div>{(g.platforms || []).map((p) => <span key={p} className={`t-title-semi-bold-24 ${styles.platform}`}>{p}</span>)}</div>
          </div>
          {!aiOpen && <div><AskAi /></div>}
        </aside>

        <div className={styles.content}>
          <section className={styles.intro}>
            <div className={styles.titleRow}>
              <h1 className={`t-hero-semi-bold-64 ${styles.title}`}>{g.title}</h1>
              <div className={styles.tags}>{tags.map((t) => (
                <span key={t.label} className={`${styles.tag} ${styles['g-' + t.genre]}`}><Icon name={`genre-${t.genre}`} size={32} />{t.label}</span>
              ))}</div>
            </div>
            <div className={styles.introText}>
              <p className={`t-note-bold-24 ${styles.meta}`}><span>by {g.studio}</span><span>released {lower(g.releaseDate || g.year)}</span></p>
              <p className="t-body-regular-24">{g.about}</p>
            </div>
          </section>

          {trailers.length > 0 && (<>
            <hr className={styles.rule} />
            <section className={styles.block}>
              <h2 className="t-title-semi-bold-24">trailers</h2>
              <div className={styles.trailers}>{trailers.map((src, i) => (
                <button key={i} className={styles.trailer} aria-label={`play trailer ${i + 1}`}>
                  <img src={src} alt="" />
                  <span className={styles.play}><Icon name="play" size={52} /></span>
                </button>
              ))}</div>
            </section>
          </>)}

          <hr className={styles.rule} />
          <section className={styles.stats}>
            <div className={styles.avg}>
              <p className="t-note-semi-bold-16">avg. rating</p>
              <p className="t-hero-semi-bold-64">{g.rating ?? '–'}</p>
              <div className={styles.hist}>
                <div className={styles.bars}>{(g.histogram || [7, 7, 7, 7, 7, 12, 30, 50, 60, 30]).map((h, i) => <span key={i} style={{ height: h }} />)}</div>
                <div className={styles.histAxis}><span className="t-note-semi-bold-16">1<Icon name="star-solid" size={16} /></span><span className="t-note-semi-bold-16">5<Icon name="star-solid" size={16} /></span></div>
              </div>
            </div>
            <dl className={styles.counts}>
              {STAT_ROWS.map(([k, label, icon]) => (
                <div key={k}><dt className="t-note-semi-bold-16"><Icon name={icon} size={24} />{label}</dt><dd className="t-note-semi-bold-16">{sentence(g.stats?.[k] ?? '–')}</dd></div>
              ))}
            </dl>
            <div className={styles.lists}>
              {(g.lists || ['lists', 'reviews', 'likes', 'average', 'to finish', 'to master'].map((label) => ({ n: '–', label }))).map((l, i) => {
                const { n, label } = typeof l === 'object' ? l : { n: l, label: 'lists' };
                return <a key={i} href="#" onClick={(e) => e.preventDefault()} className={styles.list}><span className="t-title-semi-bold-36">{lower(n)}</span><span className="t-note-semi-bold-16">{lower(label)}</span></a>;
              })}
            </div>
          </section>

          {g.clips && (<>
            <hr className={styles.rule} />
            <section className={styles.block}>
              <div className={styles.head}><h2 className="t-title-semi-bold-24">popular clips</h2><a href="#" onClick={(e) => e.preventDefault()} className="t-title-semi-bold-underline-24">see all</a></div>
              <div className={styles.clips}>{g.clips.slice(0, 3).map((c) => (
                <article key={c.user} className={styles.clip}>
                  <button className={styles.clipArt} aria-label={`play ${c.user}'s clip`}><img src={c.art} alt="" /><span className={styles.play}><Icon name="play" size={52} /></span></button>
                  <div className={styles.clipInfo}>
                    <div className={styles.between}><span className="t-title-semi-bold-24">{c.user}</span><span className={`t-note-semi-bold-12 ${styles.tertiary}`}>{sentence(c.date)}</span></div>
                    <p className={styles.line}><span className={`t-note-semi-bold-12 ${styles.tertiary}`}>playing</span><span className="t-note-underline-12">{withYear(titleCase(g.title), g.year)}</span></p>
                    <Counts likes={c.likes} comments={c.comments} />
                  </div>
                </article>
              ))}</div>
            </section>
          </>)}

          {g.related && (<>
            <hr className={styles.rule} />
            <section className={styles.block16}>
              <div className={styles.head}>
                <div className={styles.relHead}>
                  <h2 className="t-title-semi-bold-24">related games</h2>
                  <div className={styles.toggle} role="tablist">{tabs.map((t) => (
                    <button key={t} role="tab" aria-selected={tab === t} className={`t-note-semi-bold-16 ${tab === t ? styles.segOn : ''}`} onClick={() => setTab(t)}>{t}</button>
                  ))}</div>
                </div>
                <a href="#" onClick={(e) => e.preventDefault()} className="t-title-semi-bold-underline-24">see all</a>
              </div>
              <div className={styles.related}>{related.map((r) => {
                const rg = getGame(r.id);
                return rg && <GameCard key={r.id} size={188} game={{ ...rg, cover: r.cover || rg.cover, genres: r.genres || rg.genres }} href={`/game/${r.id}`} />;
              })}</div>
            </section>
          </>)}

          <hr className={styles.rule} />
          <section className={styles.usersSay}>
            <div className={styles.usersText}>
              <h2 className="t-title-semi-bold-36">reviews</h2>
              {g.usersSay && <>
                <p className="t-note-bold-24">users say</p>
                <p className={`t-body-regular-24 ${styles.say}`}>{g.usersSay}</p>
                <p className={`t-note-semi-bold-16 ${styles.tertiary}`}>ai generated from text of user reviews</p>
              </>}
            </div>
            {!aiOpen && <div><AskAi /></div>}
          </section>

          <hr className={styles.rule} />
          <section className={styles.reviews} id="reviews">
            <div className={styles.head}>
              <div className={styles.filters}>{FILTERS.map(([f, w]) => (
                <button key={f} className={styles.filter} style={{ width: w }}><span>{f}</span><Icon name="chevron" size={36} /></button>
              ))}</div>
              <a href="#" onClick={(e) => e.preventDefault()} className="t-title-semi-bold-underline-24">see all</a>
            </div>
            <div className={styles.reviewList}>
              {reviews.length === 0 && <p className={`t-body-regular-18 ${styles.tertiary}`}>no reviews yet.</p>}
              {reviews.map((r) => <Review key={r.user} r={r} game={g} />)}
            </div>
          </section>
          {reviews.length > 0 && <a href="#" onClick={(e) => e.preventDefault()} className={`t-title-semi-bold-underline-24 ${styles.seeAllReviews}`}>see all reviews</a>}
        </div>
      </main>
      <Footer />

      <LogButton open={logging} onClick={() => setLogging((x) => !x)} />
      {logging && <LogEntryModal draft={{ gameId: g.id }} onClose={() => setLogging(false)}
        onLogged={(game, log) => { setStatus(game.id, log.status); say(`logged · ${game.title} · ${log.status}`); }} />}
      {toast && <p role="status" className={`t-note-semi-bold-16 ${styles.toast}`}>{toast}</p>}
    </>
  );
}

function Counts({ likes = 0, comments = 0, label }) {
  const [on, setOn] = useState(false);
  return (
    <span className={styles.countRow}>
      <button className={`${styles.like} ${on ? styles.liked : ''}`} aria-pressed={on} onClick={() => setOn((x) => !x)}>
        <Icon name={on ? 'heart-filled' : 'heart'} size={24} /><span className="t-note-semi-bold-12">{likes + (on ? 1 : 0)}{label ? ' likes' : ''}</span>
      </button>
      <span className={styles.like}><Icon name="comment" size={24} /><span className="t-note-semi-bold-12">{comments}</span></span>
    </span>
  );
}

// card/lrg-review
function Review({ r, game }) {
  const [open, setOpen] = useState(false);
  return (
    <article className={styles.lrg}>
      <img src={avatarFor(r.user)} alt="" className={styles.avatar} />
      <div className={styles.lrgBody}>
        <p className={styles.line}><span className={`t-note-semi-bold-16 ${styles.statusChip} ${styles[r.status]}`}>{r.status}</span><span className={`t-note-semi-bold-16 ${styles.secondary}`}>on {r.platform}</span></p>
        <div className={styles.stack8}>
          <div className={styles.between}>
            <p className={styles.line8}><span className="t-title-semi-bold-24">{r.user}</span><span className={`t-note-semi-bold-20 ${styles.tertiary}`}>reviewed</span><Link href={`/game/${game.id}`} className={`t-note-semi-bold-20 ${styles.u}`}>{titleCase(game.title)}</Link></p>
            <span className={`t-note-semi-bold-20 ${styles.date}`}>{sentence(r.date)}</span>
          </div>
          <Stars rating={r.stars} size={36} />
        </div>
        <p className={`${styles.reviewText} ${open ? '' : styles.clamp}`}>{r.text}</p>
        <div className={styles.lrgFoot}>
          <Counts likes={r.likes} comments={r.comments} label />
          <button className={`t-note-underline-12 ${styles.tertiaryLink}`} onClick={() => setOpen((o) => !o)}>{open ? 'collapse' : 'expand'}</button>
        </div>
      </div>
    </article>
  );
}
