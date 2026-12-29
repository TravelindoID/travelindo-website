/* Travelindo: "Will my phone work?" 30-second check. Fills every [data-tlx-phone].
   Language comes from <html lang>. Per page: data-cta-href and data-cta-text set the "see plans" button
   (without them: Bali & Indonesia). */
(function(){
  var GUIDE = '/guide/esim-compatible-phones/';
  var STR = {
    en: { head: 'Will my phone work? A 30-second check', reset: 'Start again', guide: 'Check which phones support eSIM',
      q1: 'Dial *#06# on your phone. Do you see a line called EID?', yes: 'Yes', no: 'No', cant: 'I can’t check now',
      q2: 'Is your phone unlocked? (Bought outright usually means unlocked. If it came with a carrier contract, ask your carrier.)', unlocked: 'Yes, unlocked', notsure: 'No / not sure',
      ready: 'Your phone is ready for the Land-Ready Method.', plans: 'See Bali & Indonesia plans',
      noEid: 'Your phone may not support eSIM.', share: 'Travelling with someone? An Unlimited plan allows hotspot, so they can share data with you.',
      later: 'No problem. Check before you buy.', mail: ['Or email ', ' before you buy and we’ll help.'], locked: 'Ask your carrier to unlock it before you buy.' },
    fr: { head: 'Mon téléphone va-t-il marcher ? Vérification en 30 secondes', reset: 'Recommencer', guide: 'Voir les téléphones compatibles eSIM',
      q1: 'Composez *#06# sur votre téléphone. Voyez-vous une ligne appelée EID ?', yes: 'Oui', no: 'Non', cant: 'Je ne peux pas vérifier maintenant',
      q2: 'Votre téléphone est-il débloqué ? (Acheté sans abonnement, il l’est en général. S’il venait avec un forfait, demandez à votre opérateur.)', unlocked: 'Oui, débloqué', notsure: 'Non / je ne sais pas',
      ready: 'Votre téléphone est prêt pour l’eSIM.', plans: 'Voir les forfaits Bali et Indonésie',
      noEid: 'Votre téléphone n’est peut-être pas compatible eSIM.', share: 'Vous voyagez à plusieurs ? Un forfait illimité autorise le partage de connexion : l’autre personne peut vous partager ses données.',
      later: 'Pas de souci. Vérifiez avant d’acheter.', mail: ['Ou écrivez à ', ' avant d’acheter et nous vous aiderons.'], locked: 'Demandez à votre opérateur de le débloquer avant d’acheter.' },
    de: { head: 'Funktioniert mein Handy? Check in 30 Sekunden', reset: 'Neu starten', guide: 'Prüfe, welche Handys eSIM unterstützen',
      q1: 'Wähle *#06# auf deinem Handy. Siehst du eine Zeile namens EID?', yes: 'Ja', no: 'Nein', cant: 'Ich kann gerade nicht nachsehen',
      q2: 'Ist dein Handy entsperrt? (Ohne Vertrag gekauft heißt meistens entsperrt. Kam es mit einem Mobilfunkvertrag, frag deinen Anbieter.)', unlocked: 'Ja, entsperrt', notsure: 'Nein / nicht sicher',
      ready: 'Dein Handy ist bereit für die eSIM.', plans: 'Bali- & Indonesien-Tarife ansehen',
      noEid: 'Dein Handy unterstützt eSIM vielleicht nicht.', share: 'Reist du nicht allein? Unlimited-Tarife erlauben den Hotspot, deine Begleitung kann also Daten mit dir teilen.',
      later: 'Kein Problem. Prüfe es vor dem Kauf.', mail: ['Oder schreib vor dem Kauf an ', ', wir helfen dir.'], locked: 'Lass es vor dem Kauf von deinem Anbieter entsperren.' },
    es: { head: '¿Funcionará mi móvil? Revisión en 30 segundos', reset: 'Empezar de nuevo', guide: 'Mira qué móviles son compatibles con eSIM',
      q1: 'Marca *#06# en tu móvil. ¿Ves una línea llamada EID?', yes: 'Sí', no: 'No', cant: 'Ahora no puedo comprobarlo',
      q2: '¿Tu móvil está liberado? (Si lo compraste libre, normalmente sí. Si venía con un contrato, pregunta a tu operador.)', unlocked: 'Sí, liberado', notsure: 'No / no lo sé',
      ready: 'Tu móvil está listo para la eSIM.', plans: 'Ver planes para Bali e Indonesia',
      noEid: 'Puede que tu móvil no sea compatible con eSIM.', share: '¿Viajas con alguien? Un plan Unlimited permite compartir internet, así que esa persona puede compartir sus datos contigo.',
      later: 'No pasa nada. Compruébalo antes de comprar.', mail: ['O escribe a ', ' antes de comprar y te ayudamos.'], locked: 'Pide a tu operador que lo libere antes de comprar.' },
    ko: { head: '내 휴대폰에서 될까요? 30초 확인', reset: '다시 하기', guide: 'eSIM 지원 휴대폰 확인하기',
      q1: '휴대폰에서 *#06#을 눌러 보세요. EID라는 항목이 보이나요?', yes: '네', no: '아니요', cant: '지금은 확인할 수 없어요',
      q2: '휴대폰 잠금(통신사 잠금)이 풀려 있나요? (자급제로 샀다면 보통 풀려 있어요. 통신사 약정으로 샀다면 통신사에 문의하세요.)', unlocked: '네, 풀려 있어요', notsure: '아니요 / 잘 모르겠어요',
      ready: '휴대폰이 eSIM을 사용할 준비가 됐어요.', plans: '발리·인도네시아 요금제 보기',
      noEid: '휴대폰이 eSIM을 지원하지 않을 수 있어요.', share: '일행이 있나요? 무제한 요금제는 핫스팟을 지원해서 일행이 데이터를 나눠 줄 수 있어요.',
      later: '괜찮아요. 구매 전에 꼭 확인하세요.', mail: ['또는 구매 전에 ', '으로 이메일을 보내 주시면 도와드릴게요.'], locked: '구매 전에 통신사에 잠금 해제를 요청하세요.' },
    nl: { head: 'Werkt mijn telefoon? Check in 30 seconden', reset: 'Opnieuw beginnen', guide: 'Bekijk welke telefoons eSIM ondersteunen',
      q1: 'Toets *#06# in op je telefoon. Zie je een regel met EID?', yes: 'Ja', no: 'Nee', cant: 'Ik kan het nu niet checken',
      q2: 'Is je telefoon simlockvrij? (Los gekocht is meestal simlockvrij. Zat er een abonnement bij, vraag het dan aan je provider.)', unlocked: 'Ja, simlockvrij', notsure: 'Nee / weet ik niet',
      ready: 'Je telefoon is klaar voor eSIM.', plans: 'Bekijk abonnementen voor Bali en Indonesië',
      noEid: 'Je telefoon ondersteunt eSIM misschien niet.', share: 'Reis je met iemand samen? Een Onbeperkt-abonnement staat hotspot toe, dus die persoon kan data met je delen.',
      later: 'Geen probleem. Check het voordat je koopt.', mail: ['Of mail ', ' voordat je koopt, dan helpen we je.'], locked: 'Vraag je provider om de simlock te verwijderen voordat je koopt.' }
  };
  var t = STR[(document.documentElement.lang || 'en').slice(0, 2).toLowerCase()] || STR.en;
  function el(tag, cls, text){ var e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; }
  function link(href, text, cls){ var a = el('a', cls, text); a.href = href; return a; }
  function para(){ var p = el('p'); for (var i = 0; i < arguments.length; i++) p.append(arguments[i]); return p; }
  function guide(){ return para(link(GUIDE, t.guide)); }

  function init(box){
    var ctaHref = box.getAttribute('data-cta-href') || '/#d/indonesia', ctaText = box.getAttribute('data-cta-text') || t.plans, sent = null;
    box.className = 'tlx-card';
    box.appendChild(el('h3', null, t.head));
    var step = el('div'), out = el('div', 'tlx-result');
    out.setAttribute('aria-live', 'polite');
    var reset = el('button', 'tlx-reset', t.reset); reset.type = 'button'; reset.hidden = true;
    box.append(step, out, reset);

    function ask(question, choices, focus){
      step.textContent = '';
      var q = el('p', 'tlx-q', question); q.tabIndex = -1; step.appendChild(q);
      var row = el('div', 'tlx-btns');
      choices.forEach(function(c){
        var b = el('button', 'tlx-btn', c[0]); b.type = 'button';
        b.addEventListener('click', c[1]); row.appendChild(b);
      });
      step.appendChild(row);
      if (focus) q.focus({ preventScroll: true });
    }
    function result(code, title, nodes){
      step.textContent = '';
      out.textContent = '';
      var h = el('p', 'tlx-title', title); h.tabIndex = -1;
      out.appendChild(h); nodes.forEach(function(n){ out.appendChild(n); });
      reset.hidden = false; h.focus({ preventScroll: true });
      if (code !== sent) {
        sent = code;
        try { if (window.tlTrackCustom) window.tlTrackCustom('LR_PhoneCheck', { result: code, page: location.pathname }); } catch (e) {}
      }
    }
    function step1(focus){
      out.textContent = ''; reset.hidden = true;
      ask(t.q1, [
        [t.yes, step2],
        [t.no, function(){ result('no_eid', t.noEid, [guide(), para(t.share)]); }],
        [t.cant, function(){ result('unsure', t.later, [guide(),
          para(t.mail[0], link('mailto:cs@hotelmurah.com', 'cs@hotelmurah.com'), t.mail[1])]); }]
      ], focus);
    }
    function step2(){
      reset.hidden = false;
      ask(t.q2, [
        [t.unlocked, function(){ result('ready', t.ready, [para(link(ctaHref, ctaText, 'cta'))]); }],
        [t.notsure, function(){ result('locked', t.locked, [guide()]); }]
      ], true);
    }
    reset.addEventListener('click', function(){ step1(true); });
    step1(false);
  }
  document.querySelectorAll('[data-tlx-phone]').forEach(init);
})();
