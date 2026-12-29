/* Travelindo: "How much data do I need?" helper. Uses only the published data guide.
   Prices are never written here: they are copied from the page's own plan table, after currency and discount scripts have run. */
(function(){
  var TRIPS = [['week', 'Up to a week'], ['two', 'Two weeks'], ['month', 'A month or more']];
  var USES = [['light', 'Maps, chat and social'], ['heavy', 'Streaming or video calls'], ['hotspot', 'Laptop hotspot / remote work']];
  function fixed(gb, note){ return { id: 'indotel-30days-' + gb + 'gb', name: gb + ' GB · 30 days', note: note }; }
  function unl(days){ return { id: 'indotel-' + days + 'days-unlimited', name: 'Unlimited · ' + days + ' days', unl: true }; }
  var PICK = {
    week: { light: fixed(5), heavy: fixed(10), hotspot: unl(7) },
    two: { light: fixed(10), heavy: fixed(20, 'You could also choose Unlimited.'), hotspot: unl(15) },
    month: { light: fixed(20, '10 GB can do if you mostly use maps and chat.'), heavy: unl(30), hotspot: unl(30) }
  };
  function el(tag, cls, text){ var e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; }

  function init(box){
    var sel = { trip: null, use: null };
    box.className = 'tlx-card';
    box.appendChild(el('h3', null, 'Find your plan in two taps'));
    function group(key, label, list){
      box.appendChild(el('p', 'tlx-q', label));
      var row = el('div', 'tlx-btns'); row.setAttribute('role', 'group'); row.setAttribute('aria-label', label);
      list.forEach(function(o){
        var b = el('button', 'tlx-btn', o[1]); b.type = 'button'; b.setAttribute('aria-pressed', 'false');
        b.addEventListener('click', function(){
          sel[key] = o[0];
          row.querySelectorAll('button').forEach(function(x){ x.setAttribute('aria-pressed', String(x === b)); });
          render();
        });
        row.appendChild(b);
      });
      box.appendChild(row);
    }
    group('trip', 'How long is your trip?', TRIPS);
    group('use', 'What will you mostly do?', USES);
    var out = el('div', 'tlx-result'); out.setAttribute('aria-live', 'polite'); box.appendChild(out);
    var price = null, go = null, pick = null;

    function syncPrice(){
      if (!pick || !price) return;
      var row = document.querySelector('tr[data-pkg="' + pick.id + '"]');
      var td = row && row.style.display !== 'none' ? row.querySelector('td.price') : null;
      var html = td ? td.innerHTML : '';
      if (price.innerHTML !== html) price.innerHTML = html;
      price.classList.toggle('tlx-sale', !!(td && td.classList.contains('tl-disc')));
      price.hidden = !td;
      // open the checkout for this exact plan (same link the table's Buy button uses)
      go.href = td ? '/#buy/indonesia/' + pick.id : '/#d/indonesia';
      go.textContent = td ? 'Get this plan' : 'See plans';
    }
    function render(){
      if (!sel.trip || !sel.use) return;
      pick = PICK[sel.trip][sel.use];
      var hasTable = !!document.querySelector('tr[data-pkg]');
      out.textContent = '';
      out.appendChild(el('p', 'tlx-title', pick.name));
      price = go = null;
      if (hasTable) { price = el('p', 'tlx-price'); out.appendChild(price); }
      if (pick.note) out.appendChild(el('p', null, pick.note));
      if (sel.trip === 'month') out.appendChild(el('p', 'tlx-small', 'This plan lasts 30 days.'));
      if (pick.unl) out.appendChild(el('p', 'tlx-small', 'Unlimited gives 3 GB of high-speed data per day, then 1 Mbps for the rest of that day (fair use). Hotspot is allowed and counts toward the 3 GB.'));
      if (sel.use === 'hotspot') out.appendChild(el('p', 'tlx-small', 'Laptops can use a lot of data, so check your plan size first.'));
      var a = el('a', 'cta', 'See price'); a.href = '/esim/indonesia/';
      out.appendChild(a);
      if (hasTable) { go = a; syncPrice(); }
      out.appendChild(el('p', 'tlx-small', 'This is a guide, not a promise. Real use depends on your apps.'));
    }
    var t = document.querySelector('tr[data-pkg]'); t = t && t.closest('table');
    if (t && window.MutationObserver) new MutationObserver(syncPrice).observe(t, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['style', 'class'] });
  }
  document.querySelectorAll('[data-tlx-plan]').forEach(init);
})();
