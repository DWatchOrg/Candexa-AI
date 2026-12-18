/* Campaign attribution: remember the source tag of the link a visitor arrived from,
   so a waitlist sign-up can be credited to the post that earned it. Stores only the
   tag values (no personal data) in this browser. */
(function () {
  var KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content'];
  function clean(v) { return String(v || '').replace(/[^\w.\-]/g, '').slice(0, 60); }
  try {
    var p = new URLSearchParams(location.search), o = {}, found = false;
    KEYS.forEach(function (k) { var v = clean(p.get(k)); if (v) { o[k] = v; found = true; } });
    if (found) localStorage.setItem('cx_utm', JSON.stringify(o));
  } catch (e) {}
  window.cxTrack = function (fallback) {
    var out = { source: fallback };
    try {
      var o = JSON.parse(localStorage.getItem('cx_utm') || '{}');
      if (o.utm_source) {
        out.source = [o.utm_source, o.utm_content].filter(Boolean).join(':');
        out.channel = o.utm_source;
        if (o.utm_medium) out.medium = o.utm_medium;
        if (o.utm_campaign) out.campaign = o.utm_campaign;
        if (o.utm_content) out.content = o.utm_content;
      }
    } catch (e) {}
    return out;
  };
})();
