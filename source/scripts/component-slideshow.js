(() => {
  const CONTAINER = ".resource-list";
  const CARD = ".custom-collection-card";
  const MOBILE_MQ = "(max-width: 749px)";

  const isMobile = () => window.matchMedia(MOBILE_MQ).matches;

  const rafThrottle = (fn) => {
    let ticking = false;
    return (...args) => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        fn(...args);
        ticking = false;
      });
    };
  };

  function findContainers() {
    return Array.from(document.querySelectorAll(CONTAINER)).filter((el) =>
      el.querySelector(CARD)
    ); // only those that actually contain cards
  }

  function activateCenteredCard(root) {
    const cards = Array.from(root.querySelectorAll(CARD)).filter(
      (el) => el.offsetParent !== null
    );
    if (!cards.length) return;

    if (!isMobile()) {
      // cleanup on desktop
      cards.forEach((c) => c.classList.remove("is-active"));
      return;
    }

    const midY = window.innerHeight / 2; // adjust if you have a sticky header
    let best = null,
      bestDist = Infinity;

    for (const card of cards) {
      const r = card.getBoundingClientRect();
      const center = r.top + r.height / 2;
      const dist = Math.abs(center - midY);
      if (dist < bestDist) {
        bestDist = dist;
        best = card;
      }
    }

    cards.forEach((c) => c.classList.toggle("is-active", c === best));
  }

  function getScrollParents(el) {
    const parents = [];
    let node = el.parentElement;
    while (node && node !== document.body) {
      const style = getComputedStyle(node);
      const oy = style.overflowY;
      const ox = style.overflowX;
      if (/(auto|scroll|overlay)/.test(oy) || /(auto|scroll|overlay)/.test(ox))
        parents.push(node);
      node = node.parentElement;
    }
    return parents;
  }

  function initContainer(root) {
    const tick = rafThrottle(() => activateCenteredCard(root));

    // initial
    tick();

    // page scroll (capture = true so we hear nested scrolls too)
    document.addEventListener("scroll", tick, { passive: true, capture: true });

    // attach to any actual scrollable parents just in case
    getScrollParents(root).forEach((p) =>
      p.addEventListener("scroll", tick, { passive: true })
    );

    window.addEventListener("resize", tick);
    window.addEventListener("orientationchange", tick);

    // re-run as images load
    root.addEventListener(
      "load",
      (e) => {
        if (e.target && e.target.tagName === "IMG") tick();
      },
      true
    );

    // layout changes
    const ro = new ResizeObserver(tick);
    ro.observe(root);
  }

  function init() {
    findContainers().forEach(initContainer);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init, { once: true });
  } else {
    init();
  }
})();
