/* terms.html — inline script extracted by tools/migrate-page.js */

    (function () {
      var header = document.querySelector(".site-header");
      var toggle = document.querySelector(".nav-toggle");
      var panel = document.getElementById("mobile-nav");
      var progressFill = document.getElementById("progress-fill");

      function onScroll() {
        if (!header) return;
        header.classList.toggle("is-scrolled", window.scrollY > 8);

        // Progress bar
        if (progressFill) {
          var scrollTop = window.scrollY;
          var docHeight = document.documentElement.scrollHeight - window.innerHeight;
          var progress = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
          progressFill.style.width = Math.min(progress, 100) + "%";
        }
      }
      window.addEventListener("scroll", onScroll, { passive: true });
      onScroll();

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
          var open = toggle.getAttribute("aria-expanded") === "true";
          if (open) closeNav(); else openNav();
        });
        if (closeBtn) closeBtn.addEventListener("click", closeNav);
        panel.querySelectorAll("a").forEach(function (a) {
          a.addEventListener("click", closeNav);
        });
      }

      document.querySelectorAll(".nav-dropdown").forEach(function(dropdown) {
        var toggle = dropdown.querySelector(".nav-dropdown-toggle");
        if (!toggle) return;
        toggle.addEventListener("click", function(e) {
          e.stopPropagation();
          var wasOpen = dropdown.classList.contains("open");
          document.querySelectorAll(".nav-dropdown.open").forEach(function(d) { d.classList.remove("open"); d.querySelector(".nav-dropdown-toggle").setAttribute("aria-expanded", "false"); });
          if (!wasOpen) { dropdown.classList.add("open"); toggle.setAttribute("aria-expanded", "true"); }
        });
      });
      document.addEventListener("click", function() {
        document.querySelectorAll(".nav-dropdown.open").forEach(function(d) { d.classList.remove("open"); d.querySelector(".nav-dropdown-toggle").setAttribute("aria-expanded", "false"); });
      });

      document.querySelectorAll(".mobile-dropdown-toggle").forEach(function(btn) {
        btn.addEventListener("click", function() {
          var panel = btn.nextElementSibling;
          if (!panel) return;
          var isOpen = btn.getAttribute("aria-expanded") === "true";
          btn.setAttribute("aria-expanded", isOpen ? "false" : "true");
          panel.classList.toggle("open");
        });
      });

      // Mobile TOC toggle
      var tocToggle = document.querySelector(".toc-mobile-toggle");
      var tocList = document.getElementById("toc-list");
      if (tocToggle && tocList) {
        tocToggle.addEventListener("click", function () {
          var open = tocToggle.getAttribute("aria-expanded") === "true";
          tocToggle.setAttribute("aria-expanded", open ? "false" : "true");
          tocList.parentElement.classList.toggle("open", !open);
        });
        tocList.querySelectorAll("a").forEach(function (a) {
          a.addEventListener("click", function () {
            tocToggle.setAttribute("aria-expanded", "false");
            tocList.parentElement.classList.remove("open");
          });
        });
      }

      // Active TOC highlight on scroll
      var sections = document.querySelectorAll(".doc-section[id]");
      var tocLinks = document.querySelectorAll(".toc-link[href]");
      function updateToc() {
        var scrollY = window.scrollY + 120;
        var current = "";
        sections.forEach(function (s) {
          if (s.offsetTop <= scrollY) current = s.id;
        });
        tocLinks.forEach(function (link) {
          link.classList.toggle("active", link.getAttribute("href") === "#" + current);
        });
      }
      window.addEventListener("scroll", updateToc, { passive: true });
      updateToc();

      // Footer year
      var yEl = document.getElementById("y");
      if (yEl) yEl.textContent = new Date().getFullYear();

      // Reveal on scroll
      var observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) entry.target.classList.add("is-in");
        });
      }, { threshold: 0.1, rootMargin: "0px 0px -40px 0px" });
      document.querySelectorAll(".reveal").forEach(function (el) { observer.observe(el); });

      /* Heading fall — standalone headings outside .reveal get their own observer */
      (function () {
        if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        if (!("IntersectionObserver" in window)) return;
        var hIo = new IntersectionObserver(function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-in");
              hIo.unobserve(entry.target);
            }
          });
        }, { threshold: 0.1, rootMargin: "0px 0px -40px 0px" });
        document.querySelectorAll("h1:not(.no-heading-fall), h2:not(.no-heading-fall), h3:not(.no-heading-fall)").forEach(function (h) {
          if (!h.closest(".reveal") && !h.closest(".site-footer")) hIo.observe(h);
        });
      })();

      (function () {
        var container = document.getElementById("footer-giant");
        var text = document.getElementById("giant-text");
        if (!container || !text) return;
        function fit() {
          var avail = container.offsetWidth;
          if (!avail) return;
          text.style.fontSize = "100px";
          var textW = text.offsetWidth;
          if (!textW) return;
          text.style.fontSize = Math.floor((avail / textW) * 100) + "px";
        }
        fit(); setTimeout(fit,100); setTimeout(fit,300); setTimeout(fit,600); setTimeout(fit,1000);
        var rt; window.addEventListener("resize",function(){ if(rt) clearTimeout(rt); rt=setTimeout(fit,100); });
      })();
    })();
