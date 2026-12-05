'use client';
import { useEffect, useState } from 'react';

// In-game screenshots for the hover preview, looked up on Steam by /api/shot. Lookups start when the card is
// first hovered (600ms before the preview opens) and the image is preloaded, so the preview opens on the
// screenshot rather than the cover. Games that aren't on Steam keep their art.
const cache = new Map(); // key → Promise<string | null>
const keyOf = (title, appid) => appid || title;

export function prefetchShot(title, appid) {
  if (!title && !appid) return Promise.resolve(null);
  const key = keyOf(title, appid);
  if (!cache.has(key)) {
    cache.set(key, fetch(`/api/shot?${appid ? `appid=${appid}` : `q=${encodeURIComponent(title)}`}`)
      .then((r) => r.json())
      .then((d) => d?.shot ? new Promise((res) => { const i = new Image(); i.onload = () => res(d.shot); i.onerror = () => res(null); i.src = d.shot; }) : null)
      .catch(() => null));
  }
  return cache.get(key);
}

export function useShot(title, appid, enabled = true) {
  const [url, setUrl] = useState(null);
  useEffect(() => {
    if (!enabled) return;
    let live = true;
    prefetchShot(title, appid).then((u) => { if (live) setUrl(u); });
    return () => { live = false; };
  }, [title, appid, enabled]);
  return url;
}
