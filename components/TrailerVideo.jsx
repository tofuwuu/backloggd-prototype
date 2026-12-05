'use client';
import { useEffect, useRef, useState } from 'react';
import styles from './TrailerVideo.module.css';

// Gameplay clip on the hover preview: autoplays muted and loops over the still art. The still stays up until
// the clip is actually playing, then the clip fades in. Games without a clip just keep the still.
export const CLIPS = {
  'control-resonant': '/clips/control-resonant.mp4',
};

export default function TrailerVideo({ id, active = true }) {
  const ref = useRef(null);
  const [on, setOn] = useState(false);
  const src = CLIPS[id];
  useEffect(() => {
    const v = ref.current;
    if (!v || !src) return;
    if (active) { v.currentTime = 0; v.play().catch(() => {}); }
    else { v.pause(); setOn(false); }
  }, [active, src]);
  if (!src) return null;
  return <video ref={ref} className={`${styles.video} ${on ? styles.on : ''}`} src={src} muted loop autoPlay playsInline preload="auto"
    onPlaying={() => setOn(true)} aria-hidden="true" />;
}
