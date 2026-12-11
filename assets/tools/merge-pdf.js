/* دمج ملفات PDF والصور — داخل المتصفح، مع ترتيب الملفات */
(function () {
  'use strict';
  var input = document.getElementById('pdfFiles');
  if (!input) return;

  var list = document.getElementById('pdfList');
  var mergeBtn = document.getElementById('mergeBtn');
  var clearBtn = document.getElementById('clearBtn');
  var out = document.getElementById('pdfResult');
  var items = [];
  var busy = false;
  var lastUrl = null;

  var IMAGE_EXT = /\.(jpe?g|png|webp|heic|heif)$/i;
  var IMAGE_MIME = /^image\/(jpeg|jpg|png|webp|heic|heif)$/i;
  var MAX_EDGE = 2400;      // أقصى ضلع للصورة قبل الدمج، للحفاظ على حجم معقول
  var A4 = { w: 595.28, h: 841.89 };
  var MARGIN = 24;

  function kb(bytes) {
    if (bytes < 1024) return bytes + ' بايت';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(0) + ' كيلوبايت';
    return (bytes / (1024 * 1024)).toFixed(1) + ' ميجابايت';
  }
  function say(msg, cls) {
    out.className = 'result' + (cls ? ' ' + cls : '');
    out.textContent = msg;
  }
  function kindOf(file) {
    var isPdf = file.type === 'application/pdf' || /\.pdf$/i.test(file.name);
    if (isPdf) return 'pdf';
    if (IMAGE_MIME.test(file.type || '') || IMAGE_EXT.test(file.name)) return 'image';
    return '';
  }
  function isHeic(file) {
    return /^image\/hei[cf]$/i.test(file.type || '') || /\.hei[cf]$/i.test(file.name);
  }
  function hint() {
    if (!items.length) say('لم يتم اختيار ملفات بعد. اختر ملفين أو أكثر، أو صورة وملف PDF.');
    else if (items.length === 1) say('أضف ملفاً واحداً آخر على الأقل ليتم الدمج.');
    else say('الترتيب الحالي: ' + items.length + ' ملفات. اضغط دمج وتنزيل.');
  }

  // Builds the file list and the button states only; never touches the result box.
  function render() {
    list.innerHTML = '';
    items.forEach(function (item, i) {
      var li = document.createElement('li');
      var name = document.createElement('span');
      name.className = 'name';
      name.textContent = (i + 1) + '. ' + item.file.name;
      var badge = document.createElement('span');
      badge.className = 'badge';
      badge.textContent = item.kind === 'pdf' ? 'PDF' : 'صورة';
      var size = document.createElement('span');
      size.className = 'size';
      size.textContent = kb(item.file.size);

      var btns = document.createElement('span');
      btns.className = 'btns';
      var up = document.createElement('button');
      up.type = 'button';
      up.className = 'iconbtn';
      up.textContent = '↑';
      up.title = 'تحريك لأعلى';
      up.setAttribute('aria-label', 'تحريك ' + item.file.name + ' لأعلى');
      up.disabled = i === 0 || busy;
      up.addEventListener('click', function () {
        items.splice(i - 1, 0, items.splice(i, 1)[0]);
        render();
        hint();
      });
      var down = document.createElement('button');
      down.type = 'button';
      down.className = 'iconbtn';
      down.textContent = '↓';
      down.title = 'تحريك لأسفل';
      down.setAttribute('aria-label', 'تحريك ' + item.file.name + ' لأسفل');
      down.disabled = i === items.length - 1 || busy;
      down.addEventListener('click', function () {
        items.splice(i + 1, 0, items.splice(i, 1)[0]);
        render();
        hint();
      });
      var del = document.createElement('button');
      del.type = 'button';
      del.className = 'iconbtn';
      del.textContent = '✕';
      del.title = 'حذف من القائمة';
      del.setAttribute('aria-label', 'حذف ' + item.file.name + ' من القائمة');
      del.disabled = busy;
      del.addEventListener('click', function () {
        items.splice(i, 1);
        render();
        hint();
      });
      btns.appendChild(up);
      btns.appendChild(down);
      btns.appendChild(del);

      li.appendChild(name);
      li.appendChild(badge);
      li.appendChild(size);
      li.appendChild(btns);
      list.appendChild(li);
    });

    mergeBtn.disabled = items.length < 2 || busy;
    if (clearBtn) clearBtn.disabled = !items.length || busy;
  }

  input.addEventListener('change', function () {
    var picked = Array.prototype.slice.call(input.files || []);
    var rejected = [];
    picked.forEach(function (f) {
      var kind = kindOf(f);
      if (kind) items.push({ file: f, kind: kind });
      else rejected.push(f.name);
    });
    input.value = '';
    render();
    if (rejected.length) {
      say('لم نُضف: ' + rejected.join('، ') + '. الأنواع المدعومة: PDF، JPG، PNG، WebP، وHEIC إذا كان متصفحك يقرأه.', 'err');
      return;
    }
    hint();
  });

  if (clearBtn) clearBtn.addEventListener('click', function () {
    items = [];
    if (lastUrl) { URL.revokeObjectURL(lastUrl); lastUrl = null; }
    render();
    say('لم يتم اختيار ملفات بعد. اختر ملفين أو أكثر.');
  });

  // يفكّ ترميز الصورة في المتصفح ويعيد عنصراً قابلاً للرسم على canvas.
  function decodeImage(file) {
    return new Promise(function (resolve, reject) {
      function viaImg() {
        var img = new Image();
        var url = URL.createObjectURL(file);
        img.onload = function () { URL.revokeObjectURL(url); resolve(img); };
        img.onerror = function () { URL.revokeObjectURL(url); reject(new Error('decode')); };
        img.src = url;
      }
      if (window.createImageBitmap) {
        createImageBitmap(file, { imageOrientation: 'from-image' })
          .then(function (bmp) { resolve(bmp); })
          .catch(function () {
            createImageBitmap(file).then(function (bmp) { resolve(bmp); }).catch(viaImg);
          });
      } else {
        viaImg();
      }
    });
  }

  // يرسم الصورة على خلفية بيضاء ويحوّلها إلى JPEG بحد أقصى معقول للأبعاد.
  function imageToJpeg(image) {
    var w = image.width || image.naturalWidth;
    var h = image.height || image.naturalHeight;
    if (!w || !h) throw new Error('decode');
    var scale = Math.min(1, MAX_EDGE / Math.max(w, h));
    var cw = Math.max(1, Math.round(w * scale));
    var ch = Math.max(1, Math.round(h * scale));
    var canvas = document.createElement('canvas');
    canvas.width = cw;
    canvas.height = ch;
    var ctx = canvas.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, cw, ch);
    ctx.drawImage(image, 0, 0, cw, ch);
    return new Promise(function (resolve, reject) {
      canvas.toBlob(function (blob) {
        if (!blob) { reject(new Error('encode')); return; }
        blob.arrayBuffer().then(function (buf) { resolve({ bytes: new Uint8Array(buf), w: cw, h: ch }); })
          .catch(reject);
      }, 'image/jpeg', 0.9);
    });
  }

  mergeBtn.addEventListener('click', async function () {
    if (busy) return;
    if (items.length < 2) { say('اختر ملفين على الأقل: PDF أو صور.', 'err'); return; }
    if (!window.PDFLib) {
      say('أداة PDF لم تُحمّل. أعد تحميل الصفحة وحاول مرة أخرى.', 'err');
      return;
    }
    busy = true;
    render();
    say('جارٍ الدمج…');
    try {
      var doc = await PDFLib.PDFDocument.create();
      var total = 0;
      var imageCount = 0;
      for (var i = 0; i < items.length; i++) {
        var item = items[i];
        var file = item.file;
        say('جارٍ الدمج… (' + (i + 1) + ' من ' + items.length + ')');
        if (item.kind === 'pdf') {
          try {
            var src = await PDFLib.PDFDocument.load(await file.arrayBuffer());
            var pages = await doc.copyPages(src, src.getPageIndices());
            pages.forEach(function (p) { doc.addPage(p); });
            total += pages.length;
          } catch (e) {
            busy = false;
            render();
            say('تعذّر قراءة الملف "' + file.name + '". قد يكون محمياً بكلمة سر أو تالفاً. أخرجه من القائمة وحاول مرة أخرى.', 'err');
            return;
          }
        } else {
          var jpeg;
          try {
            jpeg = await imageToJpeg(await decodeImage(file));
          } catch (e) {
            busy = false;
            render();
            say(isHeic(file)
              ? 'تعذّر قراءة "' + file.name + '". صيغة HEIC لا يقرأها هذا المتصفح. حوّل الصورة إلى JPG من تطبيق الصور أو من إعدادات الكاميرا، ثم أعد المحاولة.'
              : 'تعذّر قراءة الصورة "' + file.name + '". جرّب صورة أخرى بصيغة JPG أو PNG.', 'err');
            return;
          }
          var img = await doc.embedJpg(jpeg.bytes);
          // صفحة بحسب اتجاه الصورة، مع هامش أبيض حولها
          var landscape = jpeg.w > jpeg.h;
          var pw = landscape ? A4.h : A4.w;
          var ph = landscape ? A4.w : A4.h;
          var page = doc.addPage([pw, ph]);
          var fit = Math.min((pw - MARGIN * 2) / img.width, (ph - MARGIN * 2) / img.height);
          var dw = img.width * fit;
          var dh = img.height * fit;
          page.drawImage(img, { x: (pw - dw) / 2, y: (ph - dh) / 2, width: dw, height: dh });
          total += 1;
          imageCount += 1;
        }
      }
      var bytes = await doc.save();
      var blob = new Blob([bytes], { type: 'application/pdf' });
      if (lastUrl) URL.revokeObjectURL(lastUrl);
      lastUrl = URL.createObjectURL(blob);

      out.className = 'result ok';
      out.innerHTML = '';
      var big = document.createElement('span');
      big.className = 'big';
      big.textContent = kb(blob.size);
      var line = document.createElement('div');
      line.className = 'kv';
      line.innerHTML = '<span>عدد الصفحات في الملف المدمج</span><b>' + total + '</b>';
      var detail = document.createElement('div');
      detail.className = 'kv';
      detail.innerHTML = '<span>منها صفحات صور</span><b>' + imageCount + '</b>';
      var link = document.createElement('a');
      link.className = 'btn';
      link.href = lastUrl;
      link.download = 'merged.pdf';
      link.textContent = 'تنزيل الملف المدمج';
      out.appendChild(big);
      out.appendChild(line);
      out.appendChild(detail);
      out.appendChild(link);
      busy = false;
      render();
      return;
    } catch (e) {
      say('تعذّر دمج الملفات. تأكد أنها ملفات PDF سليمة أو صور مدعومة.', 'err');
    }
    busy = false;
    render();
  });

  render();
  hint();
})();
