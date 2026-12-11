/* مولد QR Code — يدعم العربية (UTF-8) وينتج PNG و SVG */
(function () {
  'use strict';
  var text = document.getElementById('qrText');
  if (!text) return;

  var ecSel = document.getElementById('qrEc');
  var sizeSel = document.getElementById('qrSize');
  var holder = document.getElementById('qrCanvas');
  var out = document.getElementById('qrResult');
  var meta = document.getElementById('qrMeta');
  var dlPng = document.getElementById('dlPng');
  var dlSvg = document.getElementById('dlSvg');
  var MARGIN = 4;
  var last = { canvas: null, svg: null, pngUrl: null, svgUrl: null };
  var timer = null;

  function ready() {
    return typeof window.qrcode === 'function';
  }
  function resetLinks() {
    dlPng.classList.add('hidden');
    dlSvg.classList.add('hidden');
    dlPng.removeAttribute('href');
    dlSvg.removeAttribute('href');
    if (last.pngUrl) URL.revokeObjectURL(last.pngUrl);
    if (last.svgUrl) URL.revokeObjectURL(last.svgUrl);
    last.pngUrl = last.svgUrl = null;
  }
  function message(msg, cls) {
    out.className = 'result' + (cls ? ' ' + cls : '');
    out.textContent = msg;
  }

  function buildSvg(qr) {
    var n = qr.getModuleCount();
    var size = n + MARGIN * 2;
    var path = '';
    for (var r = 0; r < n; r++) {
      for (var c = 0; c < n; c++) {
        if (qr.isDark(r, c)) path += 'M' + (c + MARGIN) + ' ' + (r + MARGIN) + 'h1v1h-1z';
      }
    }
    return '<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 ' + size + ' ' + size +
      '" shape-rendering="crispEdges" role="img" aria-label="QR Code">' +
      '<rect width="' + size + '" height="' + size + '" fill="#ffffff"/>' +
      '<path d="' + path + '" fill="#000000"/></svg>';
  }

  function buildCanvas(qr) {
    var n = qr.getModuleCount();
    var wanted = Number(sizeSel.value) || 512;
    var cell = Math.max(2, Math.floor(wanted / (n + MARGIN * 2)));
    var px = cell * (n + MARGIN * 2);
    var canvas = document.createElement('canvas');
    canvas.width = px;
    canvas.height = px;
    var ctx = canvas.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, px, px);
    ctx.fillStyle = '#000000';
    for (var r = 0; r < n; r++) {
      for (var c = 0; c < n; c++) {
        if (qr.isDark(r, c)) ctx.fillRect((c + MARGIN) * cell, (r + MARGIN) * cell, cell, cell);
      }
    }
    return { canvas: canvas, px: px, modules: n };
  }

  function draw() {
    var value = text.value;
    holder.innerHTML = '';
    resetLinks();
    if (!value.trim()) {
      message('Type a link or some text to see the code.');
      if (meta) meta.textContent = '';
      return;
    }
    if (!ready()) {
      message('The QR library did not load. Reload the page and try again.', 'err');
      return;
    }
    var lib = window.qrcode;
    lib.stringToBytes = lib.stringToBytesFuncs['UTF-8'];

    var qr;
    try {
      qr = lib(0, ecSel.value || 'M');
      qr.addData(value);
      qr.make();
    } catch (e) {
      message('The text is too long for one QR code. Shorten it, or choose a lower error-correction level (L).', 'err');
      return;
    }

    var built = buildCanvas(qr);
    holder.appendChild(built.canvas);
    var svg = buildSvg(qr);
    last.canvas = built.canvas;
    last.svg = svg;

    message('The code is ready. Test it with a phone camera before you print or publish it.', 'ok');
    if (meta) {
      meta.textContent = 'Content: ' + value.length + ' characters • Version: ' + (built.modules - 17) / 4 +
        ' • Modules: ' + built.modules + '×' + built.modules + ' • Image: ' + built.px + '×' + built.px + ' px';
    }

    built.canvas.toBlob(function (blob) {
      if (!blob) return;
      last.pngUrl = URL.createObjectURL(blob);
      dlPng.href = last.pngUrl;
      dlPng.download = 'toolsyfree-qr.png';
      dlPng.classList.remove('hidden');
    }, 'image/png');

    var svgBlob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
    last.svgUrl = URL.createObjectURL(svgBlob);
    dlSvg.href = last.svgUrl;
    dlSvg.download = 'toolsyfree-qr.svg';
    dlSvg.classList.remove('hidden');
  }

  function schedule() {
    clearTimeout(timer);
    timer = setTimeout(draw, 160);
  }

  text.addEventListener('input', schedule);
  if (ecSel) ecSel.addEventListener('change', draw);
  if (sizeSel) sizeSel.addEventListener('change', draw);
  draw();
})();
