(() => {
  if (!['tanishsinghrajpal.com', 'www.tanishsinghrajpal.com'].includes(location.hostname) || navigator.webdriver) return;

  const params = new URLSearchParams(location.search);
  const key = 'tsr.excludeAnalytics';
  function excluded() {
    try { if (localStorage.getItem(key) === '1') return true; } catch {}
    try { return document.cookie?.split(';').some(v=>v.trim()===key+'=1') || false; }
    catch { return false; }
  }
  function setExcluded(off) {
    try {
      if (off) localStorage.setItem(key, '1');
      else localStorage.removeItem(key);
    } catch {}
    // A single preference bit shared by www and the apex. No visitor ID.
    try {
      document.cookie = key+'=1; Path=/; Domain=tanishsinghrajpal.com; Max-Age='+
        (off ? 34560000 : 0)+'; Secure; SameSite=Lax';
    } catch {}
    try {
      sessionStorage.removeItem('tsr.tabVisit');
      sessionStorage.removeItem('tsr.lastView');
    } catch {}
    if (excluded() !== off) {
      alert('Could not save this preference. Allow site storage and try again.');
      return;
    }
    alert(off ? 'This browser is excluded from future visits. Reload any other open website tabs.' : 'Future visits can be counted.');
  }
  const mode = params.get('visits');
  if (mode === 'preferences' || mode === 'exclude') {
    params.delete('visits');
    history.replaceState(history.state, '', location.pathname + (params.size ? '?' + params : '') + location.hash);
    if (mode === 'exclude') setExcluded(true);
    else {
      const off = excluded();
      if (confirm(off ? 'This browser is already excluded. Allow analytics again?' : 'Exclude this browser from website analytics?')) setExcluded(!off);
    }
    return;
  }
  if (excluded()) return;
  const testing = params.get('test') === '1' || params.has('release');
  try {
    if (testing) sessionStorage.setItem('tsr.testing', '1');
    if (sessionStorage.getItem('tsr.testing')) return;
  } catch {
    // Respect the explicit test flag even when browser storage is disabled.
    if (testing) return;
  }

  const beacon = document.createElement('script');
  beacon.src = 'https://static.cloudflareinsights.com/beacon.min.js';
  beacon.setAttribute('data-cf-beacon', '{"token":"5970961d16544752971215f94c3cf742"}');
  document.head.appendChild(beacon);
  // Send only a known page label and, on entry, the referring hostname.
  const allowed = new Set('about carton chemistry-research contact entanglement-research experience moments posts projects publications reach recognition recruiters research security-research playground writing cv'.split(' '));
  function count() {
    if (excluded()) return;
    const post = location.pathname.match(/^\/Posts\/(Post(?:[1-9]|1[0-5])-[a-z0-9-]+)\//);
    const hash = location.hash.slice(1);
    const page = post ? post[1] : location.pathname.startsWith('/Posts/') ? 'posts' :
      location.pathname === '/contact.html' ? 'contact' : allowed.has(hash) ? hash : 'home';
    let entry = true, from = '', visit;
    try {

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
    current = {page,visit};
    send({page, entry, from, visit});
    resume();
  }
  function send(payload) {
    fetch('https://spectrum-observatory.tanishsinghrajpal.workers.dev/view', {
      method:'POST', mode:'no-cors', credentials:'omit', referrerPolicy:'strict-origin',
      keepalive:true, body:JSON.stringify(payload)
    }).catch(()=>{});
  }
  let current, started=null, timer, lastActivity=Date.now();
  function pause(){
    clearTimeout(timer);
    if(started===null)return;
    const ms=Math.round(performance.now()-started);
    started=null;
    if(ms<1||ms>65000||excluded())return;
    try {

      if(current.visit && current.visit!==sessionStorage.getItem('tsr.tabVisit'))return;
      sessionStorage.setItem('tsr.lastView',String(Date.now()));
    }catch{}
    send({...current,entry:false,from:'',ms});
  }
  function resume(){
    if(!current||excluded()||document.querySelector('.simran-reader[open]')||started!==null||document.visibilityState!=='visible'||!document.hasFocus())return;
    const left=1800000-(Date.now()-lastActivity);
    if(left<=0)return;
    started=performance.now();
    timer=setTimeout(()=>{pause();resume()},Math.min(60000,left));
  }
  function activity(){
    lastActivity=Date.now();
    if(started===null){
      try{
        if(Date.now()-Number(sessionStorage.getItem('tsr.lastView')||0)>=1800000){count();return}
      }catch{}
      resume();
    }
  }
  addEventListener('storyopen',pause);
  addEventListener('blur',pause);
  addEventListener('pagehide',pause);
  addEventListener('focus',activity);
  addEventListener('pageshow',resume);
  for(const name of ['pointerdown','keydown','scroll'])addEventListener(name,activity,{passive:true});
  document.addEventListener('visibilitychange',()=>document.hidden?pause():resume());
  count();
  if (['/', '/index.html'].includes(location.pathname)) addEventListener('hashchange', ()=>{pause();lastActivity=Date.now();count()});
})();
