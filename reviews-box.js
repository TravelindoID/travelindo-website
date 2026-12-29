/* Travelindo: "What our customers say" box from /reviews.json. Shows nothing if there is no content. */
(function () {
  var lang = (document.documentElement.lang || 'en').slice(0, 2).toLowerCase();
  var UI = {
    en: ['What our customers say', 'out of 5', 'ratings', 'Translated from Indonesian', 'Shopee store rating', 'Verified buyer', 'Original language', '%n verified reviews on Travelindo', 'Reviewers on our website are thanked with 1 GB of free data, whatever their rating.'],
    id: ['Kata pelanggan kami', 'dari 5', 'penilaian', '', 'Rating toko Shopee', 'Pembeli terverifikasi', 'Bahasa asli', '%n ulasan terverifikasi di Travelindo', 'Pemberi ulasan di website kami mendapat hadiah data gratis 1 GB, apa pun penilaiannya.'],
    de: ['Das sagen unsere Kunden', 'von 5', 'Bewertungen', 'Aus dem Indonesischen übersetzt', 'Shopee-Shopbewertung', 'Verifizierter Käufer', 'Originalsprache', '%n verifizierte Bewertungen bei Travelindo', 'Wer auf unserer Website bewertet, erhält als Dank 1 GB Daten gratis, unabhängig von der Bewertung.'],
    es: ['Lo que dicen nuestros clientes', 'de 5', 'valoraciones', 'Traducido del indonesio', 'Valoración de la tienda en Shopee', 'Comprador verificado', 'Idioma original', '%n opiniones verificadas en Travelindo', 'Quienes opinan en nuestra web reciben 1 GB de datos gratis como agradecimiento, sea cual sea su valoración.'],
    fr: ['Ce que disent nos clients', 'sur 5', 'avis', 'Traduit de l\u2019indonésien', 'Note de la boutique Shopee', 'Acheteur vérifié', 'Langue d\u2019origine', '%n avis vérifiés sur Travelindo', 'Les auteurs d\u2019avis sur notre site reçoivent 1 Go de données offert, quelle que soit leur note.'],
    it: ['Cosa dicono i nostri clienti', 'su 5', 'valutazioni', 'Tradotto dall\u2019indonesiano', 'Valutazione del negozio su Shopee', 'Acquirente verificato', 'Lingua originale', '%n recensioni verificate su Travelindo', 'Chi lascia una recensione sul nostro sito riceve 1 GB di dati in omaggio, qualunque sia il voto.'],
    ja: ['お客様の声', '5点満点', '件の評価', 'インドネシア語から翻訳', 'Shopeeストア評価', '購入者確認済み', '原文', 'Travelindoの購入者確認済みレビュー%n件', '当サイトでレビューを書いた方には、評価に関係なくお礼として1GBのデータを無料で差し上げています。'],
    ko: ['고객 후기', '5점 만점', '개 평가', '인도네시아어에서 번역됨', 'Shopee 스토어 평점', '구매 확인', '원문', 'Travelindo 구매 확인 후기 %n개', '웹사이트에 후기를 남긴 분께는 평점과 관계없이 감사의 의미로 1GB 데이터를 무료로 드립니다.'],
    zh: ['客户评价', '满分5分', '条评价', '译自印尼语', 'Shopee 店铺评分', '已验证买家', '原文', 'Travelindo 已验证评价 %n 条', '在我们网站留评的顾客，无论评分高低，都会获赠 1 GB 免费流量以示感谢。']
  };
  var U = UI[lang] || UI.en;
  var isPhone = window.matchMedia && window.matchMedia('(max-width:640px)').matches;
  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function stars(n) { var s = el('span', 'tl-st'); s.setAttribute('aria-label', n + ' out of 5'); s.textContent = '★★★★★'.slice(0, n) + '☆☆☆☆☆'.slice(0, 5 - n); return s; }
  function build(d, slug, own) {
    var sum = d.summary, list = (d.reviews || []).filter(function (r) { return r && r.stars; });
    own = own || [];
    if (!sum && !list.length && !own.length) return null;
    if (slug) list.sort(function (a, b) { return (new RegExp(slug.replace(/-/g, '.'), 'i').test(b.product || '') ? 1 : 0) - (new RegExp(slug.replace(/-/g, '.'), 'i').test(a.product || '') ? 1 : 0); });
    var box = el('section', 'tl-rv'); box.setAttribute('aria-label', U[0]);
    var h = el('div', 'tl-rvh'); h.appendChild(el('h2', null, U[0]));
    if (sum && sum.rating) {
      var s = el('div', 'tl-rvs'); s.appendChild(stars(Math.round(sum.rating))); s.appendChild(el('b', null, String(sum.rating)));
      var cnt = sum.count ? (lang === 'ja' || lang === 'ko' || lang === 'zh' ? sum.count + U[2] : sum.count + ' ' + U[2]) : '';
      s.appendChild(el('span', null, U[1] + (cnt ? ' \u00b7 ' + cnt : '') + (sum.label || sum.source ? ' \u00b7 ' + (sum.label === 'Shopee store rating' ? U[4] : (sum.label || sum.source)) : '')));
      h.appendChild(s);
    }
    if (own.length >= 5) h.appendChild(el('div', 'tl-rvs', U[7].replace('%n', own.length)));
    box.appendChild(h);
    var max = isPhone ? 3 : 4;
    if (own.length || list.length) {
      var g = el('div', 'tl-rvg');
      own.slice(0, max).forEach(function (r) {
        var c = el('figure', 'tl-rvc'); c.appendChild(stars(r.stars));
        if (r.text) c.appendChild(el('blockquote', null, '\u201c' + r.text + '\u201d'));
        if (r.text && r.lang && r.lang !== lang) c.appendChild(el('div', 'tl-rvn', U[6]));
        c.appendChild(el('figcaption', null, (r.name || '') + (r.country ? ', ' + r.country : '')));
        var tags = el('div', 'tl-rvt'); tags.appendChild(el('span', 'v', '\u2713 ' + U[5])); tags.appendChild(el('span', null, 'Travelindo'));
        if (r.plan_name) tags.appendChild(el('span', null, r.plan_name));
        c.appendChild(tags); g.appendChild(c);
      });
      list.slice(0, Math.max(0, max - own.length)).forEach(function (r) {
        var c = el('figure', 'tl-rvc'); c.appendChild(stars(r.stars));
        var t = r.text && (r.text[lang] || r.text.en), orig = r.text && (r.text.id || r.text.en);
        if (t) c.appendChild(el('blockquote', null, '“' + t + '”'));
        if (t && r.text && r.text.id && t !== r.text.id && U[3]) c.appendChild(el('div', 'tl-rvn', U[3]));
        c.appendChild(el('figcaption', null, (r.name || '') + (r.country ? ', ' + r.country : '')));
        var tags = el('div', 'tl-rvt'); if (r.verified) tags.appendChild(el('span', 'v', '✓ ' + U[5]));
        if (r.source) tags.appendChild(el('span', null, r.source));
        if (r.product) tags.appendChild(el('span', null, r.product));
        c.appendChild(tags); g.appendChild(c);
      });
      box.appendChild(g);
      if (own.length && U[8]) box.appendChild(el('p', 'tl-rvn', U[8]));
    }
    return box;
  }
  function css() {
    var s = document.createElement('style');
    s.textContent = '.tl-rv{margin:22px 0 8px;padding:18px;border:1px solid var(--border,#E4E3EF);border-radius:16px;background:var(--tint,#F4F2FF);color:var(--ink,#15172B)}' +
      '.tl-rvh{display:flex;flex-wrap:wrap;align-items:center;gap:6px 16px}.tl-rvh h2{font-size:20px;margin:0}' +
      '.tl-rvs{display:flex;align-items:center;gap:8px;font-size:14px;color:var(--muted,#4A4E68)}.tl-rvs b{color:var(--ink,#15172B);font-size:16px}' +
      '.tl-st{color:#F5A623;letter-spacing:2px;font-size:16px}' +
      '.tl-rvg{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:12px;margin-top:14px}' +
      '.tl-rvc{margin:0;padding:14px;border:1px solid var(--border,#E4E3EF);border-radius:12px;background:var(--surface,#fff)}' +
      '.tl-rvc blockquote{margin:8px 0;font-size:15px;line-height:1.5}.tl-rvc figcaption{font-size:13px;color:var(--muted,#4A4E68);font-weight:600}' +
      '.tl-rvn{font-size:12px;color:var(--muted,#4A4E68);margin:-2px 0 6px}.tl-rvt{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px}.tl-rvt span{font-size:12px;font-weight:600;padding:3px 9px;border-radius:999px;background:var(--tint,#F4F2FF);color:var(--link,#183C9C)}' +
      '.tl-rvt span.v{background:var(--good-bg,#E7F6EE);color:var(--good,#067647)}';
    document.head.appendChild(s);
  }
  function place(box) {
    var t = document.querySelector('.tl-trust');
    if (!t) return false;
    if (document.querySelector('.tl-rv')) return true;
    t.parentNode.insertBefore(box, t.nextSibling); return true;
  }
  function start() {
    var m = location.pathname.match(/^\/(?:[a-z]{2}\/)?esim\/([a-z-]+)\/?$/);
    var shop = !!document.getElementById('pgrid');
    var about = /^\/about\/?$/.test(location.pathname);
    if (!shop && !m && !about) return;
    var slug = m ? m[1] : (location.hash.match(/^#d\/([a-z-]+)/) || [])[1];
    var pOwn = fetch('/api/reviews').then(function (r) { return r.ok ? r.json() : null; }).then(function (d) { return (d && d.items) || []; }).catch(function () { return []; });
    var pShopee = fetch('/reviews.json', { cache: 'no-cache' }).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; });
    Promise.all([pOwn, pShopee]).then(function (a) {
      var own = a[0], d = a[1] || {}; var box = build(d, slug, own); if (!box) return;
      css(); var n = 0;
      (function tryPlace() { if (!place(box) && n++ < 20) setTimeout(tryPlace, 150); })();
    }).catch(function () {});
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
