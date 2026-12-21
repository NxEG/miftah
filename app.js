(function () {
  'use strict';
  var M = window.MIFTAH;
  function $(s) { return document.querySelector(s); }
  function opts() {
    return {
      lower: $('#lower').checked, upper: $('#upper').checked,
      digits: $('#digits').checked, symbols: $('#symbols').checked,
      noAmbiguous: $('#noAmbiguous').checked,
      length: M.toEn($('#len').value)
    };
  }
  function clearResult() {
    $('#list').innerHTML = '';
    $('#meta').textContent = '—';
  }
  function render() {
    var o = opts();
    var err = $('#err');
    err.textContent = '';
    var pool = M.buildPool(o);
    if (!pool.length) { err.textContent = 'اختار نوع حرف واحد على الأقل.'; clearResult(); return; }
    var len = Math.max(1, Math.min(128, o.length || 0));
    if (!o.length) { err.textContent = 'اكتب طول من ١ إلى ١٢٨.'; clearResult(); return; }
    var req = M.requiredSets(o);
    if (req.length > len) {
      err.textContent = 'الطول ' + M.toAr(len) + ' أقل من عدد أنواع الحروف المطلوبة (' + M.toAr(req.length) + '). زوّد الطول أو شيل نوع.';
      clearResult();
      return;
    }
    var rawCount = M.toEn($('#count').value) || 1;
    var count = Math.max(1, Math.min(20, rawCount));
    if (rawCount > 20) err.textContent = 'الحد الأقصى ' + M.toAr(20) + ' كلمة في المرة الواحدة.';
    if (rawCount < 1) err.textContent = 'العدد لازم ' + M.toAr(1) + ' على الأقل.';
    var bits = M.entropy(len, pool.length);
    var st = M.strength(bits);
    var list = $('#list');
    list.innerHTML = '';
    for (var i = 0; i < count; i++) {
      var pw = M.generate(Object.assign({}, o, { length: len }));
      /* شبكة أمان: نضمن إن كل نوع مطلوب موجود فعلًا (سقف ٥٠٠ محاولة) */
      for (var t = 0; t < 500 && !M.hasAllTypes(pw, o); t++) {
        pw = M.generate(Object.assign({}, o, { length: len }));
      }
      var li = document.createElement('li');
      var code = document.createElement('code');
      code.textContent = pw;
      var badge = document.createElement('span');
      badge.className = 'badge ' + st.key;
      badge.textContent = st.label;
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = 'انسخ';
      btn.addEventListener('click', function (pw) {
        return function () {
          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(pw).then(function () { $('#meta').setAttribute('data-copied', '١'); }, function () {});
          }
        };
      }(pw));
      li.appendChild(code); li.appendChild(badge); li.appendChild(btn);
      list.appendChild(li);
    }
    $('#meta').innerHTML = 'الطول <b>' + M.toAr(len) + '</b> · مجموعة الحروف <b>' + M.toAr(pool.length) +
      '</b> · القوة <b>' + M.toAr(bits) + ' بت</b> · ' + st.label;
  }
  $('#gen').addEventListener('click', render);
  render();
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', function () { navigator.serviceWorker.register('sw.js').catch(function () {}); });
  }
})();
