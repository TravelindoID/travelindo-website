/* Travelindo: faster buying on destination pages.
   - Adds a Buy button to every plan row; it opens that plan's checkout directly on the shop (/#buy/<slug>/<package>).
   - On phones, keeps a small "from $X" bar with the buy button at the bottom of the screen.
   - Shows network names in a readable form. */
(function(){
  var NETS = [['3SinyalKuatHemat(Hutchinson)', '3 (Tri)'], ['3SinyalKuatHemat (Hutchinson)', '3 (Tri)']];
  function fixNets(root){
    try {
      var w = document.createTreeWalker(root || document.body, NodeFilter.SHOW_TEXT), n;
      while ((n = w.nextNode())) {
        if (n.data.indexOf('SinyalKuatHemat') < 0) continue;
        var s = n.data; NETS.forEach(function(x){ s = s.split(x[0]).join(x[1]); }); n.data = s;
      }
    } catch (e) {}
  }
  var BUY = { en:'Buy', id:'Beli', de:'Kaufen', es:'Comprar', fr:'Acheter', it:'Acquista', ja:'購入', ko:'구매', zh:'购买' };
  var NOW = { en:'Buy now', id:'Beli sekarang', de:'Jetzt kaufen', es:'Comprar ahora', fr:'Acheter', it:'Acquista ora', ja:'今すぐ購入', ko:'지금 구매', zh:'立即购买' };
  var lang = (document.documentElement.lang || 'en').slice(0, 2).toLowerCase();

  function landing(){
    var cta = document.querySelector('a.cta[href*="#d/"]');
    if (!cta) return;
    var href = cta.getAttribute('href'), base = href.split('#')[0], slug = href.split('#d/')[1];
    if (!slug) return;
    var s = document.createElement('style');
    s.textContent = 'tr[data-pkg]{cursor:pointer}tr[data-pkg]:hover td{background:rgba(192,38,211,.08)}' +
      'td.tl-bc{text-align:right;white-space:nowrap;width:1%}' +
      'a.tl-b{display:inline-block;background:linear-gradient(90deg,#C026D3,#4F56FF);color:#fff!important;font-weight:700;font-size:14px;padding:8px 14px;border-radius:10px;text-decoration:none!important}' +
      '#tlBar{position:fixed;left:0;right:0;bottom:0;z-index:2147482000;display:flex;align-items:center;gap:12px;justify-content:space-between;' +
      'padding:10px 14px calc(10px + env(safe-area-inset-bottom));background:#0F0C2B;border-top:1px solid rgba(255,255,255,.12);' +
      'box-shadow:0 -8px 24px rgba(0,0,0,.35);transform:translateY(110%);transition:transform .25s}' +
      '#tlBar.on{transform:none}#tlBar .p{color:#fff;font-size:14px;line-height:1.2}#tlBar .p b{font-size:19px;color:#FF6B57}' +
      '#tlBar .p s{color:#9A9DB5;font-size:13px;margin-right:4px}#tlBar a{flex:none;background:linear-gradient(90deg,#C026D3,#4F56FF);color:#fff!important;' +
      'font-weight:700;font-size:15px;padding:12px 16px;border-radius:12px;text-decoration:none!important}' +
      '@media(max-width:520px){.tablewrap{overflow-x:visible}table.tl-pt,table.tl-pt tbody{display:block;width:100%}table.tl-pt tr:not([data-pkg]){display:none}' +
      'table.tl-pt tr[data-pkg]{display:grid;grid-template-columns:minmax(0,1fr) auto;column-gap:12px;align-items:center;margin:0 0 10px;padding:12px 14px;border:1px solid var(--border,#DAD8E6);border-radius:14px;background:var(--surface,#FBFAFD)}' +
      'table.tl-pt tr[data-pkg]:hover td{background:none}table.tl-pt td{border:0!important;padding:0!important;display:block}' +
      'table.tl-pt td:nth-child(1){grid-column:1;grid-row:1;font-size:17px;font-weight:700}table.tl-pt td:nth-child(2){grid-column:1;grid-row:2;color:var(--muted,#4A4E68);font-size:14px;margin-top:2px}' +
      'table.tl-pt td.price{grid-column:2;grid-row:1/3;text-align:right;white-space:normal;display:flex;flex-wrap:wrap;justify-content:flex-end;align-items:center;gap:2px 6px;max-width:190px}' +
      'table.tl-pt td.tl-bc{grid-column:1/3;grid-row:3;width:auto;margin-top:10px;white-space:normal;text-align:center}table.tl-pt a.tl-b{display:block;width:100%;box-sizing:border-box;text-align:center;padding:11px 14px;font-size:15px}}' +
      '@media(min-width:760px){#tlBar{display:none}}body.tl-has-bar{padding-bottom:76px}@media(min-width:760px){body.tl-has-bar{padding-bottom:0}}';
    document.head.appendChild(s);

    var rows = document.querySelectorAll('tr[data-pkg]');
    rows.forEach(function(tr){ var t = tr.closest('table'); if (t) t.classList.add('tl-pt'); });
    rows.forEach(function(tr){
      var pkg = tr.getAttribute('data-pkg'), url = base + '#buy/' + slug + '/' + pkg;
      var td = document.createElement('td'); td.className = 'tl-bc';
      var a = document.createElement('a'); a.className = 'tl-b'; a.href = url; a.textContent = BUY[lang] || BUY.en;
      td.appendChild(a); tr.appendChild(td);
      tr.addEventListener('click', function(e){ if (e.target.closest('a')) return; location.href = url; });
    });
    document.querySelectorAll('table').forEach(function(t){
      var hr = t.querySelector('tr'); if (hr && hr.querySelector('th') && t.querySelector('tr[data-pkg]')) hr.appendChild(document.createElement('th'));
    });

    // phone bar: cheapest plan price (after any discount script has run) + the page's own buy text
    if (!rows.length) return;
    var bar = document.createElement('div'); bar.id = 'tlBar';
    var p = document.createElement('div'); p.className = 'p';
    var go = document.createElement('a'); go.href = href; go.textContent = NOW[lang] || NOW.en;
    bar.appendChild(p); bar.appendChild(go); document.body.appendChild(bar); document.body.classList.add('tl-has-bar');
    function price(){
      var best = null, bestTd = null;
      rows.forEach(function(tr){
        var td = tr.querySelector('.price'); if (!td) return;
        var txt = (td.lastChild && td.lastChild.textContent || td.textContent).trim();
        var v = parseFloat(txt.replace(/[^0-9.,]/g, '').replace(/,/g, ''));
        if (v > 0 && (best === null || v < best)) { best = v; bestTd = td; }
      });
      if (!bestTd) return;
      p.textContent = '';
      var was = bestTd.querySelector('.tl-was');
      var now = (bestTd.lastChild && bestTd.lastChild.textContent || '').trim();
      var row = bestTd.closest('tr'), cells = row ? row.querySelectorAll('td') : [];
      var plan = cells.length > 1 ? cells[0].textContent.trim() + ' · ' + cells[1].textContent.trim() : '';
      if (was) { var sEl = document.createElement('s'); sEl.textContent = was.textContent; p.appendChild(sEl); }
      var b = document.createElement('b'); b.textContent = now; p.appendChild(b);
      if (plan) { p.appendChild(document.createElement('br')); p.appendChild(document.createTextNode(plan)); }
      go.href = base + '#buy/' + slug + '/' + row.getAttribute('data-pkg');
    }
    price(); setTimeout(price, 1500); setTimeout(price, 4000);
    var shown = false;
    function onScroll(){
      var r = cta.getBoundingClientRect(), on = r.bottom < 0;
      if (on !== shown) { shown = on; bar.classList.toggle('on', on); }
    }
    window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
  }


  // Shop page: /#buy/<slug>/<package> opens that destination and the plan's checkout straight away
  function shopBuy(){
    var m = location.hash.match(/^#buy\/([a-z-]+)\/([a-z0-9-]+)$/);
    if (!m) return;
    var slug = m[1], pkg = m[2], k = pkg.match(/(\d+)days?-(\d+gb|unlimited)$/);
    location.hash = 'd/' + slug;
    if (!k) return;
    var days = parseInt(k[1], 10), unl = k[2] === 'unlimited', gb = unl ? 0 : parseInt(k[2], 10), tries = 0;
    (function look(){
      if (++tries > 40) return;
      var grid = document.getElementById('pgrid');
      if (unl) { var tabs = document.querySelectorAll('#tabs .tab'); if (tabs.length > 1 && tabs[1].getAttribute('aria-selected') !== 'true') { tabs[1].click(); return setTimeout(look, 150); } }
      var hit = null;
      if (grid) grid.querySelectorAll('.plan').forEach(function(c){
        var g = (c.querySelector('.gb') || {}).textContent || '', d = parseInt((c.querySelector('.dy') || {}).textContent, 10);
        var cg = /\d/.test(g) ? parseInt(g, 10) : 0;
        if (!hit && d === days && cg === gb && !c.querySelector('.extra')) hit = c;
      });
      if (hit) hit.click(); else setTimeout(look, 150);
    })();
  }

  // ---- Trust strip (shop destination view + landing pages) and Official Store / social buttons ----
  var TRUST = ['<a class="tl-star" href="https://shopee.co.id/pthotelmurahtravelindo" target="_blank" rel="noopener"><span class="tl-gold">★</span> 4.8 / 5 on Shopee Mall</a>', 'Works or 100% refund', 'QR code by email within 2 hours', 'Secure checkout by Whop',
    'Indonesian company, run by Hotelmurah.com, Jakarta', 'Questions? <a href="mailto:cs@hotelmurah.com">cs@hotelmurah.com</a>'];
  // Add a store/social by adding an entry here. Empty url = not shown.
  var SHOPEE = 'https://shopee.co.id/pthotelmurahtravelindo';
  var STORES = [
    { name: 'Shopee', label: 'Shopee', pill: 'Mall', sub: 'rate', url: SHOPEE, color: '#EE4D2D', path: 'M15.9414 17.9633c.229-1.879-.981-3.077-4.1758-4.0969-1.548-.528-2.277-1.22-2.26-2.1719.065-1.056 1.048-1.825 2.352-1.85a5.2898 5.2898 0 0 1 2.8838.89c.116.072.197.06.263-.039.09-.145.315-.494.39-.62.051-.081.061-.187-.068-.281-.185-.1369-.704-.4149-.983-.5319a6.4697 6.4697 0 0 0-2.5118-.514c-1.909.008-3.4129 1.215-3.5389 2.826-.082 1.1629.494 2.1078 1.73 2.8278.262.152 1.6799.716 2.2438.892 1.774.552 2.695 1.5419 2.478 2.6969-.197 1.047-1.299 1.7239-2.818 1.7439-1.2039-.046-2.2878-.537-3.1278-1.19l-.141-.11c-.104-.08-.218-.075-.287.03-.05.077-.376.547-.458.67-.077.108-.035.168.045.234.35.293.817.613 1.134.775a6.7097 6.7097 0 0 0 2.8289.727 4.9048 4.9048 0 0 0 2.0759-.354c1.095-.465 1.8029-1.394 1.9449-2.554zM11.9986 1.4009c-2.068 0-3.7539 1.95-3.8329 4.3899h7.6657c-.08-2.44-1.765-4.3899-3.8328-4.3899zm7.8516 22.5981-.08.001-15.7843-.002c-1.074-.04-1.863-.91-1.971-1.991l-.01-.195L1.298 6.2858a.459.459 0 0 1 .45-.494h4.9748C6.8448 2.568 9.1607 0 11.9996 0c2.8388 0 5.1537 2.5689 5.2757 5.7898h4.9678a.459.459 0 0 1 .458.483l-.773 15.5883-.007.131c-.094 1.094-.979 1.9769-2.0709 2.0059z' },
    { name: 'Tokopedia', label: 'Tokopedia', pill: 'Mall', sub: 'toko', url: 'https://www.tokopedia.com/travelindo-by-hotelmurah', color: '#42B549', path: 'M6 8h12l1 13H5L6 8zm3 0V7a3 3 0 0 1 6 0v1h-2V7a1 1 0 0 0-2 0v1H9z' },
    { name: 'Blibli', label: 'Blibli', pill: 'Flagship', sub: 'official', url: 'https://www.blibli.com/merchant/travelindo-flagship-store/TRO-70085', color: '#0095DA', path: 'M6 8h12l1 13H5L6 8zm3 0V7a3 3 0 0 1 6 0v1h-2V7a1 1 0 0 0-2 0v1H9z' },
    // TikTok Shop (Mall): add once the store URL is confirmed. Empty url = not shown.
    { name: 'TikTok Shop', label: 'TikTok Shop', pill: 'Mall', sub: 'official', url: '', color: '#000000', path: 'M6 8h12l1 13H5L6 8zm3 0V7a3 3 0 0 1 6 0v1h-2V7a1 1 0 0 0-2 0v1H9z' },
    { name: 'Instagram', url: 'https://www.instagram.com/travelindo_com/', color: '#E4405F', path: 'M7.0301.084c-1.2768.0602-2.1487.264-2.911.5634-.7888.3075-1.4575.72-2.1228 1.3877-.6652.6677-1.075 1.3368-1.3802 2.127-.2954.7638-.4956 1.6365-.552 2.914-.0564 1.2775-.0689 1.6882-.0626 4.947.0062 3.2586.0206 3.6671.0825 4.9473.061 1.2765.264 2.1482.5635 2.9107.308.7889.72 1.4573 1.388 2.1228.6679.6655 1.3365 1.0743 2.1285 1.38.7632.295 1.6361.4961 2.9134.552 1.2773.056 1.6884.069 4.9462.0627 3.2578-.0062 3.668-.0207 4.9478-.0814 1.28-.0607 2.147-.2652 2.9098-.5633.7889-.3086 1.4578-.72 2.1228-1.3881.665-.6682 1.0745-1.3378 1.3795-2.1284.2957-.7632.4966-1.636.552-2.9124.056-1.2809.0692-1.6898.063-4.948-.0063-3.2583-.021-3.6668-.0817-4.9465-.0607-1.2797-.264-2.1487-.5633-2.9117-.3084-.7889-.72-1.4568-1.3876-2.1228C21.2982 1.33 20.628.9208 19.8378.6165 19.074.321 18.2017.1197 16.9244.0645 15.6471.0093 15.236-.005 11.977.0014 8.718.0076 8.31.0215 7.0301.0839m.1402 21.6932c-1.17-.0509-1.8053-.2453-2.2287-.408-.5606-.216-.96-.4771-1.3819-.895-.422-.4178-.6811-.8186-.9-1.378-.1644-.4234-.3624-1.058-.4171-2.228-.0595-1.2645-.072-1.6442-.079-4.848-.007-3.2037.0053-3.583.0607-4.848.05-1.169.2456-1.805.408-2.2282.216-.5613.4762-.96.895-1.3816.4188-.4217.8184-.6814 1.3783-.9003.423-.1651 1.0575-.3614 2.227-.4171 1.2655-.06 1.6447-.072 4.848-.079 3.2033-.007 3.5835.005 4.8495.0608 1.169.0508 1.8053.2445 2.228.408.5608.216.96.4754 1.3816.895.4217.4194.6816.8176.9005 1.3787.1653.4217.3617 1.056.4169 2.2263.0602 1.2655.0739 1.645.0796 4.848.0058 3.203-.0055 3.5834-.061 4.848-.051 1.17-.245 1.8055-.408 2.2294-.216.5604-.4763.96-.8954 1.3814-.419.4215-.8181.6811-1.3783.9-.4224.1649-1.0577.3617-2.2262.4174-1.2656.0595-1.6448.072-4.8493.079-3.2045.007-3.5825-.006-4.848-.0608M16.953 5.5864A1.44 1.44 0 1 0 18.39 4.144a1.44 1.44 0 0 0-1.437 1.4424M5.8385 12.012c.0067 3.4032 2.7706 6.1557 6.173 6.1493 3.4026-.0065 6.157-2.7701 6.1506-6.1733-.0065-3.4032-2.771-6.1565-6.174-6.1498-3.403.0067-6.156 2.771-6.1496 6.1738M8 12.0077a4 4 0 1 1 4.008 3.9921A3.9996 3.9996 0 0 1 8 12.0077' },
    { name: 'TikTok', url: 'https://www.tiktok.com/@travelindo.official', color: '#000000', path: 'M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z' },
    { name: 'Facebook', url: 'https://www.facebook.com/profile.php?id=61596466533549', color: '#0866FF', path: 'M9.101 23.691v-7.98H6.627v-3.667h2.474v-1.58c0-4.085 1.848-5.978 5.858-5.978.401 0 .955.042 1.468.103a8.68 8.68 0 0 1 1.141.195v3.325a8.623 8.623 0 0 0-.653-.036 26.805 26.805 0 0 0-.733-.009c-.707 0-1.259.096-1.675.309a1.686 1.686 0 0 0-.679.622c-.258.42-.374.995-.374 1.752v1.297h3.919l-.386 2.103-.287 1.564h-3.246v8.245C19.396 23.238 24 18.179 24 12.044c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.628 3.874 10.35 9.101 11.647Z' }
  ];
  function css(t){ var s = document.createElement('style'); s.textContent = t; document.head.appendChild(s); }
  // Indonesia (Bali) plan help: a pick badge on 3 GB / 30 days and a rough data guide under the table
  var HELP = {"badge": {"en": "Our pick for a 1–2 week trip", "id": "Pilihan kami untuk trip 1–2 minggu", "de": "Unsere Empfehlung für 1–2 Wochen Reise", "es": "Nuestra elección para un viaje de 1–2 semanas", "fr": "Notre choix pour un voyage de 1 à 2 semaines", "it": "La nostra scelta per un viaggio di 1–2 settimane", "ja": "1〜2週間の旅行ならこのプラン", "ko": "1~2주 여행에 추천하는 플랜", "zh": "适合1–2周行程的推荐之选"}, "guide": {"en": "Rough guide: maps, WhatsApp and rides use about 0.2–0.5 GB a day. Lots of photos and social media: about 1 GB a day.", "id": "Perkiraan kasar: peta, WhatsApp, dan transportasi online memakai sekitar 0,2–0,5 GB per hari. Banyak foto dan media sosial: sekitar 1 GB per hari.", "de": "Grobe Orientierung: Karten, WhatsApp und Fahrdienste verbrauchen etwa 0,2–0,5 GB pro Tag. Viele Fotos und Social Media: etwa 1 GB pro Tag.", "es": "Guía aproximada: mapas, WhatsApp y transporte con app usan unos 0,2–0,5 GB al día. Muchas fotos y redes sociales: unos 1 GB al día.", "fr": "À titre indicatif : cartes, WhatsApp et VTC utilisent environ 0,2 à 0,5 Go par jour. Beaucoup de photos et de réseaux sociaux : environ 1 Go par jour.", "it": "Indicazione di massima: mappe, WhatsApp e corse con app usano circa 0,2–0,5 GB al giorno. Molte foto e social: circa 1 GB al giorno.", "ja": "目安：地図、WhatsApp、配車アプリは1日あたり約0.2〜0.5GB。写真やSNSをたくさん使う場合は1日約1GBです。", "ko": "대략적인 기준: 지도, WhatsApp, 차량 호출 앱은 하루 약 0.2~0.5GB를 써요. 사진과 SNS를 많이 쓰면 하루 약 1GB예요.", "zh": "大致参考：地图、WhatsApp 和打车软件每天约用 0.2–0.5 GB。大量拍照和使用社交媒体：每天约 1 GB。"}};
  function bali(table){
    if (!table || table.querySelector('.tl-guide')) return table;
    var h = function(k){ return HELP[k][lang] || HELP[k].en; };
    var row = document.querySelector('tr[data-pkg="indotel-30days-3gb"]');
    if (row && row.cells.length) { var b = document.createElement('div'); b.className = 'tl-pick'; b.textContent = h('badge'); row.cells[0].insertBefore(b, row.cells[0].firstChild); }
    var p = document.createElement('p'); p.className = 'tl-guide'; p.textContent = h('guide');
    table.parentNode.insertBefore(p, table.nextSibling); return p;
  }
  function addTrust(after){
    if (!after || (after.nextElementSibling && after.nextElementSibling.className === 'tl-trust')) return;
    var el = document.createElement('ul'); el.className = 'tl-trust';
    TRUST.forEach(function(t, i){ var li = document.createElement('li'); if (i === 0) li.className = 'tl-sr'; li.innerHTML = t; el.appendChild(li); });
    after.parentNode.insertBefore(el, after.nextSibling);
  }
  var SHOP_N = ['Shopee', 'Tokopedia', 'Blibli', 'TikTok Shop'], SOC_N = ['Instagram', 'TikTok', 'Facebook'];
  var SL = {
    en: ['Our official marketplace stores', 'Follow us', 'Paying in Rupiah? Buy on ', ', ', ' or ', '.'],
    id: ['Toko resmi kami di marketplace', 'Ikuti kami', 'Bayar pakai Rupiah? Beli di ', ', ', ' atau ', '.'],
    de: ['Unsere offiziellen Marktplatz-Shops', 'Folgen Sie uns', 'Zahlung in Rupiah? Kaufen Sie bei ', ', ', ' oder ', '.'],
    es: ['Nuestras tiendas oficiales en marketplaces', 'Síguenos', '¿Pagas en rupias? Compra en ', ', ', ' o ', '.'],
    fr: ['Nos boutiques officielles sur les marketplaces', 'Suivez-nous', 'Vous payez en roupies ? Achetez sur ', ', ', ' ou ', '.'],
    it: ['I nostri negozi ufficiali sui marketplace', 'Seguici', 'Paghi in rupie? Acquista su ', ', ', ' o ', '.'],
    ja: ['公式マーケットプレイスストア', 'フォローする', 'ルピアでお支払いなら ', '、', '、または ', 'でどうぞ。'],
    ko: ['공식 마켓플레이스 스토어', '팔로우하기', '루피아로 결제하시나요? ', ', ', ' 또는 ', '에서 구매하세요.'],
    zh: ['我们的官方市场店铺', '关注我们', '用印尼盾支付？请在 ', '、', ' 或 ', ' 购买。']
  };
  var SUB = {
    en: {official: 'Official store', toko: '5.0 / 5', rate: '4.8 / 5'},
    id: {official: 'Toko resmi', toko: '5.0 / 5', rate: '4.8 / 5'},
    de: {official: 'Offizieller Shop', toko: '5.0 / 5', rate: '4.8 / 5'},
    es: {official: 'Tienda oficial', toko: '5.0 / 5', rate: '4.8 / 5'},
    fr: {official: 'Boutique officielle', toko: '5.0 / 5', rate: '4.8 / 5'},
    it: {official: 'Negozio ufficiale', toko: '5.0 / 5', rate: '4.8 / 5'},
    ja: {official: '公式ストア', toko: '5.0 / 5', rate: '4.8 / 5'},
    ko: {official: '공식 스토어', toko: '5.0 / 5', rate: '4.8 / 5'},
    zh: {official: '官方店铺', toko: '5.0 / 5', rate: '4.8 / 5'}
  };
  function stores(){
    if (document.getElementById('tlStore')) return;
    var T = SL[lang] || SL.en, by = {};
    STORES.forEach(function(s){ if (s.url) by[s.name] = s; });
    var box = document.createElement('div'); box.id = 'tlStore';
    function group(title, names){
      var list = names.map(function(n){ return by[n]; }).filter(Boolean);
      if (!list.length) return;
      var h = document.createElement('div'); h.className = 'h'; h.textContent = title; box.appendChild(h);
      var row = document.createElement('div'); row.className = names === SOC_N ? 'r s' : 'r';
      var soc = names === SOC_N;
      list.forEach(function(s){
        var a = document.createElement('a'); a.className = soc ? 'tl-sp' : 'tl-sb'; a.href = s.url; a.target = '_blank'; a.rel = 'noopener'; a.style.setProperty('--c', s.color === '#000000' ? '#25F4EE' : s.color);
        var ic = '<svg width="' + (soc ? 16 : 22) + '" height="' + (soc ? 16 : 22) + '" viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path d="' + s.path + '"/></svg>';
        if (soc) { a.innerHTML = ic; a.appendChild(document.createTextNode(s.name)); }
        else {
          var su = (SUB[lang] || SUB.en), st = (s.sub === 'rate' ? '\u2605 ' : s.sub === 'toko' ? '\u2605 ' : '') + su[s.sub];
          a.setAttribute('aria-label', s.label + (s.pill ? ' ' + s.pill : '') + ', ' + st);
          a.innerHTML = '<span class="ch" style="color:' + s.color + '">' + ic + '</span><span class="tx"><b></b><small></small></span>';
          var b = a.querySelector('b'); b.appendChild(document.createTextNode(s.label));
          if (s.pill) { var p = document.createElement('i'); p.textContent = s.pill; p.style.background = s.color; b.appendChild(p); }
          a.querySelector('small').textContent = st;
        }
        row.appendChild(a);
      });
      box.appendChild(row);
    }
    group(T[0], SHOP_N); group(T[1], SOC_N);
    if (!box.firstChild) return;
    var n = document.createElement('p'); n.className = 'n';
    n.appendChild(document.createTextNode(T[2]));
    var N = SHOP_N.filter(function(k){ return by[k]; });
    N.forEach(function(k, i){
      if (i) n.appendChild(document.createTextNode(i === N.length - 1 ? T[4] : T[3]));
      var l = document.createElement('a'); l.href = by[k].url; l.target = '_blank'; l.rel = 'noopener'; l.textContent = by[k].label + (by[k].pill ? ' ' + by[k].pill : ''); n.appendChild(l);
    });
    n.appendChild(document.createTextNode(T[5])); box.appendChild(n);
    var f = document.querySelector('footer'), w = f && (f.querySelector('.wrap') || f);
    if (w) w.insertBefore(box, w.firstChild); else document.body.appendChild(box);
  }
  function extras(){
    var ck = "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000' stroke-width='3.2'%3E%3Cpath d='M5 12l5 5L20 7'/%3E%3C/svg%3E\") center/contain no-repeat";
    css('.tl-trust{list-style:none;margin:14px 0 0;padding:0;display:flex;flex-wrap:wrap;gap:6px 18px;font-size:13px;line-height:1.4;color:var(--muted,#B7BBD8)}' +
      '.tl-trust li{display:flex;align-items:flex-start;gap:6px}.tl-trust li:before{content:"";flex:none;width:14px;height:14px;margin-top:2px;background:var(--good,#6CE9A6);-webkit-mask:' + ck + ';mask:' + ck + '}' +
      '.tl-trust a{color:inherit;text-decoration:underline}.tl-trust li.tl-sr:before{display:none}.tl-trust .tl-gold{color:#F5A623;font-size:15px;line-height:1}.tl-trust li.tl-sr a{font-weight:700;color:var(--ink,inherit)}' +
      '.tl-pick{display:block;width:max-content;max-width:100%;margin:0 0 4px;font-size:10.5px;font-weight:700;line-height:1.25;color:#fff;background:var(--good,#067647);border-radius:8px;padding:3px 7px}.tl-guide{margin:12px 0 0;font-size:14px;line-height:1.5;color:var(--muted,#B7BBD8)}' +
      '#tlStore{margin:0 0 28px;padding-bottom:26px;border-bottom:1px solid rgba(255,255,255,.12);color:#fff}#tlStore .h{font-weight:700;font-size:18px;color:#fff;margin-bottom:14px}#tlStore .r+.h{margin-top:24px}' +
      '#tlStore .r{display:flex;flex-wrap:wrap;gap:12px}' +
      '#tlStore a.tl-sb{display:flex;align-items:center;gap:12px;min-width:200px;box-sizing:border-box;padding:12px 16px;margin:0;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.12);border-radius:14px;color:#fff;text-decoration:none;transition:transform .18s,border-color .18s,box-shadow .18s,background .18s}' +
      '#tlStore a.tl-sb:hover,#tlStore a.tl-sb:focus-visible{transform:translateY(-2px);background:rgba(255,255,255,.09);border-color:var(--c);box-shadow:0 6px 22px -6px var(--c);outline:none}' +
      '#tlStore .ch{flex:none;width:36px;height:36px;border-radius:10px;background:#fff;display:flex;align-items:center;justify-content:center}' +
      '#tlStore .tx{display:flex;flex-direction:column;gap:2px;min-width:0}#tlStore .tx b{display:flex;align-items:center;gap:7px;font-size:15px;font-weight:700;color:#fff;line-height:1.2}' +
      '#tlStore .tx b i{font-style:normal;font-size:10.5px;font-weight:800;letter-spacing:.02em;text-transform:uppercase;color:#fff;border-radius:6px;padding:2px 6px;line-height:1.3}#tlStore .tx small{font-size:12.5px;color:#B7BBD8;line-height:1.3}' +
      '#tlStore a.tl-sp{display:inline-flex;align-items:center;gap:8px;padding:8px 14px;margin:0;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.12);border-radius:999px;color:#fff;font-size:14px;font-weight:600;text-decoration:none;transition:transform .18s,border-color .18s,box-shadow .18s}' +
      '#tlStore a.tl-sp svg{color:var(--c)}#tlStore a.tl-sp:hover,#tlStore a.tl-sp:focus-visible{transform:translateY(-2px);border-color:var(--c);box-shadow:0 6px 18px -6px var(--c);outline:none}' +
      '@media(max-width:600px){#tlStore .h+.r:not(.s){display:grid;grid-template-columns:1fr}#tlStore .r.s{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}#tlStore a.tl-sp{justify-content:center;padding:9px 6px;font-size:13px;gap:6px}}' +
      '@media(prefers-reduced-motion:reduce){#tlStore a{transition:none!important;transform:none!important}}' +
      '#tlStore .n{margin:12px 0 0;font-size:13px;color:#C7CCEE}#tlStore .n a{color:#fff;margin:0;font-size:13px;text-decoration:underline}');
    addTrust(document.getElementById('planGuide') || document.getElementById('pgrid'));
    var t = document.querySelector('tr[data-pkg]'); t = t && t.closest('.tablewrap');
    if (t) { var cta = document.querySelector('a.cta[href*="#d/indonesia"]'); addTrust(cta ? bali(t) : t); }
    stores();
  }

  // ---- Floating "Questions? DM us" button (Instagram DM) + FAQ-end line ----
  var DM = {
    en: ['Questions? DM us', 'DM us'], id: ['Ada pertanyaan? DM kami', 'DM kami'], de: ['Fragen? DM an uns', 'DM an uns'],
    es: ['¿Dudas? Escríbenos', 'Escríbenos'], fr: ['Questions ? Écrivez-nous', 'Écrivez-nous'], it: ['Domande? Scrivici in DM', 'Scrivici'],
    ja: ['ご質問はDMへ', 'DM'], ko: ['궁금한 점은 DM으로', 'DM 보내기'], zh: ['有问题？私信我们', '私信我们']
  };
  var FAQLINE = {
    en: ['Still have a question? Send us a DM on ', ' or email ', '.'], id: ['Masih ada pertanyaan? Kirim DM ke kami di ', ' atau email ', '.'],
    de: ['Noch eine Frage? Schreiben Sie uns eine DM auf ', ' oder per E-Mail an ', '.'], es: ['¿Todavía tienes dudas? Envíanos un DM en ', ' o escribe a ', '.'],
    fr: ['Une autre question ? Envoyez-nous un DM sur ', ' ou écrivez à ', '.'], it: ['Hai ancora domande? Mandaci un DM su ', ' oppure scrivi a ', '.'],
    ja: ['まだご不明な点がありますか？', ' のDM、または ', ' までご連絡ください。'], ko: ['아직 궁금한 점이 있나요? ', '으로 DM을 보내거나 ', ' 으로 이메일을 보내 주세요.'],
    zh: ['还有问题吗？请在 ', ' 私信我们，或发送邮件至 ', '。']
  };
  var IG_URL = 'https://ig.me/m/travelindo_com', MAIL = 'cs@hotelmurah.com';
  function igPath(){ for (var i = 0; i < STORES.length; i++) if (STORES[i].name === 'Instagram') return STORES[i].path; return ''; }
  function dmButton(){
    if (document.getElementById('tlDm')) return;
    css('#tlDm{position:fixed;right:14px;bottom:calc(14px + env(safe-area-inset-bottom));z-index:2147481000;display:inline-flex;align-items:center;gap:8px;height:42px;box-sizing:border-box;padding:0 16px 0 12px;' +
      'border-radius:999px;background:var(--surface,#FBFAFD);color:var(--ink,#15172B)!important;border:1px solid var(--border,#DAD8E6);box-shadow:0 6px 20px rgba(15,12,43,.22);' +
      'font:700 14px/1 "Plus Jakarta Sans",system-ui,sans-serif;text-decoration:none!important;transition:bottom .25s,opacity .2s}' +
      '#tlDm:hover{filter:brightness(.97)}#tlDm svg{flex:none;color:#E4405F}#tlDm .s{display:none}#tlDm.hide{opacity:0;pointer-events:none}' +
      'body:has(dialog[open]) #tlDm{display:none}' +
      '@media(max-width:759px){#tlDm{height:38px;padding:0 13px 0 10px;font-size:13px;right:10px;bottom:calc(10px + env(safe-area-inset-bottom))}#tlDm .l{display:none}#tlDm .s{display:inline}' +
      '#tlBar.on ~ #tlDm{bottom:calc(88px + env(safe-area-inset-bottom))}}' +
      '.tl-faqmore{margin:22px 0 0;font-size:15px;line-height:1.5;color:var(--muted,#4A4E68)}.tl-faqmore a{color:var(--link,inherit);text-decoration:underline;font-weight:600}');
    var t = DM[lang] || DM.en;
    var a = document.createElement('a'); a.id = 'tlDm'; a.href = IG_URL; a.target = '_blank'; a.rel = 'noopener'; a.setAttribute('aria-label', 'Instagram: ' + t[0]);
    a.innerHTML = '<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path d="' + igPath() + '"/></svg><span class="l"></span><span class="s"></span>';
    a.querySelector('.l').textContent = t[0]; a.querySelector('.s').textContent = t[1];
    document.body.appendChild(a);
    // step aside while it would sit on top of a Buy button
    var busy = false;
    function check(){
      busy = false;
      var r = a.getBoundingClientRect(), hit = false, els = document.querySelectorAll('a.tl-b,.plan .buy,#tlBar a');
      for (var i = 0; i < els.length && !hit; i++) {
        var b = els[i].getBoundingClientRect();
        if (b.width && b.bottom > r.top - 6 && b.top < r.bottom + 6 && b.right > r.left - 6 && b.left < r.right + 6) hit = true;
      }
      a.classList.toggle('hide', hit);
    }
    function sched(){ if (!busy) { busy = true; requestAnimationFrame(check); } }
    window.addEventListener('scroll', sched, { passive: true }); window.addEventListener('resize', sched); setInterval(sched, 700); sched();
  }
  function faqLine(){
    if (document.querySelector('.tl-faqmore')) return;
    var host = document.querySelector('#faq .faq-groups') || document.getElementById('faq');
    if (!host) { var d = document.querySelectorAll('details'); host = d.length ? d[d.length - 1].parentNode : null; }
    if (!host) return;
    var f = FAQLINE[lang] || FAQLINE.en, p = document.createElement('p'); p.className = 'tl-faqmore';
    var ig = document.createElement('a'); ig.href = IG_URL; ig.target = '_blank'; ig.rel = 'noopener'; ig.textContent = 'Instagram (@travelindo_com)';
    var ml = document.createElement('a'); ml.href = 'mailto:' + MAIL; ml.textContent = MAIL;
    p.appendChild(document.createTextNode(f[0])); p.appendChild(ig); p.appendChild(document.createTextNode(f[1])); p.appendChild(ml); p.appendChild(document.createTextNode(f[2]));
    host.parentNode.insertBefore(p, host.nextSibling);
  }

  function start(){
    fixNets();
    landing();
    extras();
    dmButton(); faqLine();
    if (document.getElementById('pgrid')) { shopBuy(); window.addEventListener('hashchange', shopBuy); }
    try { new MutationObserver(function(ms){ ms.forEach(function(m){ m.addedNodes.forEach(function(n){ if (n.nodeType === 1) fixNets(n); else if (n.nodeType === 3 && n.parentNode) fixNets(n.parentNode); }); }); })
      .observe(document.body, { childList: true, subtree: true }); } catch (e) {}
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
