/* Travelindo: "Send to your travel group". Uses the phone's share sheet; without it the link opens WhatsApp. */
(function(){
  var sent = {};
  function track(name){
    if (sent[name]) return; sent[name] = true;
    try { if (window.tlTrackCustom) window.tlTrackCustom(name, { page: location.pathname }); } catch (e) {}
  }
  document.querySelectorAll('a[href$="preflight-checklist.pdf"]').forEach(function(a){
    a.addEventListener('click', function(){ track('LR_ChecklistDownload'); });
  });
  function bind(a){
    a.addEventListener('click', function(e){
      track('LR_ChecklistShare');
      if (!navigator.share) return;
      e.preventDefault();
      var fallback = function(){ location.href = a.href; };
      try {
        navigator.share({ title: 'The Land-Ready Method', text: a.getAttribute('data-text'), url: a.getAttribute('data-tlx-share') })
          .catch(function(err){ if (!err || err.name !== 'AbortError') fallback(); });
      } catch (err) { fallback(); }
    });
  }
  document.querySelectorAll('[data-tlx-share]').forEach(bind);
  window.tlShareBind = bind;
})();
