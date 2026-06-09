/* 逆説NIGHT LP — interactions */
(function () {
  'use strict';

  /* ---------- Scroll reveal ---------- */
  var reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add('in');
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('in'); });
  }

  /* ---------- Floating CTA ---------- */
  var floatCta = document.getElementById('float-cta');
  var contact = document.getElementById('contact');
  var heroCta = document.querySelector('.hero__cta-row');

  function updateFloat() {
    if (!floatCta) return;
    var scrolled = window.scrollY || window.pageYOffset;
    var heroBottom = heroCta ? heroCta.getBoundingClientRect().bottom + scrolled : 400;
    var contactTop = contact ? contact.getBoundingClientRect().top : 9999;
    // show after hero CTA passes, hide when contact form is on screen
    var show = scrolled > heroBottom && contactTop > window.innerHeight * 0.6;
    if (floatCta.dataset.enabled === '0') show = false;
    floatCta.classList.toggle('is-visible', show);
  }
  window.addEventListener('scroll', updateFloat, { passive: true });
  window.addEventListener('resize', updateFloat);
  updateFloat();

  /* ---------- 3-choice CTA (資料請求 / 質問 / 打ち合わせ) ---------- */
  var formCard = document.getElementById('form-card');
  function scrollToForm() {
    if (!formCard) return;
    var y = formCard.getBoundingClientRect().top + (window.scrollY || window.pageYOffset) - 70;
    window.scrollTo({ top: y, behavior: 'smooth' });
  }
  document.querySelectorAll('.cta-choice[data-want]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var want = btn.getAttribute('data-want');
      var cb = document.querySelector('input[name="want"][value="' + want + '"]');
      if (cb) cb.checked = true;
      scrollToForm();
      setTimeout(function () {
        var nameEl = document.getElementById('f-name');
        if (nameEl) nameEl.focus({ preventScroll: true });
      }, 550);
    });
  });
  // 打ち合わせ: scheduling tool placeholder
  var meeting = document.getElementById('cta-meeting');
  if (meeting) {
    meeting.addEventListener('click', function (e) {
      e.preventDefault();
      var cb = document.querySelector('input[name="want"][value="オンライン打合せ"]');
      if (cb) cb.checked = true;
      scrollToForm();
      // 実装時はここで日程調整ツール(30分)を開く: window.open('https://...', '_blank');
    });
  }

  /* ---------- Contact form ---------- */
  var form = document.getElementById('contact-form');
  var fields = document.getElementById('form-fields');
  var success = document.getElementById('form-success');

  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      // simple required validation
      var ok = true;
      ['f-name', 'f-company', 'f-email'].forEach(function (id) {
        var el = document.getElementById(id);
        if (!el) return;
        if (!el.value.trim() || (el.type === 'email' && !/.+@.+\..+/.test(el.value))) {
          ok = false;
          el.style.borderColor = '#D9534F';
          el.style.boxShadow = '0 0 0 4px rgba(217,83,79,0.12)';
        } else {
          el.style.borderColor = '';
          el.style.boxShadow = '';
        }
      });
      if (!ok) {
        var firstBad = form.querySelector('input[style*="217"]');
        if (firstBad) firstBad.focus();
        return;
      }
      // build a real email (mailto) from the form so it actually reaches the organizer
      var val = function (id) { var el = document.getElementById(id); return el ? el.value.trim() : ''; };
      var wants = Array.prototype.slice
        .call(document.querySelectorAll('input[name="want"]:checked'))
        .map(function (c) { return c.value; });
      var subject = '【逆説NIGHT 参加企業】お問い合わせ — ' + val('f-company') + ' ' + val('f-name');
      var body = [
        'お名前: ' + val('f-name'),
        '会社名: ' + val('f-company'),
        'メール: ' + val('f-email'),
        '電話番号: ' + (val('f-tel') || '(未記入)'),
        'ご希望の対応: ' + (wants.length ? wants.join(' / ') : '(未選択)'),
        '',
        'お問い合わせ内容:',
        (val('f-message') || '(未記入)')
      ].join('\n');
      var mailto = 'mailto:ryoya.kudaka@teambanca.com'
        + '?subject=' + encodeURIComponent(subject)
        + '&body=' + encodeURIComponent(body);
      window.location.href = mailto;

      // show confirmation state
      if (fields) fields.classList.add('hidden');
      if (success) {
        success.classList.remove('hidden');
        var card = document.getElementById('form-card');
        if (card) {
          var y = card.getBoundingClientRect().top + (window.scrollY || window.pageYOffset) - 90;
          window.scrollTo({ top: y, behavior: 'smooth' });
        }
      }
    });
  }
})();
