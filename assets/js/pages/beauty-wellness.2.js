/* industries/beauty-wellness.html — inline script extracted by tools/migrate-page.js */
    (function() {
      var overlay = document.getElementById('checkout-modal-overlay');
      var modalBody = document.getElementById('checkout-modal-body');
      var modalTitle = document.getElementById('checkout-modal-title');
      var closeBtn = document.getElementById('checkout-modal-close');

      var plans = {
        'starter': { id: 'plan_aVYQNgC3dJ93q', name: 'Starter' },
        'growth': { id: 'plan_se4RZZzN1UXj4', name: 'Growth' },
        'professional': { id: 'plan_KYMajq3eWN0uy', name: 'Professional' },
        'business': { id: 'plan_yqDk0javq6MyQ', name: 'Business' },
        'starter-duo-5kniche': { id: 'plan_pa1W11zZOlnur', name: 'Starter Duo Pack ' + '5K/niche' },
        'starter-duo-25kniche': { id: 'plan_xayb8cL86uwWd', name: 'Starter Duo Pack ' + '25K/niche' },
        'starter-duo-50kniche': { id: 'plan_GOujg0WhjvMu3', name: 'Starter Duo Pack ' + '50K/niche' },
        'healthcare-wellness-5kniche': { id: 'plan_jXy1ZlO5l6TcK', name: 'Healthcare & Wellness Pack ' + '5K/niche' },
        'healthcare-wellness-25kniche': { id: 'plan_6lmHM90X3Umy4', name: 'Healthcare & Wellness Pack ' + '25K/niche' },
        'healthcare-wellness-50kniche': { id: 'plan_FhskaTVegQ4rO', name: 'Healthcare & Wellness Pack ' + '50K/niche' },
        'local-business-5kniche': { id: 'plan_h4Fmt2aBvClcu', name: 'Local Business Pack ' + '5K/niche' },
        'local-business-25kniche': { id: 'plan_1sGv0yL2wDjxH', name: 'Local Business Pack ' + '25K/niche' },
        'local-business-50kniche': { id: 'plan_CcZS2C0ZnayaD', name: 'Local Business Pack ' + '50K/niche' },
        'ultimate-local-5kniche': { id: 'plan_4WA6zwoGOKYXx', name: 'Ultimate Local Domination ' + '5K/niche' },
        'ultimate-local-25kniche': { id: 'plan_v9DKFQz6VqKPa', name: 'Ultimate Local Domination ' + '25K/niche' },
        'ultimate-local-50kniche': { id: 'plan_xT3Fjhem1lnrK', name: 'Ultimate Local Domination ' + '50K/niche' },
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
