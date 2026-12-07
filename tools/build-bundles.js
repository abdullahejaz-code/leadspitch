/* Generates bundle cards (bundles.html) and the per-industry bundle sections
 * from the single catalog in assets/js/pricing-data.js.
 * Also enforces the individual (7 field) "What's included" lists on every
 * industry page. Safe to re-run: output is deterministic.
 *
 * Usage: node tools/build-bundles.js
 */
const fs = require("fs");
const path = require("path");

const ROOT = path.join(__dirname, "..");
const NL = "\r\n";

function loadConfig() {
  const src = fs.readFileSync(path.join(ROOT, "assets/js/pricing-data.js"), "utf8");
  const win = {};
  new Function("window", src)(win);
  if (!win.LP_PRICING) throw new Error("LP_PRICING not defined");
  return win.LP_PRICING;
}

function esc(s) {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function num(n) {
  return Number(n).toLocaleString("en-US");
}

function tierList(bundle) {
  return Object.keys(bundle.tiers).map((k) => Object.assign({ key: k }, bundle.tiers[k]));
}

function bundleCard(b, ind) {
  const p = " ".repeat(ind);
  const tiers = tierList(b);
  const out = [];
  out.push(`${p}<article class="bundle-card">`);
  out.push(`${p}  <div class="bundle-card-top">`);
  out.push(`${p}    <h3 class="bundle-name">${esc(b.name)}</h3>`);
  out.push(`${p}    <p class="bundle-meta">One-time payment · ${b.industries.length} industries · 11 data fields per record</p>`);
  out.push(`${p}  </div>`);
  out.push(`${p}  <div class="bundle-tags">`);
  b.industries.forEach((i) => out.push(`${p}    <span class="bundle-tag">${esc(i.name)}</span>`));
  out.push(`${p}  </div>`);
  out.push(`${p}  <div class="bundle-body">`);
  out.push(`${p}    <div class="bundle-tiers bundle-tiers--${tiers.length}">`);
  tiers.forEach((t) => {
    out.push(`${p}      <div class="bundle-tier${t.featured ? " bundle-tier--featured" : ""}">`);
    out.push(`${p}        <span class="bundle-tier-label">${esc(t.name)} · ${t.perIndustry} per industry</span>`);
    if (t.featured) out.push(`${p}        <span class="bundle-tier-badge">Most Popular</span>`);
    out.push(`${p}        <div class="bundle-tier-price"><span class="bundle-new-price">${t.price}</span></div>`);
    out.push(`${p}        <span class="bundle-tier-note">one-time</span>`);
    out.push(`${p}        <span class="bundle-tier-total">${num(t.totalCount)} business records total</span>`);
    out.push(`${p}        <button class="btn btn-outline btn-sm bundle-tier-cta" data-plan="${b.id}-${t.key}" type="button">Get ${esc(t.name)}</button>`);
    out.push(`${p}      </div>`);
  });
  out.push(`${p}    </div>`);
  out.push(`${p}    <details class="bundle-fields">`);
  out.push(`${p}      <summary>11 data fields included</summary>`);
  out.push(`${p}      <ul>`);
  CFG.fields.bundle.forEach((f) => out.push(`${p}        <li>${esc(f)}</li>`));
  out.push(`${p}      </ul>`);
  out.push(`${p}    </details>`);
  out.push(`${p}    <p class="bundle-industries">Includes: ${b.industries.map((i) => esc(i.name)).join(" + ")}</p>`);
  out.push(`${p}  </div>`);
  out.push(`${p}</article>`);
  return out.join(NL);
}

function industryBundleCard(b, ind) {
  const p = " ".repeat(ind);
  const tiers = tierList(b);
  const out = [];
  out.push(`${p}<div class="industry-bundle-card">`);
  out.push(`${p}  <div class="industry-bundle-head">`);
  out.push(`${p}    <h3 class="industry-bundle-name">${esc(b.name)}</h3>`);
  out.push(`${p}    <span class="industry-bundle-save">One-time payment</span>`);
  out.push(`${p}  </div>`);
  out.push(`${p}  <p class="industry-bundle-niches">Includes: ${b.industries.map((i) => esc(i.name)).join(" + ")}</p>`);
  out.push(`${p}  <div class="industry-bundle-tiers industry-bundle-tiers--${tiers.length}">`);
  tiers.forEach((t) => {
    out.push(`${p}    <div class="industry-bundle-tier">`);
    out.push(`${p}      <span class="industry-bundle-tier-label">${esc(t.name)} · ${t.perIndustry} per industry</span>`);
    if (t.featured) out.push(`${p}      <span class="bundle-tier-badge">Most Popular</span>`);
    out.push(`${p}      <span class="industry-bundle-tier-price">${t.price}</span>`);
    out.push(`${p}      <span class="industry-bundle-tier-note">${num(t.totalCount)} total</span>`);
    out.push(`${p}      <button class="btn btn-outline industry-bundle-cta" data-plan="${b.id}-${t.key}" type="button">Get ${esc(t.name)}</button>`);
    out.push(`${p}    </div>`);
  });
  out.push(`${p}  </div>`);
  out.push(`${p}  <a class="industry-bundle-link" href="/bundles">See all bundles &rarr;</a>`);
  out.push(`${p}</div>`);
  return out.join(NL);
}

function industrySection(bundles, ind) {
  const p = " ".repeat(ind);
  const out = [];
  out.push(`${p}<section id="bundles">`);
  out.push(`${p}  <div class="wrap">`);
  out.push(`${p}    <div class="section-head">`);
  out.push(`${p}      <h2>Bundles that include this industry</h2>`);
  out.push(`${p}      <p class="section-sub">Buy this industry with related datasets in a one-time bundle.</p>`);
  out.push(`${p}    </div>`);
  out.push(`${p}    <div class="industry-bundles-grid reveal">`);
  bundles.forEach((b) => out.push(industryBundleCard(b, ind + 6)));
  out.push(`${p}    </div>`);
  out.push(`${p}  </div>`);
  out.push(`${p}</section>`);
  return out.join(NL);
}

const CFG = loadConfig();
const BUNDLES = Object.keys(CFG.bundles).map((k) => Object.assign({ id: k }, CFG.bundles[k]));

const BUNDLES_CSS = `
    /* Bundle catalog extras */
    .bundle-meta { font-size: 0.78rem; color: var(--muted); margin-top: 0.4rem; }
    .bundle-tier-cta { width: 100%; }
    .bundle-tier-note { font-size: 0.7rem; color: var(--faint); }
    .bundle-tier-total { font-size: 0.68rem; color: var(--muted); line-height: 1.35; }
    .bundle-tier-badge { font-size: 0.6rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.06em; color: #16a34a; }
    [data-theme="dark"] .bundle-tier-badge { color: #39FF14; }
    .bundle-tiers--1 { grid-template-columns: 1fr; }
    @media (min-width: 421px) { .bundle-tiers--2 { grid-template-columns: repeat(2, 1fr); } }
    .bundle-fields { border-top: 1px solid var(--border-soft); padding-top: 0.75rem; }
    .bundle-fields summary { list-style: none; cursor: pointer; display: flex; justify-content: space-between; align-items: center; font-size: 0.78rem; font-weight: 600; color: var(--muted); }
    .bundle-fields summary::-webkit-details-marker { display: none; }
    .bundle-fields summary::after { content: "+"; font-size: 1rem; color: var(--faint); }
    .bundle-fields[open] summary::after { content: "\\2212"; }
    .bundle-fields ul { list-style: none; margin: 0.6rem 0 0; padding: 0; display: grid; grid-template-columns: 1fr 1fr; gap: 0.35rem 0.9rem; }
    .bundle-fields li { font-size: 0.75rem; color: var(--muted); padding-left: 1rem; position: relative; }
    .bundle-fields li::before { content: "\\2713"; position: absolute; left: 0; color: var(--success); font-size: 0.65rem; }
    @media (max-width: 420px) { .bundle-fields ul { grid-template-columns: 1fr; } }
`;

const INDUSTRY_CSS = `
    .industry-bundle-cta { width: 100%; }
    .industry-bundle-tiers--1 { grid-template-columns: 1fr; }
    .industry-bundle-tiers--2 { grid-template-columns: repeat(2, 1fr); }
    .industry-bundle-tier-note { font-size: 0.65rem; color: var(--faint); }
    @media (max-width: 420px) {
      .industry-bundle-tiers, .industry-bundle-tiers--2 { grid-template-columns: 1fr; }
    }
`;

/* Embedded Whop checkout modal for the bundles page (industry pages carry their own copy). */
const CHECKOUT_MODAL = `  <!-- Checkout Modal -->
  <div class="checkout-modal-overlay" id="checkout-modal-overlay">
    <div class="checkout-modal">
      <div class="checkout-modal-header">
        <h3 class="no-heading-fall" id="checkout-modal-title">Complete your purchase</h3>
        <button class="checkout-modal-close" id="checkout-modal-close" aria-label="Close checkout">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
          </svg>
        </button>
      </div>
      <div class="checkout-modal-body" id="checkout-modal-body"></div>
    </div>
  </div>

  <script>
    (function() {
      var overlay = document.getElementById('checkout-modal-overlay');
      var modalBody = document.getElementById('checkout-modal-body');
      var modalTitle = document.getElementById('checkout-modal-title');
      var closeBtn = document.getElementById('checkout-modal-close');
      var lastFocus = null;

      function openCheckout(planKey) {
        if (!window.LP_Pricing || !window.LP_Pricing.checkout) return;
        var plan = window.LP_Pricing.checkout(planKey);
        if (!plan) return;

        lastFocus = document.activeElement;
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
        if (lastFocus && lastFocus.focus) lastFocus.focus();
      }

      closeBtn.addEventListener('click', closeCheckout);
      overlay.addEventListener('click', function(e) {
        if (e.target === overlay) closeCheckout();
      });
      document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape' && overlay.classList.contains('active')) closeCheckout();
      });

      document.querySelectorAll('.bundle-tier-cta[data-plan]').forEach(function(btn) {
        btn.addEventListener('click', function(e) {
          e.preventDefault();
          openCheckout(btn.getAttribute('data-plan'));
        });
      });
    })();
  </script>

`;

/* ---- 1. bundles.html ---- */
const bundlesPath = path.join(ROOT, "bundles.html");
let html = fs.readFileSync(bundlesPath, "utf8");
const cards = BUNDLES.map((b) => bundleCard(b, 10)).join(NL + NL);
if (!html.includes("<!-- catalog:start -->")) throw new Error("bundles.html markers not found");
let replaced = html.replace(
  /<!-- catalog:start -->[\s\S]*?<!-- catalog:end -->/,
  "<!-- catalog:start -->" + NL + cards + NL + "          <!-- catalog:end -->"
);
replaced = replaced.replace(/\s*<style id="bundle-catalog-css">[\s\S]*?<\/style>/, "");
replaced = replaced.replace("</head>", `  <style id="bundle-catalog-css">${BUNDLES_CSS}  </style>${NL}</head>`);
const MODAL_ANCHOR = '  <script src="/assets/js/footer-reveal.js" defer></script>';
replaced = replaced.replace('<h3 id="checkout-modal-title">', '<h3 class="no-heading-fall" id="checkout-modal-title">');
if (!replaced.includes('id="checkout-modal-overlay"')) {
  if (!replaced.includes(MODAL_ANCHOR)) throw new Error("bundles.html footer script anchor not found");
  replaced = replaced.replace(MODAL_ANCHOR, CHECKOUT_MODAL + MODAL_ANCHOR);
}
fs.writeFileSync(bundlesPath, replaced);

/* ---- 2. industry pages ---- */
const files = fs.readdirSync(path.join(ROOT, "industries")).filter((f) => /\.html$/.test(f));
let touched = 0;
files.forEach((file) => {
  const full = path.join(ROOT, "industries", file);
  const slug = file.replace(/\.html$/, "");
  let page = fs.readFileSync(full, "utf8");
  const original = page;

  /* individual data fields: exactly the seven advertised fields */
  const list = CFG.fields.individual.map((f) => `                <li>${esc(f)}</li>`).join(NL);
  page = page.replace(
    /<ul class="product-includes-list">[\s\S]*?<\/ul>/g,
    `<ul class="product-includes-list">${NL}${list}${NL}              </ul>`
  );

  /* embedded checkout: the modal script is shared, titles come from LP_Pricing.checkout() */
  page = page.replace("modalTitle.textContent = plan.name + ' Plan';", "modalTitle.textContent = plan.name;");
  page = page.replace('<h3 id="checkout-modal-title">', '<h3 class="no-heading-fall" id="checkout-modal-title">');

  /* bundle section: only packs that actually include this industry */
  const related = BUNDLES.filter((b) => b.industries.some((i) => i.slug === slug));
  if (!related.length) {
    page = page.replace(/\n\s*<hr class="section-divider">\s*(?:<!-- Bundles -->\s*)?<section id="bundles">[\s\S]*?<\/section>/, "");
  } else {
    page = page.replace(/[ \t]*<section id="bundles">[\s\S]*?<\/section>/, industrySection(related, 4));
  }

  if (page.includes('product-includes-list')) {
    page = page.replace(/\s*<style id="industry-bundle-css">[\s\S]*?<\/style>/, "");
    page = page.replace("</head>", `  <style id="industry-bundle-css">${INDUSTRY_CSS}  </style>${NL}</head>`);
  }

  if (page !== original) {
    fs.writeFileSync(full, page);
    touched++;
  }
});

/* ---- 3. checks ---- */
function assert(ok, msg) {
  if (!ok) throw new Error("CHECK FAILED: " + msg);
}

const optionCount = BUNDLES.reduce((n, b) => n + Object.keys(b.tiers).length, 0);
assert(BUNDLES.length === 4, "expected 4 bundles, got " + BUNDLES.length);
assert(optionCount === 7, "expected 7 options, got " + optionCount);

const page = fs.readFileSync(bundlesPath, "utf8");
const cardChunks = page.split('<article class="bundle-card">').slice(1);
assert(cardChunks.length === 4, "bundles page must render 4 cards");
BUNDLES.forEach((b, i) => {
  const chunk = cardChunks[i];
  assert(chunk.includes(esc(b.name)), "card " + i + " missing name " + b.name);
  b.industries.forEach((ind) => assert(chunk.includes(esc(ind.name)), "card " + i + " missing industry " + ind.name));
  tierList(b).forEach((t) => {
    assert(chunk.includes(`data-plan="${b.id}-${t.key}"`), "card " + i + " missing checkout button " + b.id + "-" + t.key);
    assert(chunk.includes(t.price), "card " + i + " missing price " + t.price);
    assert(chunk.includes(`${t.perIndustry} per industry`), "card " + i + " missing per-industry quantity " + t.perIndustry);
    assert(chunk.includes(num(t.totalCount)), "card " + i + " missing total " + num(t.totalCount));
    assert(chunk.includes(t.planId) === false, "plan id should stay out of markup");
    assert(/^plan_/.test(t.planId), "card " + i + " tier " + t.key + " has no plan id");
    assert(/^https:\/\/whop\.com\/checkout\/ch_/.test(t.checkoutUrl), "card " + i + " tier " + t.key + " has no checkout url");
  });
});
assert(!/whop\.com\/checkout\/ch_/.test(page), "bundles page must use embedded checkout, not hosted links");
assert((page.match(/data-plan="/g) || []).length === 7, "expected 7 embedded checkout buttons");
assert(page.includes('id="checkout-modal-overlay"') && page.includes(".checkout.create("), "bundles page missing embedded checkout modal");

files.forEach((file) => {
  const slug = file.replace(/\.html$/, "");
  const src = fs.readFileSync(path.join(ROOT, "industries", file), "utf8");
  const lists = src.match(/<ul class="product-includes-list">[\s\S]*?<\/ul>/g) || [];
  lists.forEach((l) => {
    const items = (l.match(/<li>/g) || []).length;
    assert(items === 7, `${file}: individual field list has ${items} items`);
  });
  assert(!/Verified Emails|Emails<\/li>/.test(src), `${file}: email claim remains`);
  assert(!/5K\/niche/.test(src), `${file}: obsolete 5K/niche label remains`);

  const related = BUNDLES.filter((b) => b.industries.some((i) => i.slug === slug));
  const buttons = src.match(/class="btn btn-outline industry-bundle-cta" data-plan="[^"]+"/g) || [];
  assert(!/whop\.com\/checkout\/ch_/.test(src), `${file}: hosted checkout link remains`);
  if (!related.length) {
    assert(buttons.length === 0, `${file}: unexpected bundle buttons on a page with no bundles`);
    assert(!src.includes('id="bundles"'), `${file}: empty bundle section remains`);
  } else {
    const expected = [];
    related.forEach((b) => tierList(b).forEach((t) => expected.push(`${b.id}-${t.key}`)));
    assert(buttons.length === expected.length, `${file}: expected ${expected.length} bundle buttons, got ${buttons.length}`);
    expected.forEach((k) => assert(src.includes(`data-plan="${k}"`), `${file}: missing bundle button ${k}`));
  }
});

console.log(`Bundles: ${BUNDLES.length} products, ${optionCount} options`);
console.log(`Industry pages updated: ${touched}`);
