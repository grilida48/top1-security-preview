const motionPreference = matchMedia("(prefers-reduced-motion: no-preference)");

if (motionPreference.matches && "IntersectionObserver" in window) {
  const targets = document.querySelectorAll(
    ".services-head, .company-copy, .company-photo, .documents-intro, .company-details, .jobs-inner > div:first-child, .job-options a, .contacts-inner"
  );
  const serviceCards = document.querySelectorAll(".service-list > div");
  const serviceList = document.querySelector(".service-list");
  function reveal(target) {
    target.setAttribute("data-entered", "");
    observer.unobserve(target);
  }

  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      reveal(entry.target);
    }
  }, { rootMargin: "0px 0px -24px 0px", threshold: .01 });

  const serviceObserver = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      serviceCards.forEach((card) => card.setAttribute("data-entered", ""));
      serviceObserver.disconnect();
    }
  }, { rootMargin: "0px 0px -18% 0px", threshold: .1 });

  serviceCards.forEach((card, index) => {
    card.style.setProperty("--entrance-delay", `${index * 650}ms`);
    card.setAttribute("data-entrance", "service");
  });
  serviceObserver.observe(serviceList);

  for (const target of targets) {
    if (target.getBoundingClientRect().top < window.innerHeight * .92) continue;
    const isPhoto = target.matches(".company-photo");
    const isStaggered = target.matches(".job-options a");
    const index = isStaggered ? Math.min(2, Array.from(target.parentElement.children).indexOf(target)) : 0;
    target.style.setProperty("--entrance-duration", isPhoto ? "1000ms" : "850ms");
    target.style.setProperty("--entrance-delay", `${index * 70}ms`);
    target.setAttribute("data-entrance", isPhoto ? "photo" : "text");
    observer.observe(target);
  }

  function revealFocused(event) {
    const target = event.target.closest("[data-entrance]");
    if (!target) return;
    target.style.setProperty("--entrance-delay", "0ms");
    if (target.matches(".service-list > div")) {
      target.setAttribute("data-entered", "");
      return;
    }
    reveal(target);
  }
  document.addEventListener("focusin", revealFocused);

  motionPreference.addEventListener("change", () => {
    if (motionPreference.matches) return;
    observer.disconnect();
    serviceObserver.disconnect();
    document.removeEventListener("focusin", revealFocused);
    for (const target of targets) {
      target.removeAttribute("data-entrance");
      target.removeAttribute("data-entered");
      target.style.removeProperty("--entrance-duration");
      target.style.removeProperty("--entrance-delay");
    }
    for (const card of serviceCards) {
      card.removeAttribute("data-entrance");
      card.removeAttribute("data-entered");
      card.style.removeProperty("--entrance-delay");
    }
  });
}
