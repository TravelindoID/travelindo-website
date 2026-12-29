/* Travelindo: "Will my phone work?" 30-second check. Fills every [data-tlx-phone]. */
(function(){
  var GUIDE = '/guide/esim-compatible-phones/';
  function el(tag, cls, text){ var e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; }
  function link(href, text, cls){ var a = el('a', cls, text); a.href = href; return a; }
  function para(){ var p = el('p'); for (var i = 0; i < arguments.length; i++) p.append(arguments[i]); return p; }
  function guide(){ return para(link(GUIDE, 'Check which phones support eSIM')); }

  function init(box){
    box.className = 'tlx-card';
    box.appendChild(el('h3', null, 'Will my phone work? A 30-second check'));
    var step = el('div'), out = el('div', 'tlx-result');
    out.setAttribute('aria-live', 'polite');
    var reset = el('button', 'tlx-reset', 'Start again'); reset.type = 'button'; reset.hidden = true;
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
    function result(title, nodes){
      step.textContent = '';
      out.textContent = '';
      var t = el('p', 'tlx-title', title); t.tabIndex = -1;
      out.appendChild(t); nodes.forEach(function(n){ out.appendChild(n); });
      reset.hidden = false; t.focus({ preventScroll: true });
    }
    function step1(focus){
      out.textContent = ''; reset.hidden = true;
      ask('Dial *#06# on your phone. Do you see a line called EID?', [
        ['Yes', step2],
        ['No', function(){ result('Your phone may not support eSIM.', [guide(),
          para('Travelling with someone? An Unlimited plan allows hotspot, so they can share data with you.')]); }],
        ['I can’t check now', function(){ result('No problem. Check before you buy.', [guide(),
          para('Or email ', link('mailto:cs@hotelmurah.com', 'cs@hotelmurah.com'), ' before you buy and we’ll help.')]); }]
      ], focus);
    }
    function step2(){
      reset.hidden = false;
      ask('Is your phone unlocked? (Bought outright usually means unlocked. If it came with a carrier contract, ask your carrier.)', [
        ['Yes, unlocked', function(){ result('Your phone is ready for the Land-Ready Method.', [
          para(link('/#d/indonesia', 'See Bali & Indonesia plans', 'cta'))]); }],
        ['No / not sure', function(){ result('Ask your carrier to unlock it before you buy.', [guide()]); }]
      ], true);
    }
    reset.addEventListener('click', function(){ step1(true); });
    step1(false);
  }
  document.querySelectorAll('[data-tlx-phone]').forEach(init);
})();
