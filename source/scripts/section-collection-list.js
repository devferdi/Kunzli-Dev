(() => {
  const SELECTOR_CONTAINER = '.resource-list[data-mobile-center-hover="true"]';
  const SELECTOR_CARD = ".custom-collection-card";

  const isMobile = () => window.matchMedia("(max-width: 749px)").matches;

  function activateCenteredCard(root) {
    if (!isMobile()) {
      root
        .querySelectorAll(`${SELECTOR_CARD}.is-active`)
        .forEach((el) => el.classList.remove("is-active"));
      return;
    }

    const cards = Array.from(root.querySelectorAll(SELECTOR_CARD)).filter(
      (el) => el.offsetParent !== null
    ); // visible only

    if (!cards.length) return;

    const midY = window.innerHeight / 2; // viewport vertical center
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

    // toggle classes
    cards.forEach((c) => c.classList.toggle("is-active", c === best));
  }

  function initContainer(root) {
    const onTick = (() => {
      let ticking = false;
      return () => {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(() => {
          activateCenteredCard(root);
          ticking = false;
        });
      };
    })();

    // initial + listeners
    onTick();
    document.addEventListener("scroll", onTick, { passive: true });
    window.addEventListener("resize", onTick);
    window.addEventListener("orientationchange", onTick);

    // re-evaluate after images load (layout shifts)
    root.addEventListener(
      "load",
      (e) => {
        if (e.target && e.target.tagName === "IMG") onTick();
      },
      true
    );

    // if content changes (e.g., apps), keep it fresh
    const ro = new ResizeObserver(onTick);
    ro.observe(root);
  }

  function init() {
    document.querySelectorAll(SELECTOR_CONTAINER).forEach(initContainer);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init, { once: true });
  } else {
    init();
  }
})();
