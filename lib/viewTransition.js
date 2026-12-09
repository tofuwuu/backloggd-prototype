// Client-side navigation wrapped in a View Transition, so named elements
// (the log sheet, the game cover, the game title) morph between pages.
// The transition waits until `readySelector` exists on the new page, because
// pages here render after reading the draft from sessionStorage.
export function navigateWithTransition(router, url, readySelector) {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!document.startViewTransition || reduce) { router.push(url); return; }
  document.startViewTransition(() => new Promise((resolve) => {
    const start = performance.now();
    router.push(url);
    const check = () => {
      if (document.querySelector(readySelector) || performance.now() - start > 2500) resolve();
      else setTimeout(check, 16);
    };
    setTimeout(check, 16); // not rAF: frames are paused while the transition waits
  }));
}

// Opening a game page: the cover you clicked (a card, a chat result) glides into
// the game page's poster while the rest of the page rises in underneath.
// Header and the loggd ai panel are their own layers, so they hold still.
export function openGame(router, url, fromImg) {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!document.startViewTransition || reduce) { router.push(url); return; }
  const slug = url.split('?')[0].split('/').pop();
  const root = document.documentElement;
  // the hover preview shouldn't be captured mid-close: hide it now so only the cover travels
  document.querySelectorAll('[role=tooltip]').forEach((el) => { el.style.visibility = 'hidden'; });
  if (fromImg) fromImg.style.viewTransitionName = 'game-poster';
  root.dataset.vt = 'game';
  const t = document.startViewTransition(() => new Promise((resolve) => {
    // the old frame is already captured: hand the name over to the new poster
    if (fromImg) fromImg.style.viewTransitionName = '';
    const start = performance.now();
    router.push(url);
    const check = () => {
      const img = document.querySelector(`[data-game="${slug}"] [data-poster] img`);
      if (img || performance.now() - start > 2500) { if (img && fromImg) img.style.viewTransitionName = 'game-poster'; resolve(); }
      else setTimeout(check, 16); // not rAF: frames are paused while the transition waits
    };
    setTimeout(check, 16);
  }));
  t.finished.finally(() => {
    document.querySelectorAll('[data-poster] img').forEach((i) => { i.style.viewTransitionName = ''; });
    delete root.dataset.vt;
  });
}
