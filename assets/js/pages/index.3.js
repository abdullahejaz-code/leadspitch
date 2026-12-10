/* index.html — inline script extracted by tools/migrate-page.js */

    // Hero heading fall animation
    (function() {
      var heading = document.getElementById('hero-heading');
      if (!heading) return;
      if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        heading.classList.add('hero-visible');
        return;
      }
      setTimeout(function() { heading.classList.add('hero-visible'); }, 100);
    })();
