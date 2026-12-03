const photo = document.querySelector(".hero-photo");
const canMove = matchMedia("(prefers-reduced-motion: no-preference) and (hover: hover) and (pointer: fine)");

function resetPhoto() {
  photo?.style.removeProperty("--photo-x");
  photo?.style.removeProperty("--photo-y");
}

photo?.addEventListener("pointermove", (event) => {
  if (!canMove.matches || event.pointerType !== "mouse") return;
  const bounds = photo.getBoundingClientRect();
  if (!bounds.width || !bounds.height) return;
  const x = ((event.clientX - bounds.left) / bounds.width - .5) * -10;
  const y = ((event.clientY - bounds.top) / bounds.height - .5) * -8;
  photo.style.setProperty("--photo-x", `${x}px`);
  photo.style.setProperty("--photo-y", `${y}px`);
});

photo?.addEventListener("pointerleave", resetPhoto);
canMove.addEventListener("change", resetPhoto);

const hero = document.querySelector(".hero");
const flight = hero?.querySelector(".bullet-scene");
const allowFlight = matchMedia("(prefers-reduced-motion: no-preference)");

if (hero && flight) {
  let flightFrame = 0;
  let flightRange;
  let hasScrolled = false;
  let viewportWidth = window.innerWidth;
  const touchViewport = matchMedia("(hover: none) and (pointer: coarse)");

  function measureFlight() {
    const { top, width } = flight.getBoundingClientRect();
    const flightTop = top + window.scrollY;
    const start = Math.max(0, flightTop - window.innerHeight * .95);
    const end = Math.max(start + 160, flightTop - window.innerHeight * .1);
    flightRange = { start, end, width };
  }

  function drawFlight() {
    flightFrame = 0;
    const scrollY = window.scrollY;
    const { start, end, width } = flightRange;
    const progress = Math.max(0, Math.min(1, (scrollY - start) / (end - start)));
    const opacity = Math.min(1, progress / .08, (1 - progress) / .08);

    flight.style.setProperty("--flight-x", `${(-64 + progress * (width + 128)).toFixed(3)}px`);
    flight.style.setProperty("--flight-opacity", opacity.toFixed(3));
    flight.style.setProperty("--flight-progress", progress.toFixed(3));
    flight.toggleAttribute("data-active", allowFlight.matches && progress > 0 && progress < 1);
  }

  function queueFlight() {
    if (allowFlight.matches && !flightFrame) flightFrame = requestAnimationFrame(drawFlight);
  }

  function syncFlightPreference() {
    cancelAnimationFrame(flightFrame);
    flightFrame = 0;
    flight.removeAttribute("data-active");
    flight.style.setProperty("--flight-x", "-64px");
    flight.style.setProperty("--flight-opacity", "0");
    flight.style.setProperty("--flight-progress", "0");
    queueFlight();
  }

  window.addEventListener("scroll", () => {
    hasScrolled = true;
    queueFlight();
  }, { passive: true });
  window.addEventListener("resize", () => {
    const widthChanged = window.innerWidth !== viewportWidth;
    viewportWidth = window.innerWidth;
    // Mobile browser chrome and keyboards must not move the scroll timeline.
    if (widthChanged || !touchViewport.matches) measureFlight();
    queueFlight();
  });
  window.addEventListener("load", () => {
    if (!hasScrolled) measureFlight();
    queueFlight();
  });
  if ("ResizeObserver" in window) {
    const layoutObserver = new ResizeObserver(() => {
      if (Math.abs(flight.getBoundingClientRect().width - flightRange.width) > .5) {
        measureFlight();
        queueFlight();
      }
    });
    layoutObserver.observe(flight);
  }
  allowFlight.addEventListener("change", syncFlightPreference);
  // Keep the timeline stable when the form grows or validation adds content.
  measureFlight();
  syncFlightPreference();
}
