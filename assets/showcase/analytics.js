// Shared GA4 for the public showcase and selected public games.
(() => {
  'use strict';
  const productionHosts = new Set(['www.ponghood.com', 'ponghood.com']);
  if (location.protocol !== 'https:' || !productionHosts.has(location.hostname) ||
      window.ponghoodAnalytics || typeof window.gtag === 'function' ||
      document.querySelector('script[src*="googletagmanager.com/gtag/"],script[src*="googletagmanager.com/gtm.js"]')) return;

  const measurementId = 'G-M66NDQY0DF';
  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { window.dataLayer.push(arguments); };
  window.gtag('js', new Date());
  window.gtag('config', measurementId, {
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
  });

  const tag = document.createElement('script');
  tag.async = true;
  tag.src = 'https://www.googletagmanager.com/gtag/js?id=' + measurementId;
  document.head.append(tag);

  function emit(name, fields) {
    window.gtag('event', name, {
      send_to: measurementId,
      source_path: location.pathname.replace(/\/index\.html$/, '/'),
      ...fields,
    });
  }

  let chapterOneStarted = false;
  window.ponghoodAnalytics = {
    chapterOneStarted() {
      if (chapterOneStarted) return;
      chapterOneStarted = true;
      emit('game_chapter_start', {project_id: 'emperor_legends', chapter_number: 1});
    },
  };

  document.addEventListener('click', event => {
    if (event.defaultPrevented || event.button !== 0) return;
    const link = event.target.closest?.('a[href]');
    if (!link || link.hasAttribute('download')) return;
    const url = new URL(link.href);
    if (url.protocol !== 'https:' || !productionHosts.has(url.hostname)) return;
    if (url.pathname === '/projects/sportsperformance.html' && url.hash === '#match-report') {
      emit('football_report_click', {project_id: 'sportsperformance'});
    } else if (url.pathname.replace(/\/index\.html$/, '/') === '/emperor-legends/0.27.0/' &&
               !url.searchParams.has('preview') &&
               !/^\/emperor-legends\/0\.27\.0(?:\/|$)/.test(location.pathname)) {
      emit('game_trial_click', {project_id: 'emperor_legends'});
    }
  });
})();
