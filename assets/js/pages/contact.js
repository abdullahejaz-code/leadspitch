/* contact.html — inline script extracted by tools/migrate-page.js */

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

      // Form validation + submission
      var form = document.getElementById("contact-form");
      var success = document.getElementById("form-success");
      var submitBtn = form ? form.querySelector('button[type="submit"]') : null;
      var endpoint = "https://script.google.com/macros/s/AKfycbxtnjs4qDDaXiD-J5o2gvjbUM4SMYv3dYqQsT_v1Urs_soI5_SUXIdzGvP3yZ-VYpivIg/exec";

      // Validation helpers
      var EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
      var GIBBERISH_WORDS = ["asdf", "qwerty", "zxcv", "poiu", "lkjh", "mnbvc", "test", "testing", "tester", "foo", "bar", "abc", "xyz", "random", "none", "n/a", "na", "unknown", "fgh", "jkl", "qwe", "rty", "uio", "pas"];
      var FAKE_EMAIL_DOMAINS = [
        "example.com", "test.com", "testmail.com", "asdf.com", "mailinator.com",
        "yopmail.com", "guerrillamail.com", "sharklasers.com", "temp-mail.org",
        "fake.com", "random.com", "domain.com", "email.com", "mail.com",
        "test.org", "example.org", "invalid.com", "null.com", "nowhere.com"
      ];

      // Detect gibberish like "edwdewjd", "aaaa", "qweqwe", "asdf"
      function isGibberish(str) {
        var s = (str || "").toLowerCase().replace(/[\s_\-.,!?@'"]/g, "");
        if (!s || s.length < 2) return true;
        // Repeating single char: aaaa, bbbb
        if (/^(.)\1+$/.test(s)) return true;
        // Repeating pairs: ababab
        if (s.length >= 6 && /^(..)\1+$/.test(s)) return true;
        // Alternating keyboard patterns: qweqwe, asdasd
        if (/^(qwe|asd|zxc|wer|sdf|xcv|ert|dfg|vbn|rty|fgh|bnm)+$/.test(s)) return true;
        // Long strings with no vowels: wqrwqrwqr
        if (s.length > 4 && !/[aeiouy]/i.test(s)) return true;
        // 5+ consonants in a row (not typical in real words)
        if (/[bcdfghjklmnpqrstvwxz]{5,}/i.test(s)) return true;
        // Common garbage words
        for (var i = 0; i < GIBBERISH_WORDS.length; i++) {
          if (s.indexOf(GIBBERISH_WORDS[i]) !== -1) return true;
        }
        return false;
      }

      function validateName(name) {
        var n = (name || "").trim();
        if (!n) return "Please enter your name.";
        if (n.length < 2) return "Your name should be at least 2 characters.";
        if (n.length > 80) return "Please keep your name under 80 characters.";
        if (!/[a-zA-Z\u00C0-\u024F]/.test(n)) return "Your name should contain letters.";
        if (isGibberish(n)) return "Please enter your real name — that doesn't look valid.";
        return "";
      }

      function validateEmail(email) {
        var e = (email || "").trim();
        if (!e) return "Please enter your email address.";
        if (e.length > 254) return "That email looks too long.";
        if (!EMAIL_REGEX.test(e)) return "Please enter a valid email (e.g., name@company.com).";
        var at = e.lastIndexOf("@");
        var local = e.slice(0, at);
        var domain = e.slice(at + 1).toLowerCase();
        if (local.length > 64) return "The part before @ is too long.";
        if (domain.indexOf(".") === -1) return "That email is missing a valid domain.";
        var tld = domain.split(".").pop();
        if (tld.length < 2) return "That email's domain doesn't look valid.";
        for (var i = 0; i < FAKE_EMAIL_DOMAINS.length; i++) {
          if (domain === FAKE_EMAIL_DOMAINS[i]) return "Please use a real email address — we can't reply to that one.";
        }
        if (isGibberish(local.replace(/[._\-+]/g, ""))) return "That email doesn't look real. Please double-check it.";
        return "";
      }

      function validateSubject(subject) {
        if (!subject) return "Please choose a topic from the list.";
        return "";
      }

      function validateMessage(message) {
        var m = (message || "").trim();
        if (!m) return "Please write a message.";
        if (m.length < 10) return "Your message should be at least 10 characters.";
        if (m.length > 5000) return "Your message is too long (max 5000 characters).";
        var words = m.split(/\s+/);
        var realWords = words.filter(function (w) {
          return w.length >= 3 && !isGibberish(w);
        });
        if (realWords.length === 0) return "Please write a real message so we can help you.";
        return "";
      }

      // Error display helpers
      function findErrorEl(field) {
        return document.getElementById(field.id + "-error");
      }

      function showError(field, msg) {
        var el = findErrorEl(field);
        if (el) {
          el.textContent = msg;
          el.classList.add("show");
          el.setAttribute("role", "alert");
        }
        field.classList.add("is-invalid");
        field.setAttribute("aria-invalid", "true");
      }

      function clearError(field) {
        var el = findErrorEl(field);
        if (el) {
          el.textContent = "";
          el.classList.remove("show");
          el.removeAttribute("role");
        }
        field.classList.remove("is-invalid");
        field.removeAttribute("aria-invalid");
      }

      function validateField(field) {
        var msg = "";
        if (field.id === "cf-name") msg = validateName(field.value);
        else if (field.id === "cf-email") msg = validateEmail(field.value);
        else if (field.id === "cf-subject") msg = validateSubject(field.value);
        else if (field.id === "cf-message") msg = validateMessage(field.value);
        if (msg) {
          showError(field, msg);
          return false;
        }
        clearError(field);
        return true;
      }

      // Submit handler
      function handleSubmit(e) {
        if (e) e.preventDefault();
        if (!form) return;

        // Honeypot check — bots fill hidden fields, humans don't.
        var honeypot = document.getElementById("cf-website");
        if (honeypot && honeypot.value) return;

        var valid = true;
        form.querySelectorAll("[required]").forEach(function (field) {
          if (!validateField(field)) valid = false;
        });
        if (!valid) {
          var firstInvalid = form.querySelector(".is-invalid");
          if (firstInvalid) firstInvalid.focus();
          return;
        }

        if (submitBtn) {
          submitBtn.disabled = true;
          submitBtn.textContent = "Sending—";
        }

        var fd = new FormData();
        fd.append("name", form.querySelector("#cf-name").value.trim());
        fd.append("email", form.querySelector("#cf-email").value.trim());
        fd.append("subject", form.querySelector("#cf-subject").value);
        fd.append("message", form.querySelector("#cf-message").value.trim());

        fetch(endpoint, { method: "POST", mode: "no-cors", body: fd })
          .then(function () {
            form.style.display = "none";
            success.classList.add("show");
          })
          .catch(function () {
            if (submitBtn) {
              submitBtn.disabled = false;
              submitBtn.textContent = "Send message";
            }
            alert("Something went wrong. Please try again.");
          });
      }

      // Wire up listeners
      if (form) {
        form.addEventListener("submit", handleSubmit);
        form.querySelectorAll("[required]").forEach(function (field) {
          // Validate when the user leaves a field
          field.addEventListener("blur", function () {
            validateField(field);
          });
          // Live re-check once a field has already been marked invalid
          field.addEventListener("input", function () {
            if (field.classList.contains("is-invalid")) validateField(field);
          });
        });
      }
      if (submitBtn) {
        submitBtn.addEventListener("click", function (e) {
          e.preventDefault();
          handleSubmit(e);
        });
      }

      // Message character counter
      var msgField = document.getElementById("cf-message");
      var msgCount = document.getElementById("cf-message-count");
      if (msgField && msgCount) {
        msgField.addEventListener("input", function () {
          msgCount.textContent = msgField.value.length + " / 5000";
        });
      }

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
