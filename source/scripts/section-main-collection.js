(() => {
  const SEL = {
    grid: ".product-grid",
    item: ".product-grid__item",
    banner: "product-grid__item--banner",
  };

  const shuffle = (arr) => {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  };

  const getItems = (grid) =>
    Array.from(grid.children).filter((el) =>
      el.classList.contains("product-grid__item")
    );

  // Group items into visual rows using offsetTop (works for any column count)
  const groupRows = (grid) => {
    const rows = [];
    getItems(grid).forEach((el) => {
      const top = el.offsetTop;
      let row = rows.find((r) => Math.abs(r.top - top) < 1);
      if (!row) {
        row = { top, items: [] };
        rows.push(row);
      }
      row.items.push(el);
    });
    rows.sort((a, b) => a.top - b.top);
    return rows;
  };

  // Clamp banner heights to the tallest *non-banner* card in the row
  const adjustBannerHeights = (grid) => {
    const rows = groupRows(grid);
    rows.forEach((row) => {
      const banners = row.items.filter((el) =>
        el.classList.contains(SEL.banner)
      );
      if (!banners.length) return;

      const others = row.items.filter(
        (el) => !el.classList.contains(SEL.banner)
      );
      if (!others.length) return;

      const maxRowHeight = Math.max(
        ...others.map((el) => el.getBoundingClientRect().height)
      );
      banners.forEach((b) => {
        b.style.height = maxRowHeight + "px";
      });
    });
  };

  // Inject one banner into every even row, at a random position, with non-repeating images
  const injectBanners = (grid, images) => {
    if (!images.length) return;
    if (grid.dataset.bannerInjected === "1") return;

    let pool = shuffle(images.slice());
    let idx = 0;

    const rows = groupRows(grid);

    rows.forEach((row, i) => {
      // even rows only (2,4,6…)
      if ((i + 1) % 2 !== 0 || !row.items.length) return;

      // don't double-inject if a banner is already there
      if (row.items.some((el) => el.classList.contains(SEL.banner))) return;

      // pick a random position in this row
      const pos = Math.floor(Math.random() * row.items.length);
      const target = row.items[pos];

      // choose next non-repeating image
      if (idx >= pool.length) {
        pool = shuffle(images.slice());
        idx = 0;
      }
      const imgUrl = pool[idx++];

      // compute reference height from *other* cards in the row
      const others = row.items.filter((_, j) => j !== pos);
      const refHeight = others.length
        ? Math.max(...others.map((el) => el.getBoundingClientRect().height))
        : target.getBoundingClientRect().height;

      // build banner li
      const li = document.createElement("li");
      li.className = `product-grid__item ${SEL.banner}`;
      li.style.height = refHeight + "px";
      li.innerHTML = `
        <article class="product-card product-card--banner">
          <div class="product-card__media">
            <img src="${imgUrl}" alt="" loading="lazy" decoding="async" class="product-card__image">
          </div>
        </article>
      `;
      target.replaceWith(li);
    });

    // normalize once after injection
    adjustBannerHeights(grid);

    // mark so we don't re-inject the same grid
    grid.dataset.bannerInjected = "1";
  };

  const initGrid = (grid) => {
    const sectionId = grid.dataset.sectionId;
    if (!sectionId) return;

    const cfg = document.getElementById(`row-banners-config-${sectionId}`);
    if (!cfg) return;

    let images = [];
    try {
      images = JSON.parse(cfg.textContent || "[]").filter(Boolean);
    } catch (_) {}

    // nothing to do
    if (!images.length) return;

    // initial injection
    injectBanners(grid, images);

    // if products append later (infinite scroll), add banners for new even rows
    const mo = new MutationObserver((mutations) => {
      if (!mutations.some((m) => m.addedNodes && m.addedNodes.length)) return;
      // allow DOM to settle
      requestAnimationFrame(() => {
        // allow injecting for new rows (but skip existing rows with banners)
        grid.dataset.bannerInjected = ""; // let injectBanners run again for new rows
        injectBanners(grid, images);
      });
    });
    mo.observe(grid, { childList: true });

    // keep heights synced on resize + when any images load inside the grid
    const ro = new ResizeObserver(() =>
      requestAnimationFrame(() => adjustBannerHeights(grid))
    );
    ro.observe(grid);

    grid.addEventListener(
      "load",
      (e) => {
        if (e.target && e.target.tagName === "IMG") adjustBannerHeights(grid);
      },
      true
    );

    window.addEventListener("load", () => adjustBannerHeights(grid));
  };

  const init = () => {
    document
      .querySelectorAll(`${SEL.grid}[data-row-banners="true"]`)
      .forEach(initGrid);
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init, { once: true });
  } else {
    init();
  }
})();
