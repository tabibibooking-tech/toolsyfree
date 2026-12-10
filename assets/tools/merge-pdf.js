/* دمج ملفات PDF — داخل المتصفح، مع ترتيب الملفات */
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

  function kb(bytes) {
    if (bytes < 1024) return bytes + ' بايت';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(0) + ' كيلوبايت';
    return (bytes / (1024 * 1024)).toFixed(1) + ' ميجابايت';
  }
  function say(msg, cls) {
    out.className = 'result' + (cls ? ' ' + cls : '');
    out.textContent = msg;
  }
  function hint() {
    if (!items.length) say('لم يتم اختيار ملفات بعد. اختر ملفين أو أكثر.');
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
      name.textContent = (i + 1) + '. ' + item.name;
      var size = document.createElement('span');
      size.className = 'size';
      size.textContent = kb(item.size);

      var btns = document.createElement('span');
      btns.className = 'btns';
      var up = document.createElement('button');
      up.type = 'button';
      up.className = 'iconbtn';
      up.textContent = '↑';
      up.title = 'تحريك لأعلى';
      up.setAttribute('aria-label', 'تحريك ' + item.name + ' لأعلى');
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
      down.setAttribute('aria-label', 'تحريك ' + item.name + ' لأسفل');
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
      del.setAttribute('aria-label', 'حذف ' + item.name + ' من القائمة');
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
      li.appendChild(size);
      li.appendChild(btns);
      list.appendChild(li);
    });

    mergeBtn.disabled = items.length < 2 || busy;
    if (clearBtn) clearBtn.disabled = !items.length || busy;
  }

  input.addEventListener('change', function () {
    var picked = Array.prototype.slice.call(input.files || []);
    picked.forEach(function (f) {
      var isPdf = f.type === 'application/pdf' || /\.pdf$/i.test(f.name);
      if (isPdf) items.push(f);
    });
    input.value = '';
    render();
    hint();
  });

  if (clearBtn) clearBtn.addEventListener('click', function () {
    items = [];
    if (lastUrl) { URL.revokeObjectURL(lastUrl); lastUrl = null; }
    render();
    say('لم يتم اختيار ملفات بعد. اختر ملفين أو أكثر.');
  });

  mergeBtn.addEventListener('click', async function () {
    if (busy) return;
    if (items.length < 2) { say('اختر ملفين PDF على الأقل.', 'err'); return; }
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
      for (var i = 0; i < items.length; i++) {
        var file = items[i];
        say('جارٍ الدمج… (' + (i + 1) + ' من ' + items.length + ')');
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
      var link = document.createElement('a');
      link.className = 'btn';
      link.href = lastUrl;
      link.download = 'merged.pdf';
      link.textContent = 'تنزيل الملف المدمج';
      out.appendChild(big);
      out.appendChild(line);
      out.appendChild(link);
      busy = false;
      render();
      return;
    } catch (e) {
      say('تعذّر دمج الملفات. تأكد أنها ملفات PDF سليمة وغير محمية.', 'err');
    }
    busy = false;
    render();
  });

  render();
  hint();
})();
