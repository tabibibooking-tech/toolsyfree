/* Shared site script: footer year, home search, share buttons. */
(function () {
  'use strict';

  // Footer year
  var year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();

  // Home page search: filter tool cards, Enter opens the first match
  var search = document.getElementById('search');
  if (search) {
    var cards = Array.prototype.slice.call(document.querySelectorAll('[data-key]'));
    var empty = document.getElementById('noResults');

    function filter() {
      var q = (search.value || '').trim().toLowerCase();
      var shown = 0;
      cards.forEach(function (card) {
        var hay = (card.dataset.key || '') + ' ' + card.textContent;
        var hit = !q || hay.toLowerCase().indexOf(q) !== -1;
        card.classList.toggle('hidden', !hit);
        if (hit) shown++;
      });
      var groups = document.querySelectorAll('.tool-group');
      Array.prototype.forEach.call(groups, function (g) {
        if (g.hasAttribute('data-featured')) { g.classList.toggle('hidden', q.length > 0); return; }
        g.classList.toggle('hidden', !g.querySelector('[data-key]:not(.hidden)'));
      });
      if (empty) empty.classList.toggle('hidden', shown !== 0);
      return shown;
    }

    search.addEventListener('input', filter);
    search.addEventListener('keydown', function (e) {
      if (e.key !== 'Enter') return;
      var first = cards.filter(function (c) { return !c.classList.contains('hidden'); })[0];
      var link = first && first.querySelector('a[href]');
      if (link) { e.preventDefault(); window.location.href = link.href; }
    });
  }

  // Share buttons
  var shareBtn = document.getElementById('shareBtn');
  if (shareBtn) {
    shareBtn.addEventListener('click', async function () {
      var data = {
        title: document.title,
        text: 'جرّب ToolsyFree — أدوات مجانية لضغط الصور ودمج PDF والحسابات وإنشاء QR Code.',
        url: location.href
      };
      if (navigator.share) {
        try { await navigator.share(data); return; } catch (e) { /* user cancelled */ }
      }
      try {
        await navigator.clipboard.writeText(data.url);
        alert('تم نسخ رابط الموقع للمشاركة.');
      } catch (e) {
        window.prompt('انسخ رابط الموقع:', data.url);
      }
    });
  }
})();
