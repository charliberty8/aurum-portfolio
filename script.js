/* 石一鑫 · 作品集 — interactions & image-slot loading
   No dependencies. All content lives in index.html; images are optional.
*/
(() => {
  "use strict";

  document.documentElement.classList.add("js");

  /* --------------------------------------------------------------------------
     1. Header: hairline appears once the page has scrolled.
     -------------------------------------------------------------------------- */
  const header = document.querySelector(".site-header");
  const syncHeader = () => {
    if (header) header.classList.toggle("is-scrolled", window.scrollY > 8);
  };
  syncHeader();
  window.addEventListener("scroll", syncHeader, { passive: true });

  /* --------------------------------------------------------------------------
     2. Image slots
        Every <figure data-media data-src="..." data-alt="..."> shows a designed
        placeholder until the matching file exists in assets/images/. Drop the
        file in with the exact filename and refresh — no code change needed.
     -------------------------------------------------------------------------- */
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  // Reuse the thumbnail after native lazy loading, including cached images.
  document.querySelectorAll(".archive__item img").forEach((img) => {
    const setBackdrop = () => {
      if (img.naturalWidth) img.parentElement.style.setProperty("--still", 'url("' + img.currentSrc + '")');
    };
    img.addEventListener("load", setBackdrop);
    if (img.complete) setBackdrop();
  });

  const mediaItems = Array.from(document.querySelectorAll("[data-media][data-src]"));

  mediaItems.forEach((figure, index) => {
    const src = figure.getAttribute("data-src");
    if (!src) return;

    const probe = new Image();
    probe.decoding = "async";

    probe.onload = () => {
      const img = document.createElement("img");
      img.className = "media__img";
      img.src = src;
      img.alt = figure.getAttribute("data-alt") || "";
      img.decoding = "async";
      if (index === 0 && !reduceMotion) {
        img.loading = "eager";
      } else {
        img.loading = "lazy";
      }

      figure.removeAttribute("role");
      figure.removeAttribute("aria-label");
      figure.appendChild(img);
      // Force a style flush so the fade-in runs when the image is already cached.
      void img.offsetWidth;
      figure.classList.add("has-image");
    };

    probe.onerror = () => {
      // Placeholder stays in place until the file is supplied.
      console.info(`[作品集] 图片位待放入：${src}`);
    };

    probe.src = src;
  });

  /* --------------------------------------------------------------------------
     3. Reveal on scroll
     -------------------------------------------------------------------------- */
  const revealItems = Array.from(document.querySelectorAll(".reveal"));

  if (!("IntersectionObserver" in window) || reduceMotion) {
    revealItems.forEach((el) => el.classList.add("in-view"));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("in-view");
          observer.unobserve(entry.target);
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
    );
    revealItems.forEach((el) => revealObserver.observe(el));
  }

  /* --------------------------------------------------------------------------
     4. Scroll spy for the primary navigation
     -------------------------------------------------------------------------- */
  const navLinks = Array.from(document.querySelectorAll("[data-nav]"));
  const spySections = navLinks
    .map((link) => {
      const id = link.getAttribute("href");
      return id && id.startsWith("#") ? document.querySelector(id) : null;
    })
    .filter(Boolean)
    .sort((a, b) => a.offsetTop - b.offsetTop);

  let spyTicking = false;

  const updateActiveNav = () => {
    spyTicking = false;
    if (!spySections.length) return;

    const probeLine = window.scrollY + Math.min(window.innerHeight * 0.36, 320);
    let currentId = "";

    spySections.forEach((section) => {
      if (section.offsetTop <= probeLine) currentId = section.id;
    });

    // At the very bottom the closing contact area is showing; clear the active tab.
    const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
    if (atBottom) currentId = "";

    navLinks.forEach((link) => {
      const isActive = link.getAttribute("href") === `#${currentId}`;
      link.classList.toggle("is-active", isActive);
      if (isActive) {
        link.setAttribute("aria-current", "location");
      } else {
        link.removeAttribute("aria-current");
      }
    });
  };

  const requestSpyUpdate = () => {
    if (spyTicking) return;
    spyTicking = true;
    window.requestAnimationFrame(updateActiveNav);
  };

  if (spySections.length) {
    updateActiveNav();
    window.addEventListener("scroll", requestSpyUpdate, { passive: true });
    window.addEventListener("resize", requestSpyUpdate, { passive: true });
    window.addEventListener("load", requestSpyUpdate, { once: true });
  }
})();
