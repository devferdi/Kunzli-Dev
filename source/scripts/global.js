function updateLayoutHeights() {
  const header = document.querySelector("header");
  const marquee = document.querySelector("marquee-component");

  if (header) {
    document.documentElement.style.setProperty(
      "--header-height",
      `${header.offsetHeight}px`
    );
  }
  if (marquee) {
    document.documentElement.style.setProperty(
      "--marquee-height",
      `${marquee.offsetHeight}px`
    );
  }
}

window.addEventListener("load", updateLayoutHeights);
window.addEventListener("resize", updateLayoutHeights);