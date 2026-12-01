'use client';
import { use } from 'react';
import Header from '@/components/Header';
import Icon from '@/components/Icon';
import AskAi from '@/components/AskAi';
import Button from '@/components/Button';
import { useApp } from '@/components/AppState';
import { getGame, reviewsFor } from '@/lib/data';
import styles from './game.module.css';

function Stars({ value, size = 24 }) {
  const full = Math.floor(value), half = value % 1 !== 0;
  return <span className={styles.stars}>{[0, 1, 2, 3, 4].map((i) => <Icon key={i} size={size} name={i < full ? 'star-full' : i === full && half ? 'star-half' : 'star-empty'} />)}</span>;
}

// 5.0.0 Game Detail
export default function GamePage({ params }) {
  const { id } = use(params);
  const g = getGame(id);
  const { statuses, aiOpen } = useApp();
  if (!g) return <><Header /><main className="page"><p>Game not found.</p></main></>;
  const status = statuses[g.id];
  const reviews = reviewsFor(g.id);
  const hero = g.hero || g.cover;

  return (
    <>
      <Header />
      <div className={styles.hero} style={{ backgroundImage: `url(${hero})` }} key={g.id} />
      <main className={`page ${styles.main}`} key={`m-${g.id}`}>
        <div className={styles.top}>
          <aside className={styles.side}>
            <img src={g.cover} alt={g.title} className={styles.poster} />
            <Button size="lg" iconRight="arrow-right">log game</Button>
            {status && <span className={`t-note-semi-bold-16 ${styles.status} ${styles[status]}`}>on your {status}</span>}
            <div className={styles.platforms}>
              <p className="t-title-semi-bold-24">platforms</p>
              {(g.platforms || []).map((p) => <p key={p} className="t-note-semi-bold-16">{p}</p>)}
            </div>
          </aside>

          <section className={styles.info}>
            <div className={styles.genres}>{g.genres.map((x) => <span key={x} className={`t-note-semi-bold-16 ${styles.genre}`} style={{ background: `var(--genre-${x})` }}><Icon name={`genre-${x}`} size={24} />{x}</span>)}</div>
            <h1 className="t-hero-semi-bold-64">{g.title}</h1>
            <p className="t-note-semi-bold-16">by {g.studio}&nbsp;&nbsp;&nbsp; Released {g.releaseDate || g.year}</p>
            <p className={`t-body-regular-18 ${styles.about}`}>{g.about}</p>
            {!aiOpen && <div><AskAi label="ask about this game" /></div>}

            {g.trailer && (
              <div className={styles.block}>
                <h2 className="t-title-semi-bold-24">trailers</h2>
                <div className={styles.trailers}>{[0, 1, 2].map((i) => (
                  <button key={i} className={styles.trailer} style={{ backgroundImage: `url(${g.trailer})` }} aria-label={`play trailer ${i + 1}`}><span className={styles.play}>▶</span></button>
                ))}</div>
              </div>
            )}

            <div className={`${styles.block} ${styles.statRow}`}>
              <div className={styles.rating}>
                <p className="t-note-semi-bold-12">avg. rating</p>
                <p className="t-hero-semi-bold-64">{g.rating ?? '–'}</p>
                {g.rating && <Stars value={Math.round(g.rating * 2) / 2} />}
                <p className={`t-note-semi-bold-12 ${styles.muted}`}>{g.ratings || '–'} ratings</p>
              </div>
              <dl className={styles.stats}>
                {[['plays', '7.1k'], ['playing', '1.2k'], ['backlogs', '3.4k'], ['wishlists', '2.0k']].map(([k, v]) => (
                  <div key={k}><dt className="t-note-semi-bold-12">{k}</dt><dd className="t-note-semi-bold-12">{v}</dd></div>
                ))}
                <div><dt className="t-note-semi-bold-12">hours to beat</dt><dd className="t-note-semi-bold-12">~{g.hours ?? '–'}</dd></div>
              </dl>
            </div>

            {g.usersSay && (
              <div className={styles.block}>
                <h2 className="t-title-semi-bold-24">users say</h2>
                <p className="t-body-regular-18">{g.usersSay}</p>
                <p className={`t-note-semi-bold-12 ${styles.muted}`}>AI generated from text of user reviews</p>
              </div>
            )}

            <div className={styles.block} id="reviews">
              <h2 className="t-title-semi-bold-24">reviews</h2>
              {reviews.length === 0 && <p className={`t-body-regular-14 ${styles.muted}`}>No reviews yet.</p>}
              {reviews.map((r) => (
                <article key={r.user} className={styles.review}>
                  <span className={styles.avatar}>{r.user[0]}</span>
                  <div>
                    <p className="t-note-semi-bold-12"><span className={`${styles.chip} ${styles[r.status]}`}>{r.status}</span> on {r.platform}</p>
                    <p className="t-title-semi-bold-24">{r.user} <span className={`t-note-semi-bold-12 ${styles.muted}`}>reviewed {g.title}</span></p>
                    <Stars value={r.stars} />
                    <p className="t-body-regular-18">{r.text}</p>
                  </div>
                </article>
              ))}
            </div>
          </section>
        </div>
      </main>
    </>
  );
}
