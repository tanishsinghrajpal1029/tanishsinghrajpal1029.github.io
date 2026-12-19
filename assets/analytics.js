(() => {
  if (!['tanishsinghrajpal.com', 'www.tanishsinghrajpal.com'].includes(location.hostname) || navigator.webdriver) return;

  const params = new URLSearchParams(location.search);
  if (params.get('visits') === 'preferences') {
    params.delete('visits');
    history.replaceState(history.state, '', location.pathname + (params.size ? '?' + params : '') + location.hash);
    try {
      const key = 'tsr.excludeAnalytics';
      const off = localStorage.getItem(key) === '1';
      if (confirm(off ? 'This browser is already excluded. Allow analytics again?' : 'Exclude this browser from website analytics?')) {
        if (off) localStorage.removeItem(key);
        else localStorage.setItem(key, '1');
        alert(off ? 'Future visits can be counted.' : 'This browser is excluded. Reload other open site tabs.');
      }
    } catch { alert('Site storage must be enabled to save the preference.'); }
    return;
  }
  const testing = params.get('test') === '1' || params.has('release');
  try {
    if (testing) sessionStorage.setItem('tsr.testing', '1');
    if (sessionStorage.getItem('tsr.testing')) return;
  } catch {
    // Respect the explicit test flag even when browser storage is disabled.
    if (testing) return;
  }

  try {
    if (localStorage.getItem('tsr.excludeAnalytics') === '1') return;
  } catch {
    // No persistent preference available.
  }

  const beacon = document.createElement('script');
  beacon.src = 'https://static.cloudflareinsights.com/beacon.min.js';
  beacon.setAttribute('data-cf-beacon', '{"token":"5970961d16544752971215f94c3cf742"}');
  document.head.appendChild(beacon);
  // Send only a known page label and, on entry, the referring hostname.
  const allowed = new Set('about carton chemistry-research contact entanglement-research experience moments posts projects publications reach recognition recruiters research security-research playground writing cv'.split(' '));
  function count() {
    const post = location.pathname.match(/^\/Posts\/(Post(?:[1-9]|1[0-5])-[a-z0-9-]+)\//);
    const hash = location.hash.slice(1);
    const page = post ? post[1] : location.pathname.startsWith('/Posts/') ? 'posts' :
      location.pathname === '/contact.html' ? 'contact' : allowed.has(hash) ? hash : 'home';
    let entry = true, from = '', visit;
    try {
      if (localStorage.getItem('tsr.excludeAnalytics') === '1') return;
      const now = Date.now();
      entry = now - Number(sessionStorage.getItem('tsr.lastView') || 0) >= 1800000;
      visit = entry ? null : sessionStorage.getItem('tsr.tabVisit');
      if (!visit) {
        visit = crypto.randomUUID();
        sessionStorage.setItem('tsr.tabVisit', visit);
      }
      sessionStorage.setItem('tsr.lastView', String(now));
    } catch { /* Without storage each load stands alone. */ }
    if (entry && document.referrer) {
      try {
        const ref = new URL(document.referrer);
        if (!['tanishsinghrajpal.com','www.tanishsinghrajpal.com'].includes(ref.hostname)) from = ref.origin;
      } catch { /* No usable referral. */ }
    }
    fetch('https://spectrum-observatory.tanishsinghrajpal.workers.dev/view', {
      method:'POST', mode:'no-cors', credentials:'omit', referrerPolicy:'strict-origin',
      keepalive:true, body:JSON.stringify({page, entry, from, visit})
    }).catch(()=>{});
  }
  count();
  if (['/', '/index.html'].includes(location.pathname)) addEventListener('hashchange', count);
})();
