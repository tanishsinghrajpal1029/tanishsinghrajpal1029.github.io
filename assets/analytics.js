(() => {
  if (!['tanishsinghrajpal.com', 'www.tanishsinghrajpal.com'].includes(location.hostname) || navigator.webdriver) return;

  const params = new URLSearchParams(location.search);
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
})();
