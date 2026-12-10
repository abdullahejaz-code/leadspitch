/* index.html — inline script extracted by tools/migrate-page.js */

    (function () {
      var header = document.querySelector(".site-header");
      var year = document.getElementById("y");
      if (year) year.textContent = String(new Date().getFullYear());

      function onScroll() {
        if (!header) return;
        header.classList.toggle("is-scrolled", window.scrollY > 8);
      }
      window.addEventListener("scroll", onScroll, { passive: true });
      onScroll();

      var toggle = document.querySelector(".nav-toggle");
      var panel = document.getElementById("mobile-nav");
      if (toggle && panel) {
        var closeBtn = panel.querySelector(".mobile-close");
        function openNav() {
          toggle.setAttribute("aria-expanded", "true");
          toggle.setAttribute("aria-label", "Close menu");
          panel.classList.add("open");
          document.body.style.overflow = "hidden";
        }
        function closeNav() {
          toggle.setAttribute("aria-expanded", "false");
          toggle.setAttribute("aria-label", "Open menu");
          panel.classList.remove("open");
          document.body.style.overflow = "";
        }
        toggle.addEventListener("click", function () {
          if (toggle.getAttribute("aria-expanded") === "true") closeNav(); else openNav();
        });
        if (closeBtn) closeBtn.addEventListener("click", closeNav);
        panel.querySelectorAll("a").forEach(function (a) { a.addEventListener("click", closeNav); });
      }

      document.querySelectorAll(".faq-item").forEach(function (item) {
        var btn = item.querySelector(".faq-q");
        if (!btn) return;
        btn.addEventListener("click", function () {
          var isOpen = item.classList.contains("open");
          document.querySelectorAll(".faq-item.open").forEach(function (el) {
            el.classList.remove("open");
            var b = el.querySelector(".faq-q");
            if (b) b.setAttribute("aria-expanded", "false");
          });
          if (!isOpen) {
            item.classList.add("open");
            btn.setAttribute("aria-expanded", "true");
          }
        });
      });

      document.querySelectorAll(".nav-dropdown").forEach(function (dropdown) {
        var t = dropdown.querySelector(".nav-dropdown-toggle");
        if (!t) return;
        t.addEventListener("click", function (e) {
          e.stopPropagation();
          var wasOpen = dropdown.classList.contains("open");
          document.querySelectorAll(".nav-dropdown.open").forEach(function (d) {
            d.classList.remove("open");
            d.querySelector(".nav-dropdown-toggle").setAttribute("aria-expanded", "false");
          });
          if (!wasOpen) {
            dropdown.classList.add("open");
            t.setAttribute("aria-expanded", "true");
          }
        });
      });
      document.addEventListener("click", function () {
        document.querySelectorAll(".nav-dropdown.open").forEach(function (d) {
          d.classList.remove("open");
          d.querySelector(".nav-dropdown-toggle").setAttribute("aria-expanded", "false");
        });
      });

      document.querySelectorAll(".mobile-dropdown-toggle").forEach(function (btn) {
        btn.addEventListener("click", function () {
          var p = btn.nextElementSibling;
          if (!p) return;
          var isOpen = btn.getAttribute("aria-expanded") === "true";
          btn.setAttribute("aria-expanded", isOpen ? "false" : "true");
          p.classList.toggle("open");
        });
      });

      var revealEls = document.querySelectorAll(".reveal");
      if ("IntersectionObserver" in window) {
        var io = new IntersectionObserver(function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              io.unobserve(entry.target);
            }
          });
        }, { threshold: 0.12 });
        revealEls.forEach(function (el) { io.observe(el); });
      } else {
        revealEls.forEach(function (el) { el.classList.add("is-visible"); });
      }

      /* Heading fall — standalone headings outside .reveal get their own observer */
      (function () {
        if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        if (!("IntersectionObserver" in window)) return;
        var hIo = new IntersectionObserver(function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              hIo.unobserve(entry.target);
            }
          });
        }, { threshold: 0.12 });
        document.querySelectorAll("h1:not(#hero-heading):not(.no-heading-fall), h2:not(.no-heading-fall), h3:not(.no-heading-fall)").forEach(function (h) {
          if (!h.closest(".reveal") && !h.closest(".site-footer")) hIo.observe(h);
        });
      })();

      (function () {
        function parseList(v) {
          return v.split(",").map(function (s) { return parseFloat(s.trim()); });
        }
        function fmtK(v) {
          if (v >= 1000) {
            return (v / 1000).toFixed(2).replace(/0+$/, "").replace(/\.$/, "") + "M";
          }
          if (Number.isInteger(v)) return v + "K";
          return v.toFixed(1).replace(/\.0$/, "") + "K";
        }

        var allCards = Array.prototype.slice.call(document.querySelectorAll("[data-tiers]"));
        if (!allCards.length) return;

        var globalMax = 0;
        allCards.forEach(function (c) {
          var tiers = parseList(c.getAttribute("data-tiers"));
          c._tiers = tiers;
          var top = Math.max.apply(null, tiers);
          if (top > globalMax) globalMax = top;
        });

        var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

        /* Hero cards: build sparkline bars + animate number */
        var heroes = Array.prototype.slice.call(document.querySelectorAll(".niche-hero[data-tiers]"));
        heroes.forEach(function (card) {
          var tiers = card._tiers;
          var top = Math.max.apply(null, tiers);

          var num = card.querySelector(".niche-hero__num");

          if (reduced || !("IntersectionObserver" in window)) {
            if (num) num.textContent = fmtK(top);
            return;
          }

          var started = false;
          var io = new IntersectionObserver(function (entries) {
            if (started) return;
            entries.forEach(function (entry) {
              if (!entry.isIntersecting) return;
              started = true;
              io.disconnect();
              if (!num) return;
              var start = null;
              function step(ts) {
                if (start === null) start = ts;
                var p = Math.min(1, (ts - start) / 1000);
                var eased = 1 - Math.pow(1 - p, 3);
                num.textContent = fmtK(top * eased);
                if (p < 1) requestAnimationFrame(step);
              }
              requestAnimationFrame(step);
            });
          }, { threshold: 0.25 });
          io.observe(card);
        });

        /* Standard cards: animate number + email */
        var stds = Array.prototype.slice.call(document.querySelectorAll(".niche-std[data-tiers]"));
        stds.forEach(function (card) {
          var tiers = card._tiers;
          var top = Math.max.apply(null, tiers);

          var num = card.querySelector(".niche-std__num");

          if (reduced || !("IntersectionObserver" in window)) {
            if (num) num.textContent = fmtK(top);
            card.classList.add("is-visible");
            return;
          }

          var started = false;
          var io = new IntersectionObserver(function (entries) {
            if (started) return;
            entries.forEach(function (entry) {
              if (!entry.isIntersecting) return;
              started = true;
              io.disconnect();
              card.classList.add("is-visible");
              if (!num) return;
              var start = null;
              function step(ts) {
                if (start === null) start = ts;
                var p = Math.min(1, (ts - start) / 1000);
                var eased = 1 - Math.pow(1 - p, 3);
                num.textContent = fmtK(top * eased);
                if (p < 1) requestAnimationFrame(step);
              }
              requestAnimationFrame(step);
            });
          }, { threshold: 0.25 });
          io.observe(card);
        });

        /* Compact strips: just set the final number */
        var strips = Array.prototype.slice.call(document.querySelectorAll(".niche-strip[data-tiers]"));
        strips.forEach(function (card) {
          var tiers = card._tiers;
          var top = Math.max.apply(null, tiers);
          var num = card.querySelector(".niche-strip__num");
          if (num) num.textContent = fmtK(top);
        });
      })();

      (function () {
        var container = document.getElementById("footer-giant");
        var text = document.getElementById("giant-text");
        if (!container || !text) return;
        var MAX_PX = 192;
        function fit() {
          var avail = container.offsetWidth;
          if (!avail) return;
          text.style.fontSize = "100px";
          var textW = text.offsetWidth;
          if (!textW) return;
          var size = Math.floor((avail / textW) * 100);
          text.style.fontSize = Math.min(size, MAX_PX) + "px";
        }
        fit(); setTimeout(fit,100); setTimeout(fit,300); setTimeout(fit,600); setTimeout(fit,1000);
        var rt; window.addEventListener("resize",function(){ if(rt) clearTimeout(rt); rt=setTimeout(fit,100); });
      })();
})();
