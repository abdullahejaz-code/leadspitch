/* industries/clinics.html — inline script extracted by tools/migrate-page.js */
    (function() {
      var overlay = document.getElementById('checkout-modal-overlay');
      var modalBody = document.getElementById('checkout-modal-body');
      var modalTitle = document.getElementById('checkout-modal-title');
      var closeBtn = document.getElementById('checkout-modal-close');

      var plans = {
        'starter': { id: 'plan_OGbvHoPDk779P', name: 'Starter' },
        'growth': { id: 'plan_TgPzrmf6C4bNH', name: 'Growth' },
        'professional': { id: 'plan_XWmFEDmRGsywp', name: 'Professional' },
        'business': { id: 'plan_EXh4pDegU27oL', name: 'Business' },
        'healthcare-wellness-5kniche': { id: 'plan_jXy1ZlO5l6TcK', name: 'Healthcare & Wellness Pack ' + '5K/niche' },
        'healthcare-wellness-25kniche': { id: 'plan_6lmHM90X3Umy4', name: 'Healthcare & Wellness Pack ' + '25K/niche' },
        'healthcare-wellness-50kniche': { id: 'plan_FhskaTVegQ4rO', name: 'Healthcare & Wellness Pack ' + '50K/niche' },
        'premium-high-ticket-5kniche': { id: 'plan_ft4tybCPjJLmX', name: 'Premium High-Ticket Pack ' + '5K/niche' },
        'premium-high-ticket-25kniche': { id: 'plan_1eHcyozlhMQKT', name: 'Premium High-Ticket Pack ' + '25K/niche' },
        'premium-high-ticket-50kniche': { id: 'plan_cj1q71o9E3UCt', name: 'Premium High-Ticket Pack ' + '50K/niche' },
        'all-industry-5kniche': { id: 'plan_5zuWegWTFoKO8', name: 'All-Industry Domination ' + '5K/niche' },
        'all-industry-25kniche': { id: 'plan_RqlSlFod3fdse', name: 'All-Industry Domination ' + '25K/niche' },
        'all-industry-50kniche': { id: 'plan_X1oLU4JIVRuYE', name: 'All-Industry Domination ' + '50K/niche' }
      };

      function openCheckout(planKey) {
        var plan = plans[planKey];
        if (window.LP_Pricing && window.LP_Pricing.checkout) { var _lp = window.LP_Pricing.checkout(planKey, plan); if (_lp) plan = _lp; }
        if (!plan) return;

        modalTitle.textContent = plan.name;
        overlay.classList.add('active');
        document.body.style.overflow = 'hidden';

        if (window.LeadsPitchCheckoutHandle) {
          try { window.LeadsPitchCheckoutHandle.destroy(); } catch (e) {}
          window.LeadsPitchCheckoutHandle = null;
        }
        modalBody.innerHTML = '';

        var container = document.createElement('div');
        container.className = 'whop-checkout-container';
        container.id = 'whop-checkout-mount';
        modalBody.appendChild(container);

        try {
          window.LeadsPitchCheckoutHandle = window.WhopElements().checkout.create({
            plan: plan.id,
            appearance: { theme: { appearance: 'dark' } }
          });
          window.LeadsPitchCheckoutHandle.create('checkout').mount('#whop-checkout-mount');
        } catch (e) {
          modalBody.innerHTML = '<p style="padding:24px;text-align:center">Checkout could not load. <a href="https://whop.com/checkout/' + plan.id + '">Continue to Whop checkout</a></p>';
        }
      }

      function closeCheckout() {
        overlay.classList.remove('active');
        document.body.style.overflow = '';
        if (window.LeadsPitchCheckoutHandle) {
          try { window.LeadsPitchCheckoutHandle.destroy(); } catch (e) {}
          window.LeadsPitchCheckoutHandle = null;
        }
        modalBody.innerHTML = '';
      }

      closeBtn.addEventListener('click', closeCheckout);
      overlay.addEventListener('click', function(e) {
        if (e.target === overlay) closeCheckout();
      });
      document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape' && overlay.classList.contains('active')) closeCheckout();
      });

      document.querySelectorAll('.product-cta[data-plan]').forEach(function(btn) {
        btn.addEventListener('click', function(e) {
          e.preventDefault();
          var planKey = btn.getAttribute('data-plan');
          openCheckout(planKey);
        });
      });

      document.querySelectorAll('.industry-bundle-cta[data-plan]').forEach(function(btn) {
        btn.addEventListener('click', function(e) {
          e.preventDefault();
          var planKey = btn.getAttribute('data-plan');
          openCheckout(planKey);
        });
      });

      window.LeadsPitchCheckout = { open: openCheckout, close: closeCheckout };
    })();
