'use client';
import { useEffect, useRef, useState } from 'react';
import styles from './TrailerVideo.module.css';

// Plays a game's Steam store video (muted, looping) over its still art. The still stays up until the video is
// actually playing, then the video fades in; games with no Steam video just keep the still.
const cache = new Map(); // title → Promise<{ hls, gameplay } | null>
const lookup = (title, appid) => {
  const key = appid || title;
  if (!cache.has(key)) cache.set(key, fetch(`/api/trailer?${appid ? `appid=${appid}` : `q=${encodeURIComponent(title)}`}`).then((r) => r.json()).then((d) => (d?.hls ? d : null)).catch(() => null));
  return cache.get(key);
};

export default function TrailerVideo({ title, appid, active = true }) {
  const ref = useRef(null);
  const [on, setOn] = useState(false);
  useEffect(() => {
    if (!active || !title) return;
    let hls, dead = false;
    const v = ref.current;
    lookup(title, appid).then(async (t) => {
      if (!t || dead || !v) return;
      const start = t.gameplay ? 2 : 6; // skip the publisher logos at the top of a trailer
      if (v.canPlayType('application/vnd.apple.mpegurl')) {
        v.src = t.hls; v.addEventListener('loadedmetadata', () => { v.currentTime = start; }, { once: true });
      } else {
        const { default: Hls } = await import('hls.js');
        if (dead || !Hls.isSupported()) return;
        hls = new Hls({ startPosition: start, capLevelToPlayerSize: true, maxBufferLength: 12 });
        hls.loadSource(t.hls); hls.attachMedia(v);
      }
      v.play().catch(() => {});
    });
    return () => { dead = true; setOn(false); hls?.destroy(); if (v) { v.pause(); v.removeAttribute('src'); v.load(); } };
  }, [title, appid, active]);
  return <video ref={ref} className={`${styles.video} ${on ? styles.on : ''}`} muted loop playsInline onPlaying={() => setOn(true)} aria-hidden="true" />;
}
