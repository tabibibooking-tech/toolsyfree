/* عداد Words والحروف */
(function () {
  'use strict';
  var text = document.getElementById('wordText');
  if (!text) return;
  var out = document.getElementById('wordResult');

  function count() {
    var raw = text.value;
    var t = raw.trim();
    var words = t ? t.split(/\s+/).length : 0;
    var chars = raw.replace(/\s/g, '').length;
    var charsAll = raw.length;
    var sentences = t ? (t.split(/[.!؟?…]+|\n+/).filter(function (s) { return s.trim().length; }).length) : 0;
    var paragraphs = t ? (t.split(/\n\s*\n/).filter(function (s) { return s.trim().length; }).length) : 0;
    var lines = t ? t.split(/\n/).length : 0;
    var minutes = words ? Math.max(1, Math.round(words / 200)) : 0;

    out.innerHTML =
      '<div class="kv"><span>Words</span><b>' + words.toLocaleString('en-US') + '</b></div>' +
      '<div class="kv"><span>Characters (no spaces)</span><b>' + chars.toLocaleString('en-US') + '</b></div>' +
      '<div class="kv"><span>Characters (with spaces)</span><b>' + charsAll.toLocaleString('en-US') + '</b></div>' +
      '<div class="kv"><span>Sentences</span><b>' + sentences.toLocaleString('en-US') + '</b></div>' +
      '<div class="kv"><span>Paragraphs</span><b>' + paragraphs.toLocaleString('en-US') + '</b></div>' +
      '<div class="kv"><span>Lines</span><b>' + lines.toLocaleString('en-US') + '</b></div>' +
      '<div class="kv"><span>Approximate reading time</span><b>' + (minutes ? minutes + ' min' : '—') + '</b></div>';
  }

  text.addEventListener('input', count);
  var clear = document.getElementById('clearBtn');
  if (clear) clear.addEventListener('click', function () { text.value = ''; count(); text.focus(); });
  count();
})();
