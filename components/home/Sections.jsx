'use client';
import { withYear } from '@/lib/withYear';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import ArrowSlide from '../ArrowSlide';
import Icon from '../Icon';
import GameCard from '../GameCard';
import GenreGlyph from '../GenreGlyph';
import { getGame } from '@/lib/data';
import { titleCase } from '@/lib/titleCase';

// Geist Mono text is sentence case (game names in title case), except the action words (reviewed, logged,
// playing…) which stay lowercase; Funnel Display text is lowercase
const sentence = (t = '') => String(t).toLowerCase(); // labels and dates are lowercase
import styles from './Sections.module.css';

// carousel header: title + "see all" (button/link)
export function Head({ title }) {
  return (
    <div className={styles.head}>
      <h2 className="t-title-semi-bold-24">{title}</h2>
      <a href="#" className={`t-title-semi-bold-underline-24 ${styles.seeAll}`} onClick={(e) => e.preventDefault()}>see all</a>
    </div>
  );
}

export function Stars({ rating, size = 24, tone = 'lavender' }) {
  const full = Math.floor(rating), half = rating % 1 >= 0.5;
  return (
    <span className={`${styles.stars} ${styles[tone]}`} aria-label={`${rating} stars`}>
      {[0, 1, 2, 3, 4].map((k) => <Icon key={k} size={size} name={k < full ? 'star-solid' : k === full && half ? 'star-halfsolid' : 'star-line'} />)}
    </span>
  );
}

const Genres = ({ list, size = 24 }) => (
  <span className={styles.genres}>{list.map((g) => <Icon key={g} name={`genre-${g}`} size={size} label={g} />)}</span>
);

// chip/sm-genre and chip/lrg-genre
export const Chip = ({ genre, lg }) => (
  <span className={`${lg ? 'note-24' : 't-note-semi-bold-12'} ${styles.chip} ${lg ? styles.chipLg : ''} ${styles['g-' + genre]}`}>
    <Icon name={`genre-${genre}`} size={lg ? 32 : 16} />{genre}
  </span>
);

const gameLink = (id) => (id && getGame(id) ? `/game/${id}` : undefined);

// carousel/games: six square covers
export function GameRow({ row }) {
  return (
    <section className={styles.section}>
      <Head title={row.title} />
      <div className={styles.grid6}>
        {row.games.map((g) => {
          const known = getGame(g.id);
          return <GameCard key={g.id} size={null} game={{ ...g, cover: g.cover || `/home/${g.id}.jpg` }} href={known ? `/game/${g.id}` : undefined} onClick={known ? undefined : () => {}} />;
        })}
      </div>
    </section>
  );
}

// carousel/activity
export function Activity({ data }) {
  return (
    <section className={styles.section}>
      <Head title={data.title} />
      <div className={styles.grid4}>
        {data.items.map((a) => {
          const href = gameLink(a.gameId);
          const Tag = href ? Link : 'article';
          return (
            <Tag key={a.user} href={href} className={`${styles.card} ${styles.activity}`}>
              <img src={a.art} alt="" className={styles.activityArt} />
              <div className={styles.activityRow}>
                <img src={a.avatar} alt="" className={styles.avatar} />
                <div className={styles.activityText}>
                  <div className={styles.between}>
                    <span className="t-title-semi-bold-24">{a.user}</span>
                    <span className={`${styles.badge} ${styles['s-' + a.badgeColor]}`}><Icon name={a.badge} size={24} /></span>
                  </div>
                  <p className={styles.line}>
                    <span className={`t-note-semi-bold-12 ${styles.tertiary}`}>{a.action}</span>
                    <span className={`t-note-underline-12 ${styles.clip}`}>{withYear(a.game, a.year)}</span>
                    <span className={`t-note-semi-bold-12 ${styles.tertiary} ${styles.push}`}>{sentence(a.date)}</span>
                  </p>
                </div>
              </div>
            </Tag>
          );
        })}
      </div>
    </section>
  );
}

// row/genres: button/genre
export function GenreRow({ data }) {
  return (
    <section className={styles.section}>
      <div className={styles.head}><h2 className="t-title-semi-bold-24">{data.title}</h2></div>
      <div className={styles.genreRow}>
        {data.items.map((g) => (
          <button key={g} className={`t-title-semi-bold-36 ${styles.genreBtn} ${styles['g-' + g]}`}>
            <GenreGlyph genre={g} size={64} />{g}
          </button>
        ))}
      </div>
    </section>
  );
}

// carousel/hidden-gems: card/featured-game, four to a view; the arrows page through the rest
export function HiddenGems({ data }) {
  const track = useRef(null);
  const [edge, setEdge] = useState({ start: true, end: data.items.length <= 4 });
  const update = () => { const t = track.current; if (!t) return; setEdge({ start: t.scrollLeft < 4, end: t.scrollLeft + t.clientWidth > t.scrollWidth - 4 }); };
  useEffect(() => { update(); }, []);
  const page = (dir) => { const t = track.current; const card = t.firstElementChild; const step = card ? card.getBoundingClientRect().width + 24 : t.clientWidth; t.scrollBy({ left: dir * step, behavior: 'smooth' }); };
  return (
    <section className={styles.section}>
      <div className={styles.head}>
        <h2 className="t-title-semi-bold-24">{data.title}</h2>
        <div className={styles.headActions}>
          <button className={styles.pager} onClick={() => page(-1)} disabled={edge.start} aria-label="previous hidden gems"><Icon name="arrow-left" size={24} /></button>
          <button className={styles.pager} onClick={() => page(1)} disabled={edge.end} aria-label="more hidden gems"><Icon name="arrow-right" size={24} /></button>
          <a href="#" className={`t-title-semi-bold-underline-24 ${styles.seeAll}`} onClick={(e) => e.preventDefault()}>see all</a>
        </div>
      </div>
      <div ref={track} className={styles.gemTrack} onScroll={update}>
        {data.items.map((g) => {
          const href = gameLink(g.id);
          const Tag = href ? Link : 'article';
          return (
            <Tag key={g.title} href={href} className={`${styles.card} ${styles.gem}`}>
              <div className={styles.gemArt}>
                <img src={g.art} alt="" />
                {/* hover: the box art gives way to gameplay, panning slowly across the shot like a clip */}
                {g.play && <img src={g.play} alt="" className={styles.gemPlay} />}
                <span className={styles.gemChips}>{g.genres.map((x) => <Chip key={x} genre={x} />)}</span>
              </div>
              <div className={styles.gemInfo}>
                <div className={styles.gemHead}>
                  <span className="t-title-semi-bold-28">{g.title}</span>
                  <span className="t-note-semi-bold-16">by {g.by} / {g.year}</span>
                </div>
                <span className={styles.rating}><Stars rating={g.rating} tone="green" /><span className="t-note-semi-bold-12">{g.rating}{g.count ? ` (${g.count})` : ''}</span></span>
                <p className={`t-body-regular-18 ${styles.gemAbout}`}>{g.about}</p>
              </div>
            </Tag>
          );
        })}
      </div>
    </section>
  );
}

// carousel/clips: card/clip
export function Clips({ data }) {
  return (
    <section className={styles.section}>
      <Head title={data.title} />
      <div className={styles.grid4}>
        {data.items.map((c) => (
          <article key={c.user} className={`${styles.card} ${styles.clipCard}`}>
            <button className={styles.clipArt} aria-label={`play ${c.user}'s ${c.game} clip`}>
              <img src={c.art} alt="" />
              <span className={styles.play}><Icon name="play" size={52} /></span>
            </button>
            <div className={styles.clipInfo}>
              <div className={styles.stack12}>
                <div className={styles.between}>
                  <span className="t-title-semi-bold-24">{c.user}</span>
                  <span className={`t-note-semi-bold-12 ${styles.tertiary}`}>{sentence(c.date)}</span>
                </div>
                <p className={styles.line}>
                  <span className={`t-note-semi-bold-12 ${styles.tertiary}`}>playing</span>
                  {gameLink(c.gameId) ? <Link href={gameLink(c.gameId)} className="t-note-underline-12">{withYear(titleCase(c.game), c.year)}</Link> : <span className="t-note-underline-12">{withYear(titleCase(c.game), c.year)}</span>}
                </p>
              </div>
              <Counts likes={c.likes} comments={c.comments} />
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

function Counts({ likes, comments }) {
  const [liked, setLiked] = useState(false);
  return (
    <span className={styles.counts}>
      <button className={`${styles.like} ${liked ? styles.liked : ''}`} onClick={() => setLiked((l) => !l)} aria-pressed={liked} aria-label="like">
        <Icon name={liked ? 'heart-filled' : 'heart'} size={24} /><span className="t-note-semi-bold-12">{likes + (liked ? 1 : 0)}</span>
      </button>
      <button className={styles.like} aria-label="comments"><Icon name="comment" size={24} /><span className="t-note-semi-bold-12">{comments}</span></button>
    </span>
  );
}

// carousel/reviews: card/review
export function Reviews({ data }) {
  const [open, setOpen] = useState(null);
  return (
    <section className={styles.section}>
      <Head title={data.title} />
      <div className={styles.grid2}>
        {data.items.map((r) => (
          <article key={r.user} className={`${styles.card} ${styles.review}`}>
            <div className={styles.reviewCover}><img src={r.art} alt="" /><Genres list={r.genres} /></div>
            <div className={styles.reviewBody}>
              <div className={styles.stack8}>
                <div className={styles.stack12}>
                  <span className="t-title-semi-bold-24">{r.user}</span>
                  <p className={styles.line}>
                    <span className={`t-note-semi-bold-12 ${styles.tertiary}`}>reviewed</span>
                    <span className={`t-note-underline-12 ${styles.clip}`}>{withYear(r.game, r.year)}</span>
                    <span className={`t-note-semi-bold-12 ${styles.tertiary} ${styles.push}`}>{sentence(r.date)}</span>
                  </p>
                </div>
                <Stars rating={r.rating} />
              </div>
              <p className={`t-body-regular-18 ${open === r.user ? '' : styles.clamp5}`}>{r.body}</p>
              <div className={styles.between}>
                <span className={styles.reviewActions}>
                  <Counts likes={0} comments={0} />
                  <a href="#" onClick={(e) => e.preventDefault()} className={`t-note-underline-12 ${styles.tertiaryLink}`}>open review</a>
                </span>
                <button className={`t-note-underline-12 ${styles.tertiaryLink}`} onClick={() => setOpen(open === r.user ? null : r.user)}>{open === r.user ? 'collapse' : 'expand'}</button>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

// carousel/featured-gems: one open tile, the rest collapsed; hover or focus a tile to open it
export function Featured({ data }) {
  const [active, setActive] = useState(0);
  return (
    <section className={styles.section}>
      <div className={styles.head}><h2 className="t-title-semi-bold-24">{data.title}</h2></div>
      <div className={styles.tiles}>
        {data.items.map((g, i) => {
          const on = i === active;
          const href = gameLink(g.id);
          return (
            <div key={g.title} className={`${styles.tile} ${on ? styles.tileOn : ''}`} onMouseEnter={() => setActive(i)} onFocus={() => setActive(i)}>
              <button className={styles.tileCover} onClick={() => setActive(i)} aria-label={g.title} aria-expanded={on}>
                <img src={g.art} alt="" />
                <Genres list={g.genres} />
              </button>
              <div className={styles.tileInfo} aria-hidden={!on}>
                <div className={styles.tileContent}>
                  <div className={styles.stack8}>
                    <span className="t-title-semi-bold-24">{g.by.toLowerCase()} / {g.year}</span>
                    <div className={styles.stack12}>
                      <span className="t-title-semi-bold-48">{g.title}</span>
                      <span className={`${styles.rating} ${styles.ratingLg}`}><Stars rating={g.rating} size={36} tone="green" /><span className="t-note-semi-bold-16">{g.rating} ({g.count})</span></span>
                    </div>
                  </div>
                  <span className={styles.chips}>{g.genres.map((x) => <Chip key={x} genre={x} lg />)}</span>
                  <p className={styles.about}>{g.about}</p>
                </div>
                {href
                  ? <Link href={href} tabIndex={on ? 0 : -1} className={`t-title-semi-bold-24 ${styles.view}`}>view <ArrowSlide size={36} /></Link>
                  : <button tabIndex={on ? 0 : -1} className={`t-title-semi-bold-24 ${styles.view}`}>view <ArrowSlide size={36} /></button>}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
