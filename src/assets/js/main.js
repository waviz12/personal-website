/*
 * Progressive enhancement for every language page (plain script, loaded with defer).
 * The pages are complete without it: it only adds the mobile menu, remembers the
 * chosen language and runs a subtle reveal animation.
 */
(function () {
  'use strict';

  var LANGUAGES = ['kk', 'ru', 'en'];
  var root = document.documentElement;
  root.classList.add('js');

  /* ---- Mobile menu (below 760px; CSS decides when the button is visible) ---- */
  var header = document.querySelector('.site-header');
  var toggle = document.querySelector('.menu-toggle');
  var nav = toggle ? document.getElementById(toggle.getAttribute('aria-controls')) : null;

  if (header && toggle && nav) {
    var label = toggle.querySelector('.menu-toggle-label');

    var setOpen = function (open) {
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      header.classList.toggle('menu-open', open);
      if (label) {
        label.textContent = open ? toggle.dataset.labelClose : toggle.dataset.labelOpen;
      }
    };

    var isOpen = function () {
      return toggle.getAttribute('aria-expanded') === 'true';
    };

    toggle.addEventListener('click', function () {
      setOpen(!isOpen());
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && isOpen()) {
        setOpen(false);
        toggle.focus();
      }
    });

    // Reset the menu when the screen becomes wide enough for the full navigation.
    if (window.matchMedia) {
      var wide = window.matchMedia('(min-width: 760px)');
      var onWidthChange = function (event) {
        if (event.matches) setOpen(false);
      };
      if (wide.addEventListener) wide.addEventListener('change', onWidthChange);
      else if (wide.addListener) wide.addListener(onWidthChange);
    }
  }

  /* ---- Remember the language the visitor picked (used by the root page) ---- */
  var languageLinks = document.querySelectorAll('.lang-switch a[hreflang]');
  Array.prototype.forEach.call(languageLinks, function (link) {
    link.addEventListener('click', function () {
      var lang = link.getAttribute('hreflang');
      if (LANGUAGES.indexOf(lang) === -1) return;
      try {
        window.localStorage.setItem('lang', lang);
      } catch (error) {
        // Storage can be disabled (private mode, strict settings); the link still works.
      }
    });
  });

  /* ---- Reveal animation ---- */
  // Only items that start below the visible area are hidden, so nothing the visitor
  // already sees ever blinks. Skipped entirely when reduced motion is requested.
  var items = document.querySelectorAll('.reveal');
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (items.length > 0 && !reduceMotion && 'IntersectionObserver' in window) {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.remove('is-pending');
          observer.unobserve(entry.target);
        }
      });
    });

    Array.prototype.forEach.call(items, function (item) {
      if (item.getBoundingClientRect().top > window.innerHeight) {
        item.classList.add('is-pending');
        observer.observe(item);
      }
    });
  }
})();
