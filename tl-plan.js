/* Travelindo: "How much data do I need?" helper. Uses only the published data guide.
   Prices are never written here: they are copied from the page's own plan table, after currency and discount scripts have run.
   Language comes from <html lang>. Per page: data-pkg-prefix, data-slug and data-unl (ending of the Unlimited plan ids);
   without them: Bali & Indonesia. */
(function(){
  var STR = {
    en: { head: 'Find your plan in two taps', qTrip: 'How long is your trip?', trips: ['Up to a week', 'Two weeks', 'A month or more'],
      qUse: 'What will you mostly do?', uses: ['Maps, chat and social', 'Streaming or video calls', 'Laptop hotspot / remote work'],
      gb: '{n} GB · 30 days', unl: 'Unlimited · {n} days', orUnl: 'You could also choose Unlimited.', tenOk: '10 GB can do if you mostly use maps and chat.',
      lasts: 'This plan lasts 30 days.', fair: 'Unlimited gives 3 GB of high-speed data per day, then 1 Mbps for the rest of that day (fair use). Hotspot is allowed and counts toward the 3 GB.',
      laptop: 'Laptops can use a lot of data, so check your plan size first.', note: 'This is a guide, not a promise. Real use depends on your apps.',
      get: 'Get this plan', plans: 'See plans', price: 'See price' },
    fr: { head: 'Trouvez votre forfait en deux clics', qTrip: 'Combien de temps dure votre voyage ?', trips: ['Jusqu’à une semaine', 'Deux semaines', 'Un mois ou plus'],
      qUse: 'Que ferez-vous surtout ?', uses: ['Cartes, messagerie et réseaux sociaux', 'Streaming ou appels vidéo', 'Partage avec un ordinateur / télétravail'],
      gb: '{n} GB · 30 jours', unl: 'Illimité · {n} jours', orUnl: 'Vous pouvez aussi choisir l’illimité.', tenOk: '10 GB peuvent suffire si vous utilisez surtout les cartes et la messagerie.',
      lasts: 'Ce forfait dure 30 jours.', fair: 'L’illimité donne 3 GB à haut débit par jour, puis 1 Mbps jusqu’à la fin de la journée (usage raisonnable). Le partage de connexion est autorisé et compte dans les 3 GB.',
      laptop: 'Un ordinateur peut consommer beaucoup de données : vérifiez d’abord la taille du forfait.', note: 'C’est un repère, pas une promesse. La consommation réelle dépend de vos applis.',
      get: 'Choisir ce forfait', plans: 'Voir les forfaits', price: 'Voir le prix' },
    de: { head: 'Finde deinen Tarif mit zwei Klicks', qTrip: 'Wie lange dauert deine Reise?', trips: ['Bis zu einer Woche', 'Zwei Wochen', 'Einen Monat oder länger'],
      qUse: 'Was machst du hauptsächlich?', uses: ['Karten, Chats und Social Media', 'Streaming oder Videoanrufe', 'Laptop-Hotspot / Remote-Arbeit'],
      gb: '{n} GB · 30 Tage', unl: 'Unlimited · {n} Tage', orUnl: 'Du kannst auch Unlimited wählen.', tenOk: '10 GB können reichen, wenn du vor allem Karten und Chats nutzt.',
      lasts: 'Dieser Tarif gilt 30 Tage.', fair: 'Unlimited bietet 3 GB Highspeed-Daten pro Tag, danach 1 Mbit/s für den Rest des Tages (Fair Use). Hotspot ist erlaubt und zählt zu den 3 GB.',
      laptop: 'Laptops können viele Daten verbrauchen, prüfe also zuerst die Tarifgröße.', note: 'Das ist eine Orientierung, kein Versprechen. Der Verbrauch hängt von deinen Apps ab.',
      get: 'Diesen Tarif wählen', plans: 'Tarife ansehen', price: 'Preis ansehen' },
    es: { head: 'Encuentra tu plan en dos toques', qTrip: '¿Cuánto dura tu viaje?', trips: ['Hasta una semana', 'Dos semanas', 'Un mes o más'],
      qUse: '¿Qué harás sobre todo?', uses: ['Mapas, chat y redes sociales', 'Streaming o videollamadas', 'Compartir con un portátil / teletrabajo'],
      gb: '{n} GB · 30 días', unl: 'Unlimited · {n} días', orUnl: 'También puedes elegir Unlimited.', tenOk: '10 GB pueden bastar si usas sobre todo mapas y chat.',
      lasts: 'Este plan dura 30 días.', fair: 'Unlimited ofrece 3 GB a alta velocidad al día y después 1 Mbps el resto de ese día (uso razonable). Se permite compartir internet y cuenta dentro de los 3 GB.',
      laptop: 'Un portátil puede gastar muchos datos, así que revisa antes el tamaño del plan.', note: 'Es una guía, no una promesa. El consumo real depende de tus apps.',
      get: 'Elegir este plan', plans: 'Ver planes', price: 'Ver precio' },
    ko: { head: '두 번만 누르면 요금제 찾기', qTrip: '여행 기간이 얼마나 되나요?', trips: ['일주일 이내', '2주', '한 달 이상'],
      qUse: '주로 무엇을 하시나요?', uses: ['지도·메신저·SNS', '스트리밍·화상 통화', '노트북 핫스팟·원격 근무'],
      gb: '{n}GB · 30일', unl: '무제한 · {n}일', orUnl: '무제한 요금제를 골라도 돼요.', tenOk: '지도와 메신저 위주라면 10GB로도 괜찮아요.',
      lasts: '이 요금제는 30일 동안 사용할 수 있어요.', fair: '무제한 요금제는 하루 3GB까지 고속 데이터를 쓰고, 그날 남은 시간에는 1Mbps로 이용해요(공정 사용). 핫스팟은 사용할 수 있고 3GB에 포함돼요.',
      laptop: '노트북은 데이터를 많이 쓸 수 있으니 요금제 용량을 먼저 확인하세요.', note: '참고용이에요. 실제 사용량은 앱에 따라 달라요.',
      get: '이 요금제 선택', plans: '요금제 보기', price: '가격 보기' },
    nl: { head: 'Vind je abonnement in twee tikken', qTrip: 'Hoe lang duurt je reis?', trips: ['Tot een week', 'Twee weken', 'Een maand of langer'],
      qUse: 'Wat ga je vooral doen?', uses: ['Kaarten, chat en social media', 'Streamen of videobellen', 'Hotspot voor laptop / werken op afstand'],
      gb: '{n} GB · 30 dagen', unl: 'Onbeperkt · {n} dagen', orUnl: 'Je kunt ook Onbeperkt kiezen.', tenOk: '10 GB kan genoeg zijn als je vooral kaarten en chat gebruikt.',
      lasts: 'Dit abonnement is 30 dagen geldig.', fair: 'Onbeperkt geeft 3 GB snelle data per dag, daarna 1 Mbps voor de rest van die dag (redelijk gebruik). Hotspot is toegestaan en telt mee voor de 3 GB.',
      laptop: 'Een laptop kan veel data gebruiken, check dus eerst de grootte van je abonnement.', note: 'Dit is een richtlijn, geen belofte. Je echte verbruik hangt af van je apps.',
      get: 'Kies dit abonnement', plans: 'Bekijk abonnementen', price: 'Bekijk prijs' }
  };
  var t = STR[(document.documentElement.lang || 'en').slice(0, 2).toLowerCase()] || STR.en;
  var TRIPS = ['week', 'two', 'month'], USES = ['light', 'heavy', 'hotspot'];
  // the published guide (same table on every page that has this helper): [GB] or ['u', days]
  var PICK = {
    week: { light: [5], heavy: [10], hotspot: ['u', 7] },
    two: { light: [10], heavy: [20, 'orUnl'], hotspot: ['u', 15] },
    month: { light: [20, 'tenOk'], heavy: ['u', 30], hotspot: ['u', 30] }
  };
  function el(tag, cls, text){ var e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; }
  function track(name, params){ try { if (window.tlTrackCustom) window.tlTrackCustom(name, params); } catch (e) {} }

  function init(box){
    var sel = { trip: null, use: null };
    var prefix = box.getAttribute('data-pkg-prefix') || 'indotel', slug = box.getAttribute('data-slug') || 'indonesia', unlEnd = box.getAttribute('data-unl') || 'unlimited';
    var cta = document.querySelector('a.cta[href*="#d/"]'), base = cta ? cta.getAttribute('href').split('#')[0] : '/';
    var sentPick = null, sentGet = null;
    box.className = 'tlx-card';
    box.appendChild(el('h3', null, t.head));
    function group(key, label, ids, names){
      box.appendChild(el('p', 'tlx-q', label));
      var row = el('div', 'tlx-btns'); row.setAttribute('role', 'group'); row.setAttribute('aria-label', label);
      ids.forEach(function(id, i){
        var b = el('button', 'tlx-btn', names[i]); b.type = 'button'; b.setAttribute('aria-pressed', 'false');
        b.addEventListener('click', function(){
          sel[key] = id;
          row.querySelectorAll('button').forEach(function(x){ x.setAttribute('aria-pressed', String(x === b)); });
          render();
        });
        row.appendChild(b);
      });
      box.appendChild(row);
    }
    group('trip', t.qTrip, TRIPS, t.trips);
    group('use', t.qUse, USES, t.uses);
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
      go.href = td ? base + '#buy/' + slug + '/' + pick.id : base + '#d/' + slug;
      go.textContent = td ? t.get : t.plans;
    }
    function render(){
      if (!sel.trip || !sel.use) return;
      var p = PICK[sel.trip][sel.use], unl = p[0] === 'u';
      pick = { id: prefix + '-' + (unl ? p[1] + 'days-' + unlEnd : '30days-' + p[0] + 'gb'), name: (unl ? t.unl : t.gb).replace('{n}', unl ? p[1] : p[0]), unl: unl };
      var hasTable = !!document.querySelector('tr[data-pkg]');
      out.textContent = '';
      out.appendChild(el('p', 'tlx-title', pick.name));
      price = go = null;
      if (hasTable) { price = el('p', 'tlx-price'); out.appendChild(price); }
      if (!unl && p[1]) out.appendChild(el('p', null, t[p[1]]));
      if (sel.trip === 'month') out.appendChild(el('p', 'tlx-small', t.lasts));
      if (unl) out.appendChild(el('p', 'tlx-small', t.fair));
      if (sel.use === 'hotspot') out.appendChild(el('p', 'tlx-small', t.laptop));
      var a = el('a', 'cta', t.price); a.href = '/esim/indonesia/';
      var id = pick.id;
      a.addEventListener('click', function(){ if (sentGet === id) return; sentGet = id; track('LR_GetPlan', { plan: id, page: location.pathname }); });
      out.appendChild(a);
      if (hasTable) { go = a; syncPrice(); }
      out.appendChild(el('p', 'tlx-small', t.note));
      var key = sel.trip + '|' + sel.use;
      if (key !== sentPick) { sentPick = key; sentGet = null; track('LR_PlanFinder', { trip: sel.trip, use: sel.use, plan: id, page: location.pathname }); }
    }
    var tr = document.querySelector('tr[data-pkg]'), table = tr && tr.closest('table');
    if (table && window.MutationObserver) new MutationObserver(syncPrice).observe(table, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['style', 'class'] });
  }
  document.querySelectorAll('[data-tlx-plan]').forEach(init);
})();
