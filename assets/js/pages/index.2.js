/* index.html — inline script extracted by tools/migrate-page.js */

    (function () {
      var overlay = document.getElementById("industry-popup");
      var openBtn = document.getElementById("open-industry-popup");
      var openBtnCta = document.getElementById("open-industry-popup-cta");
      var openBtnPricing = document.getElementById("open-industry-popup-pricing");
      var closeBtn = document.getElementById("close-industry-popup");
      if (!overlay || !openBtn || !closeBtn) return;
      function openPopup() {
        overlay.classList.add("open");
        document.body.style.overflow = "hidden";
        closeBtn.focus();
      }
      function closePopup() {
        overlay.classList.remove("open");
        document.body.style.overflow = "";
      }
      openBtn.addEventListener("click", openPopup);
      if (openBtnCta) openBtnCta.addEventListener("click", openPopup);
      if (openBtnPricing) openBtnPricing.addEventListener("click", openPopup);
      var mobileNichesBtn = document.querySelector(".mobile-niches-btn");
      if (mobileNichesBtn) {
        mobileNichesBtn.addEventListener("click", function () {
          var mobilePanel = document.getElementById("mobile-nav");
          var mobileToggle = document.querySelector(".nav-toggle");
          if (mobilePanel) mobilePanel.classList.remove("open");
          if (mobileToggle) {
            mobileToggle.setAttribute("aria-expanded", "false");
            mobileToggle.setAttribute("aria-label", "Open menu");
          }
          document.body.style.overflow = "";
          setTimeout(openPopup, 100);
        });
      }
      closeBtn.addEventListener("click", closePopup);
      overlay.addEventListener("click", function (e) { if (e.target === overlay) closePopup(); });
      document.addEventListener("keydown", function (e) { if (e.key === "Escape" && overlay.classList.contains("open")) closePopup(); });
    })();
