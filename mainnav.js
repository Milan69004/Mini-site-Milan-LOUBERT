
(() => {
  "use strict";

  const onReady = (fn) => {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", fn, { once: true });
    } else {
      fn();
    }
  };

  onReady(() => {
    const nav = document.getElementById("mainnav");
    if (!nav) return;

    const burger = nav.querySelector(".mainnav__burger");
    const drawer = nav.querySelector("#mainnav-drawer");
    const overlay = nav.querySelector(".mainnav__overlay");
    const closeButtons = nav.querySelectorAll("[data-mainnav-close]");

    const setScrolled = () => {
      const scrolled = window.scrollY > 0;
      nav.classList.toggle("scrolled", scrolled);
    };

    const openDrawer = () => {
      nav.dataset.open = "true";
      burger?.setAttribute("aria-expanded", "true");

      overlay.hidden = false;
      drawer.hidden = false;
      drawer.setAttribute("aria-hidden", "false");

      document.documentElement.style.overflow = "hidden";

      const focusTarget = drawer.querySelector("[data-mainnav-close]") || drawer.querySelector("a");
      focusTarget?.focus();
    };

    const closeDrawer = () => {
      nav.dataset.open = "false";
      burger?.setAttribute("aria-expanded", "false");

      const cleanup = () => {
        if (nav.dataset.open === "true") return;
        overlay.hidden = true;
        drawer.hidden = true;
        drawer.setAttribute("aria-hidden", "true");
        document.documentElement.style.overflow = "";
        burger?.focus();
      };

      const prefersReduced = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
      if (prefersReduced) {
        cleanup();
      } else {
        const handler = () => {
          drawer.removeEventListener("transitionend", handler);
          cleanup();
        };
        drawer.addEventListener("transitionend", handler);
      }
    };

    const isOpen = () => nav.dataset.open === "true";

    setScrolled();
    window.addEventListener("scroll", setScrolled, { passive: true });

    burger?.addEventListener("click", () => {
      if (isOpen()) closeDrawer();
      else openDrawer();
    });

    closeButtons.forEach((btn) => btn.addEventListener("click", closeDrawer));

    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && isOpen()) closeDrawer();
    });

    drawer?.addEventListener("click", (e) => {
      const target = e.target;
      if (target instanceof HTMLAnchorElement) closeDrawer();
    });

    drawer?.addEventListener("keydown", (e) => {
      if (e.key !== "Tab" || !isOpen()) return;
      const focusables = drawer.querySelectorAll(
        'a, button, [tabindex]:not([tabindex="-1"])'
      );
      if (!focusables.length) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      const active = document.activeElement;

      if (e.shiftKey && active === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && active === last) {
        e.preventDefault();
        first.focus();
      }
    });
  });
})();