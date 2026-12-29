/* Travelindo: extra block on the thank-you panel (#coDone), shown under the QR code and install steps. */
(function(){
  var SITE = 'https://travelindoesim.com';
  var css = '.tlx-next{border:1px solid var(--border);border-radius:16px;padding:16px;margin:14px 0;background:var(--surface);text-align:left}' +
    '.tlx-next h4{margin:0 0 10px;font-size:17px}.tlx-next ol{margin:0 0 10px;padding-left:20px}.tlx-next li{margin:6px 0}' +
    '.tlx-next p{margin:8px 0}.tlx-next .tlx-share{display:flex;justify-content:center;margin:12px 0;white-space:normal;height:auto;text-align:center;text-decoration:none}' +
    '.tlx-after{border-top:1px solid var(--border);padding-top:10px}.tlx-after small{display:block;color:var(--muted);font-size:13px}';
  var box = null;
  function el(t, c, x){ var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function link(href, text, cls){ var a = el('a', cls, text); a.href = href; a.target = '_blank'; a.rel = 'noopener'; return a; }
  function tr(s){ return window.TL && window.TL.tr ? window.TL.tr(s) : s; }
  function step(ol, head, text){ var li = el('li'); li.appendChild(el('b', null, head)); li.appendChild(document.createTextNode(' ')); li.appendChild(el('span', null, text)); ol.appendChild(li); }
  function hide(){ if (box) { box.remove(); box = null; } }
  function show(sel){
    var after = document.getElementById('doneNote'); if (!after) return;
    hide();
    if (!document.getElementById('tlx-next-css')) { var st = el('style', null, css); st.id = 'tlx-next-css'; document.head.appendChild(st); }
    var indo = !!(sel && sel.d && sel.d.slug === 'indonesia');
    var guide = (window.TL_LANG === 'id' ? '/id' : '') + '/guide/install-esim-';
    box = el('section', 'tlx-next');
    box.appendChild(el('h4', null, 'Install it now, at home'));
    var ol = el('ol');
    step(ol, 'Check:', 'dial *#06#. If you see an EID, your phone takes eSIMs. It must be unlocked too.');
    step(ol, 'Install at home:', 'when you have your QR code, scan it on your home Wi-Fi.');
    step(ol, 'Switch on when you land:', 'turn on the eSIM line, with data roaming on for that line.');
    box.appendChild(ol);
    var g = el('p'); g.appendChild(el('span', null, 'Install guides:')); g.appendChild(document.createTextNode(' '));
    g.appendChild(link(guide + 'iphone/', 'iPhone')); g.appendChild(document.createTextNode(' \u00b7 ')); g.appendChild(link(guide + 'android/', 'Android'));
    box.appendChild(g);
    box.appendChild(el('p', null, 'Plan days usually start when the eSIM first connects at your destination, so installing now doesn\u2019t normally use them up.'));

    var url = SITE + (indo ? '/media/bali-preflight-checklist.pdf' : '/land-ready/');
    var text = tr(indo ? 'Before our trip: the Land-Ready checklist for Bali.' : 'Before our trip: check your phone and install your eSIM at home.');
    var share = link('https://wa.me/?text=' + encodeURIComponent(text + ' ' + url),
      indo ? 'Send the pre-flight checklist to your travel group' : 'Send the Land-Ready steps to your travel group', 'btn ghost tlx-share');
    share.setAttribute('data-tlx-share', url); share.setAttribute('data-text', text);
    if (window.tlShareBind) window.tlShareBind(share);
    box.appendChild(share);

    var p = el('p', 'tlx-after');
    p.appendChild(link('/review/', 'After your trip, tell us how it went'));
    p.appendChild(el('small', null, 'Please wait until after your trip. You will need the \u201cRate your eSIM\u201d button in our thank-you email.'));
    box.appendChild(p);
    after.parentNode.insertBefore(box, after.nextSibling);
  }
  window.tlThanks = { show: show, hide: hide };
})();
