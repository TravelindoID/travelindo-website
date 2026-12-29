/* Travelindo: "Send to your travel group". Uses the phone's share sheet; without it the link opens WhatsApp. */
(function(){
  document.querySelectorAll('[data-tlx-share]').forEach(function(a){
    if (!navigator.share) return;
    a.addEventListener('click', function(e){
      e.preventDefault();
      var fallback = function(){ location.href = a.href; };
      try {
        navigator.share({ title: 'The Land-Ready Method', text: a.getAttribute('data-text'), url: a.getAttribute('data-tlx-share') })
          .catch(function(err){ if (!err || err.name !== 'AbortError') fallback(); });
      } catch (err) { fallback(); }
    });
  });
})();
