/* Travelindo verified buyer review form. */
var REVIEW_ENDPOINT = '/api/review'; // POST JSON. Empty string keeps the form closed.
(function () {
  var $ = function (id) { return document.getElementById(id); };
  var q = new URLSearchParams(location.search);
  var order = (q.get('o') || '').trim().slice(0, 80), plan = (q.get('p') || '').trim().slice(0, 120), token = (q.get('t') || '').trim().slice(0, 80);
  if (!order || !token || !REVIEW_ENDPOINT) { $('nolink').hidden = false; return; } // form stays closed until the review backend is connected
  $('form').hidden = false;
  $('badgeTxt').textContent = 'Verified purchase' + (plan ? ': ' + plan : '');
  var stars = 0, box = $('stars'), btns = [];
  function paint() {
    btns.forEach(function (b, i) {
      b.className = i < stars ? 'on' : '';
      b.setAttribute('aria-checked', String(i + 1 === stars));
      b.tabIndex = (stars ? i + 1 === stars : i === 0) ? 0 : -1;
    });
  }
  function pick(n) { stars = n; $('starErr').hidden = true; paint(); }
  for (var i = 1; i <= 5; i++) (function (n) {
    var b = document.createElement('button');
    b.type = 'button'; b.textContent = '★'; b.setAttribute('role', 'radio');
    b.setAttribute('aria-label', n + (n === 1 ? ' star' : ' stars'));
    b.onclick = function () { pick(n); };
    b.onkeydown = function (e) {
      var k = e.key, m = null;
      if (k === 'ArrowRight' || k === 'ArrowUp') m = Math.min(5, (stars || 0) + 1);
      else if (k === 'ArrowLeft' || k === 'ArrowDown') m = Math.max(1, (stars || 2) - 1);
      if (m) { e.preventDefault(); pick(m); btns[m - 1].focus(); }
    };
    box.appendChild(b); btns.push(b);
  })(i);
  paint();
  $('text').addEventListener('input', function () { $('cnt').textContent = this.value.length; });
  $('form').addEventListener('submit', function (e) {
    e.preventDefault();
    if (!stars) { $('starErr').hidden = false; btns[0].focus(); return; }
    if ($('website').value) { $('form').hidden = true; $('done').hidden = false; return; } // honeypot: pretend success
    var data = {
      order: order, token: token, hp: $('website').value, stars: stars, text: $('text').value.trim().slice(0, 600), used_in: $('used').value,
      first_name: $('fn').value.trim(), country: $('ct').value.trim(), show_name: $('show').checked,
      page_lang: (document.documentElement.lang || 'en').slice(0, 2), ts: new Date().toISOString()
    };
    var btn = $('send'); btn.disabled = true; $('sendErr').hidden = true;
    function ok() { $('form').hidden = true; $('done').hidden = false; window.scrollTo(0, 0); }
    function fail(msg) { btn.disabled = false; $('sendErr').textContent = msg || 'Sorry, we could not send your review. Please try again, or email cs@hotelmurah.com.'; $('sendErr').hidden = false; }
    if (!REVIEW_ENDPOINT) { setTimeout(ok, 600); return; }
    fetch(REVIEW_ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) })
      .then(function (r) { if (r.ok) ok(); else if (r.status === 409) fail('Thanks \u2014 we already have your review for this order.'); else fail(); }, function () { fail(); });
  });
})();
