/* ضغط الصور — تصغير Dimensions، الحفاظ على الشفافية، أو الوصول لحجم مستهدف */
(function () {
  'use strict';

  var $ = function (id) { return document.getElementById(id); };
  var fileInput = $('imgFile');
  if (!fileInput) return;

  var goBtn = $('goBtn');
  var out = $('imgResult');
  var info = $('origInfo');
  var fmtSel = $('format');
  var qualityWrap = $('qualityWrap');
  var targetWrap = $('targetWrap');
  var quality = $('quality');
  var qv = $('qv');
  var targetKB = $('targetKB');
  var maxW = $('maxW');
  var maxH = $('maxH');
  var preview = $('preview');
  var previewImg = $('previewImg');
  var previewCap = $('previewCap');
  var src = null;      // { file, bitmap, w, h, hasAlpha }
  var lastUrl = null;
  var busy = false;
  var pending = false;

  function kb(bytes) {
    if (bytes < 1024) return bytes + ' bytes';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
  }
  function ext(mime) {
    return mime === 'image/png' ? 'png' : mime === 'image/webp' ? 'webp' : 'jpg';
  }
  function say(msg, cls) {
    out.className = 'result' + (cls ? ' ' + cls : '');
    out.innerHTML = msg;
  }

  function loadBitmap(file) {
    if (window.createImageBitmap) {
      return createImageBitmap(file, { imageOrientation: 'from-image' })
        .catch(function () { return createImageBitmap(file); })
        .catch(function () { return loadViaImg(file); });
    }
    return loadViaImg(file);
  }
  function loadViaImg(file) {
    return new Promise(function (resolve, reject) {
      var img = new Image();
      img.onload = function () { resolve(img); };
      img.onerror = function () { reject(new Error('load')); };
      img.src = URL.createObjectURL(file);
    });
  }

  // A decode can fail once on a file whose bytes are still settling (some
  // browsers hand over the data a moment after the change event). Try once
  // more before telling the person the image cannot be read.
  function loadBitmapRetry(file) {
    return loadBitmap(file).catch(function () {
      return new Promise(function (resolve) { setTimeout(resolve, 500); })
        .then(function () { return loadBitmap(file); });
    });
  }

  function detectAlpha(bitmap) {
    try {
      var s = 48;
      var c = document.createElement('canvas');
      c.width = s; c.height = s;
      var ctx = c.getContext('2d');
      ctx.drawImage(bitmap, 0, 0, s, s);
      var d = ctx.getImageData(0, 0, s, s).data;
      for (var i = 3; i < d.length; i += 4) if (d[i] < 250) return true;
      return false;
    } catch (e) { return false; }
  }

  function targetDims(w, h) {
    var mw = Math.max(0, Math.round(Number(maxW.value) || 0));
    var mh = Math.max(0, Math.round(Number(maxH.value) || 0));
    var scale = 1;
    if (mw && w > mw) scale = Math.min(scale, mw / w);
    if (mh && h > mh) scale = Math.min(scale, mh / h);
    return { w: Math.max(1, Math.round(w * scale)), h: Math.max(1, Math.round(h * scale)) };
  }

  // Draw `source` at w×h. When flatten is true the transparent areas become white.
  function drawScaled(source, w, h, flatten) {
    var cur = source, cw = source.width, ch = source.height;
    // step down in halves first: sharper than one big jump
    while (cw / 2 >= w && ch / 2 >= h && cw > 2 && ch > 2) {
      var half = document.createElement('canvas');
      half.width = Math.max(1, Math.round(cw / 2));
      half.height = Math.max(1, Math.round(ch / 2));
      var hx = half.getContext('2d');
      hx.imageSmoothingEnabled = true;
      hx.imageSmoothingQuality = 'high';
      hx.drawImage(cur, 0, 0, half.width, half.height);
      cur = half; cw = half.width; ch = half.height;
    }
    var out2 = document.createElement('canvas');
    out2.width = w; out2.height = h;
    var ctx = out2.getContext('2d');
    if (flatten) { ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, w, h); }
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(cur, 0, 0, w, h);
    return out2;
  }

  function toBlob(canvas, mime, q) {
    return new Promise(function (resolve) {
      canvas.toBlob(function (b) { resolve(b); }, mime, q);
    });
  }

  function chosenMime(job) {
    var v = fmtSel.value;
    if (v && v !== 'auto') return v;
    if (!job) return 'image/jpeg';
    var t = (job.file.type || '').toLowerCase();
    if (t === 'image/png') return 'image/png';
    if (t === 'image/webp') return 'image/webp';
    return 'image/jpeg';
  }

  async function loadInto(file) {
    src = null;
    say('Reading the image…');
    var bitmap = await loadBitmapRetry(file);
    src = {
      file: file, bitmap: bitmap,
      w: bitmap.width, h: bitmap.height,
      hasAlpha: /png|webp|gif/.test(file.type) ? detectAlpha(bitmap) : false
    };
    info.textContent = file.name + ' — ' + kb(file.size) + ' — ' + bitmap.width + '×' + bitmap.height + ' px';
    info.classList.remove('hidden');
  }

  async function compress() {
    if (!src) {
      // Nothing loaded: the first decode may have failed, so pressing the
      // button gives the selected file another go instead of doing nothing.
      var chosen = fileInput.files && fileInput.files[0];
      if (!chosen) return;
      if (busy) { pending = true; return; }
      busy = true;
      try {
        await loadInto(chosen);
      } catch (e) {
        busy = false;
        say('This image could not be read. Try another one.', 'err');
        return;
      }
      busy = false;
    }
    if (busy) { pending = true; return; }
    busy = true;
    goBtn.disabled = true;
    var job = src;                       // the image this run works on
    say('Working…');
    try {
      var mime = chosenMime(job);
      var keepAlpha = mime !== 'image/jpeg' && job.hasAlpha;
      var dims = targetDims(job.w, job.h);
      var mode = document.querySelector('input[name="mode"]:checked').value;
      var blob = null, finalCanvas = null, exact = true, qualityPassthrough = false, shortfall = false;

      if (mode === 'target') {
        var want = Math.max(1, Math.round(Number(targetKB.value) || 0)) * 1024;
        if (!Number(targetKB.value)) { say('Enter the target size in kilobytes.', 'err'); return; }
        // PNG has no quality knob, so a target size can only be reached by shrinking.
        var scale = mime === 'image/png' ? 0.75 : 1;
        var attempts = mime === 'image/png' ? 6 : 8;
        var smallest = null;
        for (var attempt = 0; attempt < attempts && !blob; attempt++) {
          var w = Math.max(16, Math.round(dims.w * scale));
          var h = Math.max(16, Math.round(dims.h * scale));
          if (Math.min(w, h) < 180) break;
          var cv = drawScaled(job.bitmap, w, h, !keepAlpha);
          if (mime === 'image/png') {
            var pb = await toBlob(cv, mime);
            if (pb) smallest = { blob: pb, canvas: cv };
            if (pb && pb.size <= want) { blob = pb; finalCanvas = cv; }
          } else {
            var lo = 0.04, hi = 0.95, best = null;
            for (var i = 0; i < 9; i++) {
              var mid = (lo + hi) / 2;
              var b = await toBlob(cv, mime, mid);
              if (b && b.size <= want) { best = b; lo = mid; } else { hi = mid; }
            }
            if (best) { blob = best; finalCanvas = cv; }
            else { var low = await toBlob(cv, mime, 0.04); if (low) smallest = { blob: low, canvas: cv }; }
          }
          if (!blob) { scale *= 0.75; exact = false; }
        }
        if (!blob) {
          if (!smallest) {
            say('That size could not be reached. Try a larger target or JPG.', 'err');
            return;
          }
          // hand over the closest file instead of nothing, and say what happened
          blob = smallest.blob;
          finalCanvas = smallest.canvas;
          shortfall = true;
        }
        // A re-encoded PNG can still come out bigger than the file we started with,
        // even when the original already meets the target. Never hand back a bigger file.
        if (blob.size >= job.file.size) {
          blob = job.file;
          finalCanvas = drawScaled(job.bitmap, job.w, job.h, !keepAlpha);
          shortfall = false;
          exact = true;
          qualityPassthrough = true;
        }
      } else {
        var q = Number(quality.value) / 100;
        finalCanvas = drawScaled(job.bitmap, dims.w, dims.h, !keepAlpha);
        blob = await toBlob(finalCanvas, mime, mime === 'image/png' ? undefined : q);
        if (!blob) { say('The browser could not produce the image. Try another format.', 'err'); return; }
        // PNG re-encoding can be bigger than the original file. Never hand back a bigger file.
        var sameFormat = mime === (job.file.type || '').toLowerCase();
        var sameSize = dims.w === job.w && dims.h === job.h;
        if (sameFormat && sameSize && blob.size >= job.file.size) {
          blob = job.file;
          finalCanvas = drawScaled(job.bitmap, job.w, job.h, !keepAlpha);
          qualityPassthrough = true;
        }
      }

      var name = (job.file.name || 'image').replace(/\.[^.]+$/, '');
      var save = Math.round((1 - blob.size / job.file.size) * 100);
      if (lastUrl) URL.revokeObjectURL(lastUrl);
      lastUrl = URL.createObjectURL(blob);

      var note = '';
      if (mime === 'image/png') note = 'PNG has no quality setting, so the file is compressed by shrinking it.';
      if (!exact && !shortfall) note += ' Quality alone could not reach the target, so the image was scaled down as well.';
      if (mime === 'image/jpeg' && job.hasAlpha) note += ' Transparency became a white background because JPEG has no transparency.';
      if (qualityPassthrough) note += ' The original file is smaller than the re-encoded copy, so you get it unchanged. Try WebP or smaller dimensions for a smaller file.';
      if (shortfall) note += ' The target was not reached; this is the closest size, at ' + finalCanvas.width + '×' + finalCanvas.height + '. Try JPG or WebP for a smaller file with better quality.';

      var html = '<span class="big">' + kb(blob.size) + '</span>' +
        '<div class="kv"><span>Original size</span><b>' + kb(job.file.size) + '</b></div>' +
        '<div class="kv"><span>New size</span><b>' + kb(blob.size) + (save > 0 ? ' (−' + save + '%)' : '') + '</b></div>' +
        '<div class="kv"><span>Dimensions</span><b>' + finalCanvas.width + '×' + finalCanvas.height + ' px</b></div>' +
        '<div class="kv"><span>Format</span><b>' + ext(mime).toUpperCase() + '</b></div>' +
        (note ? '<p class="note">' + note + '</p>' : '') +
        '<a class="btn" href="' + lastUrl + '" download="compressed-' + name + '.' + ext(mime) + '">Download the compressed image</a>';
      say(html, 'ok');

      previewImg.src = lastUrl;
      previewCap.textContent = finalCanvas.width + '×' + finalCanvas.height + ' — ' + kb(blob.size);
      preview.classList.remove('hidden');
    } catch (e) {
      say('Something went wrong while compressing. Try another image.', 'err');
    } finally {
      busy = false;
      goBtn.disabled = false;
      if (pending) { pending = false; compress(); }
    }
  }

  fileInput.addEventListener('change', async function () {
    var file = fileInput.files && fileInput.files[0];
    if (!file) return;
    if (!/^image\//.test(file.type || '')) {
      say('Choose an image file (JPG, PNG or WebP).', 'err');
      return;
    }
    try {
      await loadInto(file);
      compress();
    } catch (e) {
      say('This image could not be read. Try another one.', 'err');
    }
  });

  quality.addEventListener('input', function () { qv.textContent = quality.value + '%'; });
  goBtn.addEventListener('click', compress);
  Array.prototype.forEach.call(document.querySelectorAll('input[name="mode"]'), function (r) {
    r.addEventListener('change', function () {
      var t = document.querySelector('input[name="mode"]:checked').value === 'target';
      targetWrap.classList.toggle('hidden', !t);
      qualityWrap.classList.toggle('hidden', t);
      if (src) compress();
    });
  });
  [maxW, maxH].forEach(function (el) { el.addEventListener('change', function () { if (src) compress(); }); });
  fmtSel.addEventListener('change', function () { if (src) compress(); });
})();
