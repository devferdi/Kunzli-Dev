(() => {
  function onToggle(e) {
    const details = e.target;
    if (!(details instanceof HTMLDetailsElement) || !details.open) return;

    const group = details.closest("[data-accordion-group]");
    if (!group || group.hasAttribute("data-multiple")) return;

    // close siblings when one opens
    group.querySelectorAll("details[open]").forEach((d) => {
      if (d !== details) d.open = false;
    });
  }

  // prevent closing the one that's already open (click/tap)
  function onSummaryClick(e) {
    const summary = e.target.closest("summary");
    if (!summary) return;

    const details = summary.closest("details");
    if (!details) return;

    const group = summary.closest("[data-accordion-group]");
    if (!group || group.hasAttribute("data-multiple")) return;

    if (details.open) {
      e.preventDefault(); // stop native toggle (would close it)
      // optionally: summary.blur(); // if you don't want focus ring to toggle again
    }
  }

  // prevent closing via keyboard (Enter/Space)
  function onSummaryKeyDown(e) {
    const key = e.key;
    if (key !== "Enter" && key !== " " && key !== "Spacebar") return;

    const summary = e.target.closest("summary");
    if (!summary) return;

    const details = summary.closest("details");
    if (!details) return;

    const group = summary.closest("[data-accordion-group]");
    if (!group || group.hasAttribute("data-multiple")) return;

    if (details.open) {
      e.preventDefault(); // block native toggle that would close it
    }
  }

  function bind(root = document) {
    root.querySelectorAll("[data-accordion-group]").forEach((group) => {
      // toggle doesn't bubble → use capture
      group.addEventListener("toggle", onToggle, true);
      // intercept summary interactions before native toggle fires
      group.addEventListener("click", onSummaryClick, true);
      group.addEventListener("keydown", onSummaryKeyDown, true);
    });
  }

  document.addEventListener("DOMContentLoaded", () => bind());
  document.addEventListener("shopify:section:load", (e) => bind(e.target));
  document.addEventListener("shopify:section:select", (e) => bind(e.target));
})();
