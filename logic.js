/* مِفتاح — منطق التوليد (نقي، بلا DOM) */
(function (factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else window.MIFTAH = api;
})(function () {
  'use strict';
  var AR = '٠١٢٣٤٥٦٧٨٩';
  function toAr(n) { return String(n).replace(/[0-9]/g, function (d) { return AR[+d]; }).replace(/\./g, '٫'); }
  function toEn(v) {
    var t = String(v == null ? '' : v).replace(/[٠-٩]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'.indexOf(d); });
    var n = parseInt(t, 10);
    return isNaN(n) ? 0 : n;
  }

  var SETS = {
    lower: 'abcdefghijklmnopqrstuvwxyz',
    upper: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
    digits: '0123456789',
    symbols: '!@#$%^&*()-_=+[]{};:,.?/'
  };
  var AMBIGUOUS = 'O0oIl1|`\'';

  function buildPool(opts) {
    var pool = '';
    ['lower', 'upper', 'digits', 'symbols'].forEach(function (k) { if (opts[k]) pool += SETS[k]; });
    if (opts.noAmbiguous) {
      pool = pool.split('').filter(function (c) { return AMBIGUOUS.indexOf(c) === -1; }).join('');
    }
    return pool;
  }

  /* عشوائية آمنة: crypto.getRandomValues مع رفض القيم اللي بتعمل تحيّز */
  function randInt(max, cryptoObj) {
    var c = cryptoObj || (typeof crypto !== 'undefined' ? crypto : null);
    if (!c || !c.getRandomValues) throw new Error('مفيش مصدر عشوائية آمن في المتصفح ده.');
    var limit = Math.floor(4294967296 / max) * max;
    var buf = new Uint32Array(1);
    var v;
    do { c.getRandomValues(buf); v = buf[0]; } while (v >= limit);
    return v % max;
  }

  /* المجموعات المطلوبة بعد استبعاد الحروف المتشابهة (لو مفعّل) */
  function requiredSets(opts) {
    var out = [];
    ['lower', 'upper', 'digits', 'symbols'].forEach(function (k) {
      if (!opts[k]) return;
      var set = SETS[k];
      if (opts.noAmbiguous) set = set.split('').filter(function (c) { return AMBIGUOUS.indexOf(c) === -1; }).join('');
      if (set.length) out.push(set);
    });
    return out;
  }

  /* خلط عشوائي (Fisher-Yates) بمصدر آمن */
  function shuffle(arr, cryptoObj) {
    for (var i = arr.length - 1; i > 0; i--) {
      var j = randInt(i + 1, cryptoObj);
      var t = arr[i]; arr[i] = arr[j]; arr[j] = t;
    }
    return arr;
  }

  function generate(opts, cryptoObj) {
    var pool = buildPool(opts);
    var len = Math.max(1, Math.min(128, opts.length | 0));
    if (!pool.length) return '';
    var req = requiredSets(opts);
    var chars = [];
    /* لو الطول يكفي: نزرع حرف من كل نوع مطلوب الأول، وبعدين نكمّل من المجموع ونخلط */
    if (req.length && len >= req.length) {
      for (var r = 0; r < req.length; r++) chars.push(req[r][randInt(req[r].length, cryptoObj)]);
      for (var k = chars.length; k < len; k++) chars.push(pool[randInt(pool.length, cryptoObj)]);
      return shuffle(chars, cryptoObj).join('');
    }
    /* الطول أقل من عدد الأنواع: مفيش حل رياضي — عشوائي والفحص يقرر */
    var out = '';
    for (var i = 0; i < len; i++) out += pool[randInt(pool.length, cryptoObj)];
    return out;
  }

  function entropy(len, poolSize) {
    if (!(poolSize > 0) || !(len > 0)) return 0;
    return Math.round(len * (Math.log(poolSize) / Math.LN2) * 10) / 10;
  }

  function strength(bits) {
    if (bits < 40) return { label: 'ضعيفة', key: 'weak' };
    if (bits < 60) return { label: 'متوسطة', key: 'mid' };
    if (bits < 80) return { label: 'قوية', key: 'good' };
    return { label: 'قوية جدًا', key: 'strong' };
  }

  /* فحص بسيط: كل نوع مطلوب موجود فعلًا في كلمة المرور */
  function hasAllTypes(pw, opts) {
    if (opts.lower && !/[a-z]/.test(pw)) return false;
    if (opts.upper && !/[A-Z]/.test(pw)) return false;
    if (opts.digits && !/[0-9]/.test(pw)) return false;
    if (opts.symbols && !/[^a-zA-Z0-9]/.test(pw)) return false;
    return true;
  }

  return { toAr: toAr, toEn: toEn, SETS: SETS, buildPool: buildPool, requiredSets: requiredSets, randInt: randInt, generate: generate, entropy: entropy, strength: strength, hasAllTypes: hasAllTypes };
});
