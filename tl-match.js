/* Travelindo: match the headline to the ad the visitor came from (utm_campaign). Loaded right after the h1 and lead, so there is no flash. */
(function(){
  var MSG = {
    land26_unaware: ['Land in Bali already online.', '“Landed?” “Yes, already online.” Set up your eSIM at home, switch it on when you land and message home on WhatsApp with your usual number.'],
    land26_problem: ['Skip the SIM queue at Bali airport.', 'No queue, no Wi-Fi hunt to order a ride, no surprise roaming bill. Install your eSIM at home and switch it on when you land.'],
    land26_mechanism: ['The Land-Ready Method: check, install at home, switch on.', 'Dial *#06# to check your phone, scan your QR code on home Wi-Fi, then switch the eSIM on when you land.'],
    land26_proof: ['Everything on your ticket, in plain words.', 'Telkomsel, Indosat and 3 (Tri) 5G networks. QR code by email. WhatsApp keeps your number. Works or 100% refund.'],
    land26_promise: ['Your first Bali sunset, posted live.', 'Maps on the rice-terrace walk, a ride booked before the exit, a video call home where signal allows. Set up at home, switch on when you land.']
  };
  var c = null;
  try { c = new URLSearchParams(location.search).get('utm_campaign'); } catch (e) {}
  try { if (c) sessionStorage.setItem('tlx_campaign', c); else c = sessionStorage.getItem('tlx_campaign'); } catch (e) {}
  if (!c) return;
  var key = Object.keys(MSG).filter(function(k){ return c.toLowerCase().indexOf(k) === 0; })[0];
  if (!key) return;
  function swap(){
    var h = document.querySelector('main h1'), p = document.querySelector('main p.lead');
    if (!h || !p) return false;
    h.textContent = MSG[key][0]; p.textContent = MSG[key][1];
    return true;
  }
  var sent = false;
  function track(){
    if (sent) return; sent = true;
    try { if (window.tlTrackCustom) window.tlTrackCustom('LR_MessageMatch', { campaign: c }); } catch (e) {}
  }
  var done = swap();
  // the pixel helper is deferred, so wait until it has run
  function later(){ if (done || swap()) track(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', later); else later();
})();
