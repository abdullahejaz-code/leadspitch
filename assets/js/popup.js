(function () {
  'use strict';

  var DONE_KEY = 'lp_popup_done';
  var SIZE_KEY = 'lp_size';
  var SOURCE_KEY = 'lp_source';
  var WHO = ['Agency owner', 'Freelancer', 'Business owner', 'Other'];
  var SIZES = ['5K', '25K', '50K', '50K+'];

  function readStorage(key) {
    try {
      return window.localStorage.getItem(key);
    } catch (e) {
      return null;
    }
  }

  function writeStorage(key, value) {
    try {
      window.localStorage.setItem(key, value);
    } catch (e) {}
  }

  if (readStorage(DONE_KEY) || !window.PACKS) return;

  function readSource() {
    var saved = null;
    try {
      saved = JSON.parse(readStorage(SOURCE_KEY) || 'null');
    } catch (e) {
      saved = null;
    }
    if (saved && typeof saved === 'object') return saved;

    var params = new URLSearchParams(window.location.search);
    var referrer = '';
    try {
      if (document.referrer) {
        var host = new URL(document.referrer).hostname;
        if (host && host !== window.location.hostname) referrer = host;
      }
    } catch (e) {}

    var data = {
      source: (params.get('utm_source') || '').trim(),
      medium: (params.get('utm_medium') || '').trim(),
      campaign: (params.get('utm_campaign') || '').trim(),
      referrer: referrer
    };
    if (data.source || data.medium || data.campaign || data.referrer) {
      writeStorage(SOURCE_KEY, JSON.stringify(data));
    }
    return data;
  }

  var source = readSource();
  var who = '';
  var industries = [];
  var bundle = false;
  var size = '';
  var step = 1;
  var overlay = null;
  var modal = null;
  var stepLabel = null;
  var purpose = null;
  var title = null;
  var sub = null;
  var options = null;
  var bundleRow = null;
  var bundleInput = null;
  var backBtn = null;
  var nextBtn = null;
  var lastFocus = null;

  function send(stepName, answer) {
    var payload = {
      step: stepName,
      answer: String(answer || ''),
      who: who,
      industries: industries.join(','),
      bundle: bundle ? 'yes' : 'no',
      size: size,
      device: window.innerWidth < 768 ? 'mobile' : 'desktop',
      page: window.location.pathname,
      source: source.source || 'direct',
      medium: source.medium || '',
      campaign: source.campaign || '',
      referrer: source.referrer || ''
    };
    try {
      fetch('/api/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        keepalive: true
      })['catch'](function () {});
    } catch (e) {}
  }

  function close() {
    writeStorage(DONE_KEY, '1');
    if (overlay) overlay.hidden = true;
    document.removeEventListener('keydown', onKeydown);
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  function onKeydown(event) {
    if (event.key === 'Escape') close();
  }

  function makeOption(value, label) {
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'lp-option';
    btn.setAttribute('data-value', value);
    btn.setAttribute('aria-pressed', 'false');
    btn.textContent = label;
    return btn;
  }

  function render(moveFocus) {
    stepLabel.textContent = 'Step ' + step + ' of ' + 3;
    title.textContent = step === 1 ? 'Tell us who you are' : step === 2 ? 'Which industries do you need?' : 'How many records do you need?';
    sub.textContent = step === 2 ? 'Select one or more industries, then continue.' : '';
    sub.hidden = step !== 2;
    options.className = 'lp-options' + (step === 2 ? ' lp-options--grid' : '');
    options.innerHTML = '';

    if (step === 1) {
      WHO.forEach(function (label) {
        var btn = makeOption(label, label);
        btn.setAttribute('aria-pressed', who === label ? 'true' : 'false');
        options.appendChild(btn);
      });
    }

    if (step === 2) {
      Object.keys(window.PACKS).forEach(function (slug) {
        var pack = window.PACKS[slug];
        var btn = makeOption(slug, pack && pack.name ? pack.name : slug);
        btn.setAttribute('aria-pressed', industries.indexOf(slug) > -1 ? 'true' : 'false');
        options.appendChild(btn);
      });
    }

    if (step === 3) {
      SIZES.forEach(function (label) {
        var btn = makeOption(label, label);
        btn.setAttribute('aria-pressed', size === label ? 'true' : 'false');
        options.appendChild(btn);
      });
    }

    bundleRow.hidden = step !== 2;
    backBtn.hidden = step === 1;
    nextBtn.textContent = step === 3 ? 'Finish' : 'Next';
    nextBtn.disabled =
      (step === 1 && !who) ||
      (step === 2 && industries.length === 0) ||
      (step === 3 && !size);

    if (moveFocus) {
      var first = options.querySelector('button');
      (first || nextBtn).focus();
    }
  }

  function finish() {
    writeStorage(DONE_KEY, '1');
    if (size) writeStorage(SIZE_KEY, size);
    if (overlay) overlay.hidden = true;
    document.removeEventListener('keydown', onKeydown);

    var target;
    if (bundle || industries.length > 1) {
      target = '/bundles.html?industries=' + industries.join(',') + '#products';
    } else {
      target = '/industries/' + industries[0] + '.html#pricing';
    }
    window.location.href = target;
  }

  function onNext() {
    if (step === 1) {
      if (!who) return;
      send('who', who);
      step = 2;
      render(true);
      return;
    }
    if (step === 2) {
      if (!industries.length) return;
      send('industries', industries.join(','));
      step = 3;
      render(true);
      return;
    }
    if (!size) return;
    send('size', size);
    finish();
  }

  function build(uid) {
    overlay = document.createElement('div');
    overlay.className = 'lp-overlay';

    modal = document.createElement('div');
    modal.className = 'lp-modal';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-labelledby', uid + '-title');
    modal.setAttribute('tabindex', '-1');

    var closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'lp-close';
    closeBtn.setAttribute('aria-label', 'Close');
    closeBtn.innerHTML = '&times;';
    closeBtn.addEventListener('click', close);

    stepLabel = document.createElement('p');
    stepLabel.className = 'lp-step';

    purpose = document.createElement('p');
    purpose.className = 'lp-purpose';
    purpose.textContent = 'Three quick answers and we point you to the right pack.';

    title = document.createElement('h2');
    title.className = 'lp-title no-heading-fall';
    title.id = uid + '-title';

    sub = document.createElement('p');
    sub.className = 'lp-sub';

    options = document.createElement('div');
    options.className = 'lp-options';
    options.addEventListener('click', function (event) {
      var btn = event.target.closest('button[data-value]');
      if (!btn) return;
      var value = btn.getAttribute('data-value');
      if (step === 2) {
        var at = industries.indexOf(value);
        if (at > -1) industries.splice(at, 1);
        else industries.push(value);
        btn.setAttribute('aria-pressed', at > -1 ? 'false' : 'true');
        nextBtn.disabled = industries.length === 0;
        return;
      }
      if (step === 1) who = value;
      else size = value;
      Array.prototype.forEach.call(options.querySelectorAll('button'), function (other) {
        other.setAttribute('aria-pressed', other === btn ? 'true' : 'false');
      });
      nextBtn.disabled = false;
      if (step === 1) {
        window.setTimeout(function () {
          if (step === 1 && who) onNext();
        }, 220);
      }
    });

    bundleRow = document.createElement('label');
    bundleRow.className = 'lp-bundle';
    bundleInput = document.createElement('input');
    bundleInput.type = 'checkbox';
    bundleInput.addEventListener('change', function () {
      bundle = bundleInput.checked;
    });
    var bundleText = document.createElement('span');
    bundleText.textContent = 'I want bundles';
    bundleRow.appendChild(bundleInput);
    bundleRow.appendChild(bundleText);

    var actions = document.createElement('div');
    actions.className = 'lp-actions';

    backBtn = document.createElement('button');
    backBtn.type = 'button';
    backBtn.className = 'lp-btn lp-btn--secondary';
    backBtn.textContent = 'Back';
    backBtn.addEventListener('click', function () {
      if (step > 1) {
        step -= 1;
        render(true);
      }
    });

    nextBtn = document.createElement('button');
    nextBtn.type = 'button';
    nextBtn.className = 'lp-btn lp-btn--primary';
    nextBtn.textContent = 'Next';
    nextBtn.addEventListener('click', onNext);

    actions.appendChild(backBtn);
    actions.appendChild(nextBtn);

    var notice = document.createElement('p');
    notice.className = 'lp-notice';
    notice.appendChild(document.createTextNode('We save your answers to personalize your results. See our '));
    var privacy = document.createElement('a');
    privacy.href = '/privacy.html';
    privacy.textContent = 'Privacy Policy';
    notice.appendChild(privacy);
    notice.appendChild(document.createTextNode('.'));

    modal.appendChild(closeBtn);
    modal.appendChild(stepLabel);
    modal.appendChild(purpose);
    modal.appendChild(title);
    modal.appendChild(sub);
    modal.appendChild(options);
    modal.appendChild(bundleRow);
    modal.appendChild(actions);
    modal.appendChild(notice);
    overlay.appendChild(modal);

    overlay.addEventListener('click', function (event) {
      if (event.target === overlay) close();
    });

    render(false);
    document.body.appendChild(overlay);
  }

  function open() {
    lastFocus = document.activeElement;
    overlay.hidden = false;
    modal.focus();
    document.addEventListener('keydown', onKeydown);
  }

  build('lp-popup');
  overlay.hidden = true;
  window.setTimeout(open, 3000);
})();
