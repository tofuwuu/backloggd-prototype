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
