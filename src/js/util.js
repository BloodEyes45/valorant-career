/* Ortak yardımcılar / Shared helpers */
const U = {
  hash(s) {
    let h = 2166136261 >>> 0;
    s = String(s);
    for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  },
  rng(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0; a = a + 0x6D2B79F5 | 0;
      let t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  },
  clamp(v, a, b) { return v < a ? a : v > b ? b : v; },
  choice(arr, r) { return arr[Math.floor(r() * arr.length)]; },
  shuffle(arr, r) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); const t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  },
  pickWeighted(items, weightFn, r) {
    let total = 0;
    const ws = items.map(function (it) { const w = Math.max(0.01, weightFn(it)); total += w; return w; });
    let x = r() * total;
    for (let i = 0; i < items.length; i++) { x -= ws[i]; if (x <= 0) return items[i]; }
    return items[items.length - 1];
  },
  money(n) {
    n = Math.round(n || 0);
    const neg = n < 0; n = Math.abs(n);
    let s;
    if (n >= 1000000) s = '$' + (n / 1000000).toFixed(2) + 'M';
    else if (n >= 1000) s = '$' + (n / 1000).toFixed(n >= 100000 ? 0 : 1) + 'K';
    else s = '$' + n;
    return (neg ? '-' : '') + s;
  },
  esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  },
  clone(o) { return JSON.parse(JSON.stringify(o)); }
};

/* Dil yardımcısı: L('Türkçe', 'English') */
function L(tr, en) {
  const lang = (typeof STATE !== 'undefined' && STATE && STATE.lang) ? STATE.lang : 'tr';
  return lang === 'en' ? en : tr;
}
function countryName(code) {
  const c = (typeof DB !== 'undefined' && DB.countries[code]) || { tr: code, en: code };
  return (typeof STATE !== 'undefined' && STATE && STATE.lang === 'en') ? c.en : c.tr;
}
function roleName(role) {
  const r = (typeof DB !== 'undefined' && DB.roleNames[role]) || { tr: role, en: role };
  return (typeof STATE !== 'undefined' && STATE && STATE.lang === 'en') ? r.en : r.tr;
}
