/* industries.html — inline script extracted by tools/migrate-page.js */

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

      /* Search data */
      var searchData = {
        "accounting-finance": { products: "Starter $34.99, Growth $89.99, Professional $219.99", stats: "5K records, 25K records, 75K+ records" },
        "agencies-business": { products: "Starter $34.99, Growth $89.99, Professional $149.99, Business $249.99", stats: "5K records, 25K records, 50K records, 130K+ records" },
        "automotive": { products: "Starter $34.99, Growth $89.99, Professional $149.99, Business $279.99", stats: "5K records, 25K records, 50K records, 155K+ records" },
        "beauty-wellness": { products: "Starter $34.99, Growth $89.99, Professional $149.99, Business $299.99", stats: "5K records, 25K records, 50K records, 170K+ records" },
        "clinics": { products: "Starter $34.99, Growth $89.99, Professional $149.99, Business $219.99", stats: "5K records, 25K records, 50K records, 86K+ records" },
        "construction": { products: "Starter $34.99, Growth $89.99, Professional $149.99, Business $299.99", stats: "5K records, 25K records, 50K records, 180K+ records" },
        "dentists": { products: "Starter $34.99, Growth $89.99, Professional $219.99", stats: "5K records, 25K records, 76K+ records" },
        "education": { products: "Starter $34.99, Growth $89.99, Professional $269.99", stats: "5K records, 25K records, 140K+ records" },
        "events-leisure": { products: "Starter $34.99, Growth $89.99, Professional $249.99", stats: "5K records, 25K records, 125K+ records" },
        "food-restaurants": { products: "Starter $34.99, Growth $89.99, Professional $149.99, Business $249.99", stats: "5K records, 25K records, 50K records, 100K records" },
        "home-services": { products: "Starter $34.99, Growth $89.99, Professional $149.99, Business $299.99", stats: "5K records, 25K records, 50K records, 175K+ records" },
        "hotels-hospitality": { products: "Starter $34.99, Growth $89.99, Professional $199.99", stats: "5K records, 25K records, 65K+ records" },
        "legal": { products: "Starter $34.99, Growth $89.99, Professional $149.99", stats: "5K records, 25K records, 50K records" },
        "logistics": { products: "Starter $34.99, Growth $89.99, Professional $149.99, Business $169.99", stats: "5K records, 25K records, 50K records, 58K records" },
        "real-estate": { products: "Starter $49.99, Growth $99.99, Professional $169.99", stats: "5K records, 25K records, 50K records" },
        "travel-hospitality": { products: "Starter $34.99, Growth $89.99, Professional $199.99", stats: "5K records, 25K records, 65K+ records" }
      };

      /* Search */
      var searchInput = document.getElementById("industry-search");
      var allGrid = document.getElementById("all-industries");
      var noResults = document.getElementById("no-results");
      var featuredSection = document.getElementById("featured-section");
      var allSectionHead = allGrid ? allGrid.closest("section").querySelector(".section-head") : null;

      function highlightText(el, query) {
        if (!query) return;
        var walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null, false);
        var nodes = [];
        while (walker.nextNode()) nodes.push(walker.currentNode);
        nodes.forEach(function (node) {
          var txt = node.textContent;
          var lower = txt.toLowerCase();
          var idx = lower.indexOf(query);
          if (idx === -1) return;
          var frag = document.createDocumentFragment();
          var pos = 0;
          while (idx !== -1) {
            if (idx > pos) frag.appendChild(document.createTextNode(txt.slice(pos, idx)));
            var mark = document.createElement("mark");
            mark.className = "search-hl";
            mark.textContent = txt.slice(idx, idx + query.length);
            frag.appendChild(mark);
            pos = idx + query.length;
            idx = lower.indexOf(query, pos);
          }
          if (pos < txt.length) frag.appendChild(document.createTextNode(txt.slice(pos)));
          node.parentNode.replaceChild(frag, node);
        });
      }

      function clearHighlights(el) {
        el.querySelectorAll("mark.search-hl").forEach(function (m) {
          m.parentNode.replaceChild(document.createTextNode(m.textContent), m);
        });
        el.normalize();
      }

      function addMetaTags(item, data, query) {
        var existing = item.querySelector(".all-item__meta");
        if (existing) existing.remove();
        if (!query || !data) return;
        var meta = document.createElement("div");
        meta.className = "all-item__meta";
        var tags = [];
        data.products.split(", ").forEach(function (p) {
          var parts = p.split(" ");
          var name = parts.slice(0, -1).join(" ");
          var price = parts[parts.length - 1];
          if (name.toLowerCase().indexOf(query) !== -1 || price.toLowerCase().indexOf(query) !== -1) {
            tags.push(name + " " + price);
          }
        });
        if (tags.length === 0) {
          data.stats.split(", ").forEach(function (s) {
            if (s.toLowerCase().indexOf(query) !== -1) tags.push(s);
          });
        }
        tags.slice(0, 3).forEach(function (t) {
          var span = document.createElement("span");
          span.className = "all-item__tag";
          span.textContent = t;
          meta.appendChild(span);
        });
        if (tags.length > 3) {
          var more = document.createElement("span");
          more.className = "all-item__tag";
          more.textContent = "+" + (tags.length - 3) + " more";
          meta.appendChild(more);
        }
        item.querySelector(".all-item__text").appendChild(meta);
      }

      if (searchInput && allGrid) {
        searchInput.addEventListener("input", function () {
          var q = this.value.toLowerCase().trim();
          var items = allGrid.querySelectorAll(".all-item");
          var visible = 0;
          items.forEach(function (item) {
            clearHighlights(item);
            var slug = item.getAttribute("data-slug") || "";
            var name = item.querySelector("h3").textContent.toLowerCase();
            var desc = item.querySelector("p").textContent.toLowerCase();
            var data = searchData[slug] || { products: "", stats: "" };
            var searchText = (name + " " + desc + " " + data.products + " " + data.stats).toLowerCase();
            var match = !q || searchText.indexOf(q) !== -1;
            item.style.display = match ? "" : "none";
            if (match) {
              visible++;
              if (q) {
                highlightText(item.querySelector("h3"), q);
                highlightText(item.querySelector("p"), q);
                addMetaTags(item, data, q);
              } else {
                var meta = item.querySelector(".all-item__meta");
                if (meta) meta.remove();
              }
            }
          });
          if (noResults) noResults.classList.toggle("visible", visible === 0);
          if (featuredSection) featuredSection.style.display = q ? "none" : "";
          if (allSectionHead) allSectionHead.style.display = q ? "none" : "";
        });
      }

      /* Footer logo fallback */
      var footerLogo = document.querySelector(".footer-logo-img");
      if (footerLogo) {
        footerLogo.addEventListener("error", function () {
          var span = document.createElement("span");
          span.style.color = "#fff";
          span.style.fontSize = "1.5rem";
          span.style.fontWeight = "700";
          span.textContent = "LeadsPitch";
          this.parentElement.innerHTML = "";
          this.parentElement.appendChild(span);
        });
      }

      /* Reveal */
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
