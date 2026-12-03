const siteHeader = document.querySelector(".site-header");
const menuToggle = siteHeader?.querySelector(".menu-toggle");
const headerNav = siteHeader?.querySelector(".header-nav");

if (menuToggle && headerNav) {
  const mobileHeader = matchMedia("(max-width: 62rem)");
  const toggleLabel = menuToggle.querySelector(".menu-toggle-label");

  function setMenu(open) {
    const expanded = mobileHeader.matches && open;
    menuToggle.setAttribute("aria-expanded", String(expanded));
    toggleLabel.textContent = expanded ? "Закрыть" : "Меню";
    headerNav.hidden = mobileHeader.matches && !expanded;
    siteHeader.toggleAttribute("data-menu-open", expanded);
  }

  function syncHeader() {
    const focusWillHide = mobileHeader.matches && headerNav.contains(document.activeElement);
    const toggleHadFocus = document.activeElement === menuToggle;
    menuToggle.hidden = !mobileHeader.matches;
    setMenu(false);
    if (focusWillHide) menuToggle.focus({ preventScroll: true });
    else if (!mobileHeader.matches && toggleHadFocus) headerNav.querySelector("a")?.focus({ preventScroll: true });
  }

  menuToggle.addEventListener("click", () => {
    setMenu(menuToggle.getAttribute("aria-expanded") !== "true");
  });

  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape" || !siteHeader.hasAttribute("data-menu-open")) return;
    event.preventDefault();
    setMenu(false);
    menuToggle.focus({ preventScroll: true });
  });

  headerNav.addEventListener("click", (event) => {
    const link = event.target.closest("a[href^='#']");
    if (!link || !mobileHeader.matches) return;
    setMenu(false);
    const target = document.getElementById(link.hash.slice(1));
    if (!target) return;
    const hadTabIndex = target.hasAttribute("tabindex");
    if (!hadTabIndex) target.setAttribute("tabindex", "-1");
    target.focus({ preventScroll: true });
    if (!hadTabIndex) target.addEventListener("blur", () => target.removeAttribute("tabindex"), { once: true });
  });

  document.addEventListener("click", (event) => {
    if (!siteHeader.hasAttribute("data-menu-open") || siteHeader.contains(event.target)) return;
    const focusWasInNav = headerNav.contains(document.activeElement);
    setMenu(false);
    if (focusWasInNav) menuToggle.focus({ preventScroll: true });
  });

  mobileHeader.addEventListener("change", syncHeader);
  siteHeader.setAttribute("data-nav-ready", "");
  syncHeader();
}
