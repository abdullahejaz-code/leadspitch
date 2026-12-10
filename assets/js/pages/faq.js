/* faq.html — inline script extracted by tools/migrate-page.js */

    (function () {
      var header = document.querySelector(".site-header");
      var toggle = document.querySelector(".nav-toggle");
      var panel = document.getElementById("mobile-nav");

      function onScroll() {
        if (!header) return;
        header.classList.toggle("is-scrolled", window.scrollY > 8);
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

      // Accordions
      document.querySelectorAll(".acc-trigger").forEach(function (btn) {
        btn.addEventListener("click", function () {
          var item = btn.closest(".acc");
          var isOpen = item.classList.contains("open");
          item.classList.toggle("open", !isOpen);
          btn.setAttribute("aria-expanded", isOpen ? "false" : "true");
        });
      });

      // Expand/Collapse All
      var toggleAllBtn = document.getElementById("toggle-all");
      var allAccItems = document.querySelectorAll(".acc");
      if (toggleAllBtn) {
        toggleAllBtn.addEventListener("click", function () {
          var anyOpen = Array.prototype.some.call(allAccItems, function (el) { return el.classList.contains("open"); });
          allAccItems.forEach(function (item) {
            var trigger = item.querySelector(".acc-trigger");
            if (anyOpen) {
              item.classList.remove("open");
              if (trigger) trigger.setAttribute("aria-expanded", "false");
            } else {
              item.classList.add("open");
              if (trigger) trigger.setAttribute("aria-expanded", "true");
            }
          });
          toggleAllBtn.textContent = anyOpen ? "Expand all" : "Collapse all";
          toggleAllBtn.setAttribute("aria-expanded", anyOpen ? "false" : "true");
        });
      }

      // Search
      var searchInput = document.getElementById("faq-search");
      var searchClear = document.getElementById("search-clear");
      var searchCount = document.getElementById("search-count");
      var noResults = document.getElementById("no-results");
      var allQuestions = document.querySelectorAll("[data-question]");
      var allCategories = document.querySelectorAll("[data-category]");

      function doSearch() {
        var q = searchInput.value.trim().toLowerCase();
        if (!q) {
          // Reset
          allQuestions.forEach(function (el) { el.style.display = ""; });
          allCategories.forEach(function (el) { el.style.display = ""; });
          searchCount.textContent = "";
          noResults.classList.remove("visible");
          searchClear.classList.remove("visible");
          return;
        }
        searchClear.classList.add("visible");
        var count = 0;
        allQuestions.forEach(function (el) {
          var text = el.textContent.toLowerCase();
          var match = text.indexOf(q) !== -1;
          el.style.display = match ? "" : "none";
          if (match) count++;
        });
        // Hide empty categories
        allCategories.forEach(function (cat) {
          var visibleQs = cat.querySelectorAll("[data-question]");
          var hasVisible = Array.prototype.some.call(visibleQs, function (el) { return el.style.display !== "none"; });
          cat.style.display = hasVisible ? "" : "none";
        });
        searchCount.textContent = count + " question" + (count !== 1 ? "s" : "") + " found";
        noResults.classList.toggle("visible", count === 0);
      }

      if (searchInput) {
        searchInput.addEventListener("input", doSearch);
        searchClear.addEventListener("click", function () {
          searchInput.value = "";
          doSearch();
          searchInput.focus();
        });
      }

      // Active category nav on scroll
      var catNavLinks = document.querySelectorAll(".cat-nav a");
      var catSections = [];
      catNavLinks.forEach(function (link) {
        var id = link.getAttribute("href").replace("#", "");
        var section = document.getElementById(id);
        if (section) catSections.push({ link: link, section: section });
      });

      function updateActiveCat() {
        var scrollY = window.scrollY + 160;
        var current = null;
        for (var i = 0; i < catSections.length; i++) {
          if (catSections[i].section.offsetTop <= scrollY) {
            current = catSections[i];
          }
        }
        catNavLinks.forEach(function (l) { l.classList.remove("active"); });
        if (current) current.link.classList.add("active");
      }
      window.addEventListener("scroll", updateActiveCat, { passive: true });
      updateActiveCat();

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
