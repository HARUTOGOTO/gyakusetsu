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
})();
