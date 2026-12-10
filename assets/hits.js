(function () {
  try {
    if (navigator.doNotTrack === '1' || window.doNotTrack === '1' || navigator.msDoNotTrack === '1') return;
    var path = location.pathname.replace(/^.*\/toolsyfree\/?/, '').replace(/index\.html$/, '').replace(/\.html$/, '');
    var slug = path.replace(/\/+$/, '').replace(/\//g, '-') || 'home';
    var host = '';
    try { host = document.referrer ? new URL(document.referrer).hostname.replace(/^www\./, '') : ''; } catch (e) { host = ''; }
    var known = {
      'facebook.com': 'facebook', 'l.facebook.com': 'facebook', 'lm.facebook.com': 'facebook', 'm.facebook.com': 'facebook',
      'instagram.com': 'instagram', 'l.instagram.com': 'instagram',
      'linkedin.com': 'linkedin', 'lnkd.in': 'linkedin',
      'reddit.com': 'reddit', 'out.reddit.com': 'reddit',
      'tiktok.com': 'tiktok', 'google.com': 'google', 'bing.com': 'bing', 'duckduckgo.com': 'duckduckgo',
      't.co': 'x', 'twitter.com': 'x', 'x.com': 'x',
      'youtube.com': 'youtube', 'm.youtube.com': 'youtube',
      'pinterest.com': 'pinterest', 'pin.it': 'pinterest',
      'wa.me': 'whatsapp', 'whatsapp.com': 'whatsapp', 'api.whatsapp.com': 'whatsapp', 'web.whatsapp.com': 'whatsapp',
      't.me': 'telegram', 'telegram.me': 'telegram',
      'producthunt.com': 'producthunt', 'alternativeto.net': 'alternativeto',
      'tabibibooking-tech.github.io': 'internal'
    };
    var channel = known[host] || (host ? 'other' : 'direct');
    var key = slug + '__' + channel;
    var img = new Image(1, 1);
    img.referrerPolicy = 'no-referrer';
    img.src = 'https://abacus.jasoncameron.dev/hit/toolsyfree-mimo/' + encodeURIComponent(key) + '?t=' + Date.now();
  } catch (e) {}
})();
