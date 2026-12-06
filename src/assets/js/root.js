/*
 * Root page (/) only. Loaded in <head> without defer so a returning visitor is
 * redirected before the language chooser is painted.
 * - A valid stored language ("kk" | "ru" | "en") -> go straight to that home page.
 * - Otherwise the chooser stays; the clicked button is remembered for next time.
 * Without JavaScript the chooser simply works as three links.
 */
(function () {
  'use strict';

  var LANGUAGES = ['kk', 'ru', 'en'];
  var stored = null;

  try {
    stored = window.localStorage.getItem('lang');
  } catch (error) {
    stored = null; // storage disabled
  }

  if (stored && LANGUAGES.indexOf(stored) !== -1) {
    window.location.replace(stored + '/index.html');
    return;
  }

  document.addEventListener('click', function (event) {
    var link = event.target && event.target.closest ? event.target.closest('a[hreflang]') : null;
    if (!link) return;
    var lang = link.getAttribute('hreflang');
    if (LANGUAGES.indexOf(lang) === -1) return;
    try {
      window.localStorage.setItem('lang', lang);
    } catch (error) {
      // Storage disabled — the link still works.
    }
  });
})();
