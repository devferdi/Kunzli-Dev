(() => {
  const INIT_FLAG = "hoverPreviewBound";

  const initSlideshow = (root) => {
    if (!root || root.dataset[INIT_FLAG]) return;
    const card = root.closest(".card-gallery");
    if (!card || !card.hasAttribute("data-hover-preview")) return;

    root.dataset[INIT_FLAG] = "1";

    const scroller = root.querySelector('[ref="scroller"]');
    if (!scroller) return;

    const slides = Array.from(scroller.children || []);
    const bullets = root.querySelectorAll(".slideshow-bullet");

    let currentIndex = 0;
    let restoreIndex = null;
    let hovering = false;

    const goToIndex = (idx) => {
      if (typeof root.goTo === "function") {
        root.goTo(idx);
        return;
      }
      const slide = slides[idx];
      if (!slide) return;
      scroller.scrollTo({ left: slide.offsetLeft, behavior: "smooth" });
    };

    const setActive = (idx) => {
      bullets.forEach((b, i) => b.classList.toggle("is-active", i === idx));
    };

    if (slides.length) {
      const io = new IntersectionObserver(
        (entries) => {
          const visible = entries
            .filter((en) => en.isIntersecting)
            .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
          if (!visible) return;
          currentIndex = slides.indexOf(visible.target);
          setActive(currentIndex);
          if (hovering && currentIndex !== 1) {
            restoreIndex = currentIndex;
          }
        },
        { root: scroller, threshold: [0.6] }
      );
      slides.forEach((slide) => io.observe(slide));
    }

    root.addEventListener("click", (e) => {
      const btn = e.target.closest(".slideshow-bullet");
      if (!btn) return;
      e.preventDefault();
      e.stopPropagation();
      const idx = parseInt(btn.dataset.index || "0", 10);
      goToIndex(idx);
    });

    card.addEventListener("pointerenter", () => {
      hovering = true;
      restoreIndex = currentIndex;
      if (slides.length > 1 && currentIndex === 0) {
        goToIndex(1);
      }
    });

    card.addEventListener("pointerleave", () => {
      hovering = false;
      if (restoreIndex != null && restoreIndex !== currentIndex) {
        goToIndex(restoreIndex);
      } else if (currentIndex === 1 && restoreIndex === 0) {
        goToIndex(0);
      }
      restoreIndex = null;
    });
  };

  const scan = (scope = document) => {
    scope
      .querySelectorAll(".card-gallery[data-hover-preview] slideshow-component")
      .forEach(initSlideshow);
  };

  // Run after DOM is parsed (works with <script defer>)
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => scan());
  } else {
    scan();
  }

  // Re-scan for dynamically added sections (e.g., Shopify theme editor)
  const mo = new MutationObserver((muts) => {
    for (const m of muts) {
      m.addedNodes.forEach((n) => {
        if (n.nodeType !== 1) return;
        if (
          n.matches?.(".card-gallery[data-hover-preview] slideshow-component")
        ) {
          initSlideshow(n);
        } else {
          scan(n);
        }
      });
    }
  });
  mo.observe(document.documentElement, { childList: true, subtree: true });
})();
