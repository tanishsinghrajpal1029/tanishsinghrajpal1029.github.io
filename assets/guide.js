(() => {
  const script = document.currentScript;
  if (!script || document.querySelector('.site-guide')) return;
  const root = new URL('../', script.src);
  const routes = {
  "intro": "/",
  "about": "/about/",
  "research": "/research/",
  "chemistry-research": "/research/chemistry/",
  "security-research": "/research/security/",
  "publications": "/publications/",
  "projects": "/projects/",
  "experience": "/experience/",
  "recognition": "/recognition/",
  "posts": "/writing/",
  "recruiters": "/resume/",
  "contact": "/contact/",
  "reach": "/contact/message/",
  "map": "/interactive-atom/",
  "carton": "/carton-experiment/",
  "work": "/#work",
  "research-atom": "/interactive-atom/#research-atom",
  "entanglement-research": "/research/"
};
  const asset = path => new URL(path.startsWith("index.html#") && routes[path.slice(11)] || path, root).href;
  const stylesheet = document.createElement('link');
  stylesheet.rel = 'stylesheet';
  stylesheet.href = asset('assets/spectrum-guide.css?v=answers1');
  if (!document.querySelector('link[href*="assets/spectrum-guide.css"]')) document.head.append(stylesheet);

  const guide = document.createElement('aside');
  guide.className = 'site-guide';
  guide.setAttribute('aria-label', 'Website guide');
  guide.innerHTML = `
    <section class="site-guide__panel" id="site-guide-panel" aria-label="Website guide conversation" hidden>
      <div class="site-guide__header">
        <button class="guide-atom" type="button" aria-label="Play with the atom" title="Play with the atom">
        <svg class="guide-mark" viewBox="-24 -24 48 48" aria-hidden="true">
          <g class="atom-orbits" fill="none" stroke-width="1.4"><ellipse rx="20" ry="8" stroke="#8ebfff"/><ellipse rx="20" ry="8" transform="rotate(60)" stroke="#c6a0ff"/><ellipse rx="20" ry="8" transform="rotate(-60)" stroke="#6beace"/></g>
          <path class="atom-sparks" d="M0 -17v-4 M0 17v4 M14.72 -8.5l3.46 -2 M-14.72 8.5l-3.46 2 M14.72 8.5l3.46 2 M-14.72 -8.5l-3.46 -2" stroke="currentColor" stroke-width="2" stroke-linecap="round" opacity="0"/>
          <g class="atom-echoes" fill="none" stroke-width="1.5" opacity="0">
            <circle r="10" stroke="#72f8dc"/><circle r="10" stroke="#d7acff"/>
          </g>
          <g class="atom-twins" fill="none" stroke-width="1.6" opacity="0">
            <g stroke="#70f4d3"><ellipse rx="11" ry="4" transform="rotate(40)"/><ellipse rx="11" ry="4" transform="rotate(-40)"/><circle r="1.4"/></g>
            <g stroke="#ffb3e7"><ellipse rx="11" ry="4" transform="rotate(40)"/><ellipse rx="11" ry="4" transform="rotate(-40)"/><circle r="1.4"/></g>
          </g>
          <path class="atom-heart" d="M0 12C-3 9-14 2-14-5C-14-13-4-15 0-8C4-15 14-13 14-5C14 2 3 9 0 12Z" fill="#ff89bd" stroke="#ffdaed" opacity="0"/>
          <g class="atom-stars" fill="#ffe49a" opacity="0">
            <path d="M-14-22l1.6 4.4L-8-16l-4.4 1.6L-14-10l-1.6-4.4L-20-16l4.4-1.6Z"/>
            <path d="M14-14l2.4 6.6L23-5l-6.6 2.4L14 4l-2.4-6.6L5-5l6.6-2.4Z"/>
            <path d="M-6 7l1.8 5.2L1 14l-5.2 1.8L-6 21l-1.8-5.2L-13 14l5.2-1.8Z"/>
          </g>
          <circle class="atom-wave" r="5" fill="none" stroke="currentColor" stroke-width="1.4" opacity="0"/>
          <circle class="atom-core" r="3.2" fill="white"/>
        </svg>
        </button>
        <div class="site-guide__identity"><strong><button type="button" class="guide-album-toggle" aria-controls="guide-collection" aria-expanded="false" aria-label="Ask Spectrum collection" title="View collection">Ask Spectrum</button></strong><span>Explore Tanish’s work and writing</span></div>
        <button class="site-guide__close" type="button" aria-label="Close site guide"><svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><path d="M5 5L15 15M5 15L15 5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg></button>
        <div class="guide-discovery" role="status" aria-live="polite" aria-atomic="true"></div>
      </div>
      <div class="site-guide__messages" role="log" aria-live="polite" aria-relevant="additions text"></div>
      <div class="guide-suggestions">
        <div class="site-guide__prompts" id="spectrum-questions" role="group" aria-label="Suggested questions"></div>
        <button class="guide-shuffle" type="button" hidden aria-label="Shuffle suggested questions" title="Shuffle suggested questions" aria-controls="spectrum-questions">
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M3 6h2c4 0 5 12 12 12h4m-3-3 3 3-3 3M3 18h2c2 0 3.3-1.6 4.5-3.6M14 8c1-1.4 2-2 3.5-2H21m-3-3 3 3-3 3"/>
          </svg><span>Shuffle</span>
        </button>
      </div>
      <form class="site-guide__form">
        <input type="text" aria-label="Ask about this website" placeholder="Ask about the work…" maxlength="200" autocomplete="off" required>
        <button type="submit">Ask</button>
      </form>
      <p class="site-guide__note">Uses published content and selected linked sources. No AI service or chat history storage.</p>
      <div id="guide-collection" class="guide-album" role="region" aria-label="Star collection" hidden>
        <button type="button" class="guide-back">← Back to chat</button>
        <div class="guide-album-name" role="heading" aria-level="2">Star collection</div>
        <div class="guide-count"></div>
        <div class="guide-shelf"></div>
        <div class="guide-help">Tap the sparkle or atom five times quickly to discover a scene. Select a discovery here to replay it.</div>
      </div>
    </section>
    <button class="site-guide__launcher" type="button" aria-controls="site-guide-panel" aria-expanded="false" aria-label="Open website guide">
      <span class="site-guide__mascot" aria-hidden="true"></span><span>Ask about this site</span>
    </button>`;
  document.body.append(guide);

  const panel = guide.querySelector('.site-guide__panel');
  let panelOpen=false
  const launcher = guide.querySelector('.site-guide__launcher');
  const close = guide.querySelector('.site-guide__close');
  const messages = guide.querySelector('.site-guide__messages');
  const prompts = guide.querySelector('.site-guide__prompts');
  const shuffle=guide.querySelector('.guide-shuffle')
  shuffle.addEventListener('click',shuffleQuestions)
  shuffle.addEventListener('animationend',event=>{
    if(event.animationName==='spectrum-spin')shuffle.classList.remove('is-shuffling')
  })
  const form = guide.querySelector('.site-guide__form');
  const input = form.querySelector('input');
  let indexPromise;
  let initialized = false;
  let lastSource = null;

  const stop = new Set('a about an and are at by can did do does explain find for from how i in info is know me my of on or our please say show tell the this to what where who with you your tanish rajpal singh'.split(' '));
  const normalize = word => {
    if (/^chem/u.test(word)) return 'chem';
    if (/^entang/u.test(word)) return 'entangl';
    if (/^correct/u.test(word)) return 'correct';
    if (/^network/u.test(word)) return 'network';
    if (/^quant/u.test(word)) return 'quantum';
    return word.replace(/(ing|ions|ies|s)$/u, '');
  };
  const words = value => (value.toLowerCase().match(/[\p{L}\p{N}]+/gu) || [])
    .filter(word => word.length > 2 && !stop.has(word))
    .map(normalize);
  const compact = value => value.replace(/\s+/g, ' ').trim();
  const excerpt = (value, length = 165) => {
    const text = compact(value);
    return text.length > length ? `${text.slice(0, length).replace(/\s+\S*$/, '')}…` : text;
  };
  const linkedSources = element => [...element.querySelectorAll('a[href^="https://"]')]
    .map(link => ({ title: compact(link.textContent) || new URL(link.href).hostname, href: link.href }))
    .filter((link, index, links) => links.findIndex(other => other.href === link.href) === index);
  const passagesFrom = (container, selector) => [...container.querySelectorAll(selector)]
    .map(element => {
      const copy = element.cloneNode(true);
      copy.querySelectorAll('sup').forEach(note => note.remove());
      return { text: compact(copy.textContent), links: linkedSources(element) };
    })
    .filter(passage => passage.text.length > 25);

  async function loadIndex() {
    // Shared by chat and its suggestions. The navigation toys never need the archive.
    const response=await fetch(asset('assets/guide-archive.json?v=public3'))
    if(!response.ok)throw Error('Guide content unavailable')
    const archive=await response.json()
    const parser=new DOMParser()
    const home=parser.parseFromString(archive.home,'text/html')
    const posts=parser.parseFromString(archive.posts,'text/html')
    const entries = [];
    const sectionNames = ['about', 'research', 'publications', 'projects', 'experience', 'recognition'];
    sectionNames.forEach(id => {
      const section = home.getElementById(id);
      if (!section) return;
      const itemTitles = [...section.querySelectorAll('article.entry h3, .row h3, article.publication .citation')]
        .map(heading => compact(heading.textContent));
      entries.push({
        title: section.querySelector('h1,h2')?.textContent || id,
        summary: excerpt(itemTitles.length ? itemTitles.join(' · ') : section.querySelector('.lede, p')?.textContent || section.textContent),
        search: section.textContent,
        href: asset(`index.html#${id}`),
        kind: 'section',
        links: linkedSources(section),
        passages: passagesFrom(section, id === 'about' ? '.about-copy p' : 'article.entry p, .row p, article.publication p')
      });
      section.querySelectorAll('article.entry, article.publication, .row').forEach(item => {
        const citation = item.querySelector('.citation');
        const title = citation
          ? compact(citation.textContent).replace(/^.*?\(\d{4}\)\.\s*/u, '').split(/\.\s/u)[0]
          : compact(item.querySelector('h3')?.textContent || '');
        if (!title) return;
        entries.push({
          title,
          summary: excerpt(item.querySelector('p:not(.kicker):not(.research-dek)')?.textContent || item.textContent),
          search: item.textContent,
          href: asset(`index.html#${id==='research'&&item.id?item.id:id}`),
          kind: citation ? 'publication' : id,
          links: linkedSources(item),
          passages: passagesFrom(item, 'p, li')
        });
      });
    });
    const postEntries = [];
    posts.querySelectorAll('.post-card').forEach(card => {
      const link = card.querySelector('.post-title a');
      if (!link) return;
      postEntries.push({
        title: compact(link.textContent),
        summary: excerpt(card.querySelector('.card-body > p')?.textContent || ''),
        search: card.textContent,
        href: new URL(link.getAttribute('href'), asset('Posts/index.html')).href,
        kind: 'post',
        links: [],
        passages: []
      });
    });
    await Promise.all(postEntries.map(async entry => {
      try {
        const page=parser.parseFromString(archive[new URL(entry.href).pathname.split('/').at(-2)],'text/html')
        const prose = page.querySelector('.prose');
        if (!prose) return;
        entry.passages = passagesFrom(prose, 'p, li');
        entry.links = linkedSources(prose);
        entry.search += ` ${prose.textContent}`;
      } catch { /* A single missing post must not break the guide. */ }
    }));
    entries.push(...postEntries);
    const linkedNotes = [
      {
        title: 'Hengyun (Harry) Zhou’s Q-FARM seminar abstract',
        href: 'https://qfarm.stanford.edu/events/q-farm-seminars/hengyun-harry-zhou-mit',
        text: 'Stanford Q-FARM describes Zhou’s October 7, 2026 seminar on ultra-high-rate quantum error correction. Its abstract covers tradeoffs among encoding rate, distance, check weight, and blocklength, then discusses code designs with rates above one half, efficient syndrome extraction, neutral-atom rearrangement, and hierarchical decoding.'
      },
      {
        title: 'Stanford DEFCON 2026 program',
        href: 'https://www.stanforddefcon.org/',
        text: 'Stanford DEFCON lists its conference on October 7, 2026 at Stanford University and identifies former Taiwan President Tsai Ing-wen as a keynote speaker. The program page does not provide a transcript of her remarks.'
      },
      {
        title: 'Prof. David Yaron’s CMU Chemistry profile',
        href: 'https://www.cmu.edu/chemistry/people/faculty/yaron.html',
        text: 'Carnegie Mellon describes Prof. David Yaron’s work on machine learning for quantum-chemical models. His group develops physically grounded semiempirical models to reduce computational cost while retaining interpretable chemical structure. The profile lists electronic structure theory, machine learning, materials theory, photophysics, and spectroscopy among his research areas.'
      }
    ];
    entries.push(...linkedNotes.map(note => ({
      title: note.title,
      summary: excerpt(note.text),
      search: `${note.title} ${note.text}`,
      href: note.href,
      kind: 'linked-source',
      links: [],
      passages: [{ text: note.text, links: [] }]
    })));
    return entries;
  }

  function message(text, from = 'bot') {
    const item = document.createElement('div');
    item.className = `site-guide__message site-guide__message--${from}`;
    item.textContent = text;
    messages.append(item);
    messages.scrollTop = messages.scrollHeight;
    return item;
  }

  function results(text, matches) {
    const item = message(text);
    matches.forEach(match => {
      const link = document.createElement('a');
      link.className = 'site-guide__result';
      link.href = match.href;
      const title = document.createElement('strong');
      title.textContent = `${match.title} ↗`;
      const summary = document.createElement('span');
      summary.textContent = match.summary;
      link.append(title, summary);
      item.append(link);
    });
    messages.scrollTop = messages.scrollHeight;
  }

  function sourcedAnswer(entry, passage) {
    lastSource = { entry, passage };
    const linkedSource = entry.kind === 'linked-source';
    const item = message(linkedSource ? 'Here is what the linked source says:' : 'Here is what Tanish’s published page says:');
    const quote = document.createElement('p');
    quote.className = 'site-guide__quote';
    quote.textContent = passage.text.length <= 500 ? passage.text : excerpt(passage.text, 420);
    item.append(quote);
    const externalLink = [...passage.links, ...entry.links]
      .find(link => new URL(link.href).origin !== root.origin && link.href !== entry.href);
    const sources = [
      { title: `Read: ${entry.title}`, summary: linkedSource ? 'Original source' : 'Tanish’s website', href: entry.href },
      ...(externalLink ? [{ ...externalLink, summary: 'Source linked from the page' }] : [])
    ];
    sources.forEach(source => {
      const link = document.createElement('a');
      link.className = 'site-guide__result';
      link.href = source.href;
      const title = document.createElement('strong');
      title.textContent = `${source.title} ↗`;
      const summary = document.createElement('span');
      summary.textContent = source.summary;
      link.append(title, summary);
      item.append(link);
    });
    messages.scrollTop = messages.scrollHeight;
  }

  const direct = {
    resume: { title: 'Download résumé', summary: 'One-page résumé for recruiters and industry opportunities.', href: asset('Tanish_Rajpal_Resume.pdf?v=39a60c806e19') },
    cv: { title: 'Download academic CV', summary: 'Full research experience, publications, and academic background.', href: asset('Tanish_Rajpal_CV.pdf?v=4f1fb7c5920d') },
    contact: { title: 'Reach out to Tanish', summary: 'Contact details and ways to start a conversation.', href: asset('index.html#reach') },
    posts: { title: 'Browse all posts', summary: 'Search and filter research notes, visits, and talks.', href: asset('index.html#posts') }
  };
  const includesAny = (text, terms) => terms.some(term => text.includes(term));
  const summaryFollowUp = query =>
    /\b(summarize|summarise|sum up|shorter|briefly|in simpler words|in a nutshell)\b/u.test(query)
    && /\b(it|that|this|your answer|the answer|what you said)\b/u.test(query);
  const shortSummary = ({ entry, passage }) => {
    if (entry.kind === 'post' && entry.summary) return entry.summary;
    const sentences = passage.text.match(/[^.!?]+[.!?]+|[^.!?]+$/gu) || [];
    const first = sentences.map(compact).filter(Boolean).slice(0, 2).join(' ');
    return excerpt(first || entry.summary || passage.text, 260);
  };

  // Draw from the same section deck as the artwork, with the answer inside the conversation.
  let section=null
  const subtitle=guide.querySelector('.site-guide__identity span')
  const originalSubtitle=subtitle.textContent
  const originalPlaceholder=input.placeholder
  const mark=guide.querySelector('.guide-mark')
  const svgNS='http://www.w3.org/2000/svg'
  const satellites=[...mark.querySelectorAll('.atom-orbits ellipse')].map(orbit=>{
    const group=document.createElementNS(svgNS,'g')
    group.setAttribute('class','atom-electron')
    group.setAttribute('transform',orbit.getAttribute('transform')||'rotate(0)')
    const dot=document.createElementNS(svgNS,'circle')
    dot.setAttribute('r','2.1')
    dot.setAttribute('fill',orbit.getAttribute('stroke'))
    group.append(dot)
    return group
  })
  mark.append(...satellites)
  let wave=null,energy=0,center=.5
  const atomButton=guide.querySelector('.guide-atom')
  input.addEventListener('input',()=>{
    energy=1
    // Only the timing of edits drives the animation. Drafts stay in the input.
    listenToEdit(input.value.length>0)
  })
  // A tap plays a separate effect without interrupting the current reply.
  atomButton.addEventListener('mousedown',e=>{
    if(document.activeElement===input)e.preventDefault()
  })
  const reactions=['spin','bounce','twins','echoes','heart','stars']
  let remaining=[],lastReaction,tapTimer
  // Each five-tap streak draws a new scene from the shuffled set.
  let streak=0,lastTap=-Infinity,flight=null
  let navSymbol=null
  function endFlight(resetStreak=true){
    if(resetStreak)streak=0
    flight?.canvas.remove()
    flight?.mini?.canvas.remove()
    navSymbol?.style.removeProperty('--scene-mix')
    flight=null
  }
  function butterfly(){
    const points=[]
    const palette=['#72fff1','#78bdff','#c297ff','#ff97cf','#ffdf99']
    function star(x,y,r,color){
      points.push({x,y,r,color,phase:Math.random()*6.28})
    }
    function wing(a,b,c,d){
      for(let i=0;i<300;i++){
        const t=i/300,u=1-t
        const x=u*u*u*a[0]+3*u*u*t*b[0]+3*u*t*t*c[0]+t*t*t*d[0]
        const y=u*u*u*a[1]+3*u*u*t*b[1]+3*u*t*t*c[1]+t*t*t*d[1]
        const color=palette[Math.floor((y+1)*2.3)]
        star(x,y,1.35,color)
        star(x*.91,y*.91,.8,'#fff5e8')
        const f=Math.sqrt(Math.random())
        star(x*f,y*f,Math.random()*1.4,color)
        if(i%30===0)for(let j=2;j<40;j++)star(x*j/40,y*j/40,.85,color)
        if(i%60===30)star(x*.81,y*.81,3,'#fff2bd')
      }
    }
    wing([0,-.05],[.2,-.54],[.79,-.88],[.98,-.74])
    wing([.98,-.74],[.92,-.18],[.62,.13],[0,.05])
    wing([0,.05],[.94,-.13],[.77,.47],[.29,.72])
    wing([.29,.72],[.33,.38],[.04,.48],[0,.05])
    for(let j=0;j<75;j++){
      const t=j/75
      star(.024*Math.sin(t*Math.PI),t*.49-.19,1.5,'#fff1c2')
      star(t*t*.19,-.15-.22*Math.sin(t*1.9),1,'#a5faff')
    }
    return points
  }
  function wings(){
    const points=butterfly()
    return (time,plot)=>{
      const flap=time ? .54+.5*Math.sin(time*6):0
      const tilt=.16*Math.sin(time*3)
      for(const side of [-1,1]){
        const angle=flap+side*tilt,cos=Math.cos(angle),sin=Math.sin(angle)
        for(const {x,y,r,color,phase} of points){
          const z=x*sin,k=1/(1-.32*z)
          plot(side*x*cos*k,(y-z*.19+side*x*tilt)*k,r,color,phase)
        }
      }
    }
  }
  function galaxy(){
    const dust=Array.from({length:5200},(_,i)=>{
      const d=Math.random()**1.4
      const a=i%3*2.0944+5*d+(Math.random()-.5)*(.55+Math.random()**5*5)
      const color=d<.19?'#ffd493':d<.44?'#ff95c0':i%2?'#87e1ff':'#af91ff'
      return {d,a,color,r:i%89?Math.random()*1.65:3,phase:Math.random()*6.28}
    })
    return (time,plot)=>{
      for(const {d,a,color,r,phase} of dust){
        const angle=a+time*.64/(.7+d)
        const x=d*Math.cos(angle),y=d*Math.sin(angle)*.58
        plot(x-.29*y,y+.29*x,r,color,phase)
      }
    }
  }
  function saturn(time,plot){
    for(let i=0;i<3600;i++){
      const y=i/1800-1,a=i*2.39996+time*.55
      const width=Math.sqrt(1-y*y),z=width*Math.sin(a)
      if(z<0)continue
      const x=width*Math.cos(a)
      const band=Math.sin(24*y+.7*x)
      plot(x*.51,y*.51,1.6-z*.5,band>.4?'#ffcc7e':band<-.6?'#ea79ae':'#ffa182',i)
    }
    for(let i=0;i<2700;i++){
      const d=[.64,.71,.87,.97][i%4]+.035*Math.sin(i)
      const a=i*2.39996+time/d
      const x=d*Math.cos(a),y=d*.27*Math.sin(a)
      if(y<0&&x*x+y*y<.26)continue
      plot(x+.3*y,y-.3*x,i%137?1:3,i%4<2?'#ffe6ab':'#72e8ff',i)
    }
  }
  function jelly(time,plot){
    const beat=Math.sin(time*4),lift=-.08*beat
    for(let i=0;i<2800;i++){
      const a=i*2.39996,h=i%5?i/2800:1
      const width=(.54+.07*beat)*Math.sqrt(1-h*h)
      const rim=.04*Math.cos(10*a)*(1-h)
      plot(width*Math.cos(a),lift-.09-.62*h+.27*width*Math.sin(a)+rim,
        i%5?1:1.5,i%5?'#69edff':'#ffd2f9',i)
    }
    for(let j=-6;j<=6;j++)for(let i=0;i<135;i++){
      const f=i/135
      const wave=Math.sin(8*f-time*4+j*.4)
      plot(j*.072+f*.14*wave,lift-.09+f*(.99-.011*j*j),
        i===134?2.6:1.1,j%2?'#fe92ce':'#b39cff',i*.05+j)
    }
  }
  function bloom(time,plot){
    const colors=['#ff9773','#ff7ebd','#bf97ff','#79ffe2']
    for(let layer=0;layer<4;layer++)for(let i=0;i<1500;i++){
      const a=i/1500*2*Math.PI
      const lobe=(1+Math.cos(a*9))*.5
      const angle=a+layer*.35+time*(layer%2 ? .21 : -.21)
      const d=(1-.21*layer)*(.22+.76*Math.sqrt(lobe))*(.92+.08*Math.sin(time*4-layer))
      const radius=i%3?d:d*(.5+.45*Math.sin(i))
      plot(radius*Math.cos(angle),radius*Math.sin(angle),i%167?1.15:3,colors[layer],i*.04)
    }
  }
  const scenes=[
    ['The butterfly effect — a butterfly made of stars',wings],
    ['A spinning spiral galaxy',galaxy],
    ['Saturn with shimmering rings',()=>saturn],
    ['A luminous swimming jellyfish',()=>jelly],
    ['A blooming flower of light',()=>bloom]
  ]
  // A collapsing accretion disk throws its stars outward, then reforms as a phoenix.
  function rebirth(){
    const sparks=Array.from({length:6400},(_,i)=>{
      const a=Math.random()*Math.PI*2
      return {a,d:Math.random(),f:Math.random(),side:i%2?1:-1}
    })
    const smooth=x=>x<=0?0:x>=1?1:x*x*(3-2*x)
    return (time,plot)=>{
      const t=time||6.3 // Reduced motion shows the fully formed bird.
      const collapse=smooth((t-2.6)/1.1)
      const rise=smooth((t-4)/1.6)
      const burst=smooth((t-3.7)/.72)*(1-smooth((t-4.42)/1.18))
      const beat=Math.sin(4.3*t)
      for(let i=0;i<sparks.length;i++){
        const {a,d,f,side}=sparks[i]
        const angle=a+(t+collapse*4)/(1+2*d)
        const sin=Math.sin(angle),cos=Math.cos(angle)
        const radius=.37+.74*d*d
        let x=radius*cos,y=radius*sin*.19+.045*(f-.5)
        // The far half curls over the shadow. Trace a separate photon ring.
        if(i%4===0){
          x=.34*cos
          y=.34*sin
        }else if(sin<0){
          y=sin*(.38+.24*d*d)
        }
        let color=i%4===0?'#fff4b8':d<.36?'#ffb453':d<.7?'#ff6046':'#a881ff'
        const shrink=1-.97*collapse
        const travel=burst*(.12+1.65*f*f)
        const spin=a+t*1.45+d
        const px=(x+.21*y)*shrink+travel*Math.cos(spin)
        const py=(y-.21*x)*shrink+travel*Math.sin(spin)
        if(rise>0){
          if(i<4300){
            // Swept primary feathers, with shorter gold coverts above them.
            const feather=Math.floor(d*23)/22
            const reach=(i%3===0 ? .64 : 1)*f
            const arch=Math.sin(reach*Math.PI)
            x=side*(.04+reach*(1.03-.56*feather)+.018*cos*arch)
            y=.01-.28*arch+reach*(-.78+1.06*feather+.26*beat)+.027*sin*arch
            color=reach<.4?'#fff291':reach<.67?'#ff9137':reach<.88?'#ff4267':'#dd9aff'
          }else if(i<5700){
            const plume=(i%7-3)/3
            y=.06+f*(.94-.32*Math.abs(plume))
            x=f*(.42*plume+.12*Math.sin(7*f-t*4+plume))+.022*cos
            color=f>.65?'#ff528c':'#ffad47'
          }else{
            // A curved neck, crest and right-facing beak.
            y=.24-.66*f
            x=.064*cos*(1-.65*f)+.09*f*f
            if(i%5===0){x=.09+.12*f;y=-.39+.05*f+.025*sin*(1-f)}
            if(i%5===1){x=.09-.2*f;y=-.4-.13*f*f+.016*sin}
            color='#fff5b5'
          }
          y+=.045*beat
        }
        plot(px*(1-rise)+x*rise,py*(1-rise)+y*rise,i%101?1.12:3,color,a)
      }
    }
  }
  const rareScene=['A black hole erupts into a phoenix of starlight',rebirth,9.6]
  const collectionKey='spectrum.scenes.v1'
  const complete=(1<<scenes.length)-1
  let discovered=0,onDiscovery
  const bonusBit=1<<scenes.length
  function readCollection(){
    try{discovered|=Number(localStorage.getItem(collectionKey))&(complete|bonusBit)}catch{}
  }
  readCollection()
  function rememberScene(scene){
    const index=scene===rareScene?scenes.length:scenes.indexOf(scene)
    if(index<0)return
    readCollection()
    if(discovered&(1<<index))return
    discovered|=1<<index
    try{localStorage.setItem(collectionKey,String(discovered))}catch{}
    onDiscovery?.(index)
  }
  // Keep scene order stable: each index corresponds to a saved discovery bit.
  const regularScenes=[
    {name:'Butterfly',rarity:'Common',weight:40},
    {name:'Galaxy',rarity:'Uncommon',weight:27},
    {name:'Saturn',rarity:'Rare',weight:18},
    {name:'Jellyfish',rarity:'Epic',weight:10},
    {name:'Bloom',rarity:'Mythic',weight:5}
  ].map((item,i)=>({...item,scene:scenes[i]}))
  function collectionItems(){
    const items=regularScenes.map((item,i)=>discovered&(1<<i)?item:{})
    if(discovered&bonusBit)items.push({scene:rareScene,name:'Phoenix',rarity:'Celestial'})
    return items
  }
  let previousScene
  function nextScene(){
    if((discovered&complete)===complete&&previousScene!==rareScene&&Math.random()<.02){
      previousScene=rareScene
      return rareScene
    }
    // Draw proportionally from the remaining weights after excluding the last scene.
    const choices=regularScenes.filter(item=>item.scene!==previousScene)
    let roll=Math.random()*choices.reduce((total,item)=>total+item.weight,0)
    for(const {scene,weight} of choices){
      roll-=weight
      if(roll<0){
        previousScene=scene
        return scene
      }
    }
  }
  function countTap(now){
    streak=now-lastTap<900?streak+1:1
    lastTap=now
    if(streak<5)return
    streak=0
    startFlight(now)
  }
  function startFlight(now,replay){
    const canvas=document.createElement('canvas')
    const ctx=canvas.getContext('2d')
    if(!ctx)return
    endFlight()
    const scene=replay||nextScene()
    const [label,create,duration=5.6]=scene
    canvas.className='spectrum-flight'
    canvas.setAttribute('role','img')
    canvas.setAttribute('aria-label',label)
    document.body.append(canvas)
    flight={canvas,ctx,start:now,scene,duration,render:create()}
    if(navSymbol){
      const preview=document.createElement('canvas')
      preview.width=preview.height=72
      const mini=preview.getContext('2d')
      if(mini){
        mini.globalCompositeOperation='lighter'
        flight.mini=mini
        navSymbol.append(preview)
      }
    }
  }
  function drawFlight(now,still,origin=atomButton){
    const {canvas,ctx,start,render,duration,scene,mini}=flight
    const t=Math.max(0,(now-start)/1000)
    if(t>duration)return endFlight(false)
    if(still&&flight.still)return
    flight.still=still
    const w=canvas.clientWidth,h=canvas.clientHeight
    const ratio=Math.min(devicePixelRatio||1,1.5)
    if(canvas.width!==Math.round(w*ratio)||canvas.height!==Math.round(h*ratio)){
      canvas.width=Math.round(w*ratio)
      canvas.height=Math.round(h*ratio)
      ctx.scale(ratio,ratio)
    }
    ctx.clearRect(0,0,w,h)
    const box=origin.getBoundingClientRect()
    const ox=box.left+box.width/2,oy=box.top+box.height/2
    const space=origin===atomButton?panel.getBoundingClientRect().left:w
    const span=space>330?space:w
    const size=still?26:Math.min(span*.36,h*.34,260)
    const progress=still?1:Math.min(1,t/1.45,(duration-t)/1.35)
    const p=progress*progress*(3-2*progress),curl=4*p*(1-p)
    const cx=still?ox:ox+(span*.5-ox)*p+size*.1*Math.sin(t*2)*p
    const cy=still?oy:oy+(h*.48-oy)*p+size*(.06*Math.cos(t*4)*p-.27*curl)
    const glow=ctx.createRadialGradient(cx,cy,0,cx,cy,size*1.45)
    if(scene===rareScene&&!still){
      const heat=Math.min(1,Math.max(0,(t-3.5)*1.5))
      glow.addColorStop(0,'rgb('+Math.round(100*heat)+',4,20)')
      glow.addColorStop(.19,'#080317')
      glow.addColorStop(.26,'#4a193b')
    }else glow.addColorStop(0,still?'#10172a':'#2c225c')
    glow.addColorStop(.62,'#091325df')
    glow.addColorStop(1,'#08112a00')
    ctx.globalAlpha=p
    ctx.fillStyle=glow
    ctx.fillRect(0,0,w,h)
    ctx.globalCompositeOperation='lighter'
    const scale=size*p,scatter=curl*size*.67
    // Project the very same stars into the header. No second scene or clock.
    if(mini){
      mini.clearRect(0,0,72,72)
      navSymbol.style.setProperty('--scene-mix',String(p))
    }
    render(still?0:t,(x,y,r,color,phase)=>{
      const px=cx+x*scale+scatter*Math.sin(phase+t*5)
      const py=cy+y*scale+scatter*Math.cos(phase+t*5)
      const radius=Math.max(.45,r*size/220)
      const shimmer=.63+.36*Math.sin(phase+t*5)
      ctx.globalAlpha=still ? .62 : Math.min(1,p*6)*shimmer
      ctx.fillStyle=color
      ctx.fillRect(px-radius,py-radius,2*radius,2*radius)
      if(mini){
        const k=29/size
        const dot=Math.max(.65,r*.62)
        mini.globalAlpha=ctx.globalAlpha*.78
        mini.fillStyle=color
        mini.fillRect(36+(px-cx)*k-dot/2,36+(py-cy)*k-dot/2,dot,dot)
      }
      if(r>2){
        ctx.globalAlpha*=.16
        ctx.fillRect(px-4*radius,py-radius/2,8*radius,radius)
        ctx.fillRect(px-radius/2,py-4*radius,radius,8*radius)
      }
    })
    ctx.globalCompositeOperation='source-over'
    if(!flight.seen&&p>.05&&w&&h&&(scene!==rareScene||still||t>=5.6)){
      rememberScene(scene)
      flight.seen=true
    }
  }
  function drawReaction(){
    if(!remaining.length)remaining=[...reactions]
    // Draw without replacement, including across the boundary between rounds.
    const options=remaining.filter(effect=>effect!==lastReaction)
    lastReaction=options[Math.floor(Math.random()*options.length)]
    remaining.splice(remaining.indexOf(lastReaction),1)
    return lastReaction
  }
  function clearTap(){
    clearTimeout(tapTimer)
    for(const target of [atomButton,navSymbol]){
      if(!target)continue
      target.classList.remove('is-tapped')
      delete target.dataset.reaction
    }
  }
  atomButton.addEventListener('click',playAtom)
  function playAtom(){
    clearDiscoveryGlow()
    countTap(performance.now())
    if(!panelOpen&&flight&&streak===0)animateMark()
    clearTap()
    const reaction=drawReaction()
    for(const target of [atomButton,navSymbol]){
      if(!target)continue
      target.dataset.reaction=reaction
      target.classList.add('is-tapped')
    }
    tapTimer=setTimeout(clearTap,1050)
  }
  const albumButton=guide.querySelector('.guide-album-toggle')
  const album=guide.querySelector('.guide-album')
  const backToChat=album.querySelector('button')
  const shelf=album.querySelector('.guide-shelf')
  function showStar(){
    albumButton.classList.toggle('has-stars',!!discovered)
  }
  // Store only the latest unseen index. Old collections start with no reminder.
  const unseenKey='spectrum.unseen.v1'
  let unseenIndex=null
  function renderReminder(){
    if(!navPlay)return
    const rarity=unseenIndex===null?null:collectionItems()[unseenIndex]?.rarity
    if(rarity)navPlay.dataset.unseen=rarity
    else delete navPlay.dataset.unseen
    updatePlayLabel(panelOpen)
  }
  function restoreReminder(){
    readCollection()
    try{
      const saved=localStorage.getItem(unseenKey)
      unseenIndex=saved===null?null:Number(saved)
    }catch{} // Storage may be unavailable. Keep the current tab's reminder.
    renderReminder()
  }
  function setReminder(index){
    unseenIndex=index
    try{
      if(index===null)localStorage.removeItem(unseenKey)
      else localStorage.setItem(unseenKey,String(index))
    }catch{}
    renderReminder()
  }
  const discovery=guide.querySelector('.guide-discovery')
  const discoveryHeader=discovery.parentNode
  guide.append(discovery)
  let noticeTimer,glowTimer
  function clearDiscoveryGlow(){
    clearTimeout(glowTimer)
    if(!navSymbol?.classList.contains('is-discovery'))return
    navSymbol.classList.remove('is-discovery')
    delete navSymbol.dataset.rarity
  }
  function celebrateDiscovery(rarity){
    if(!navSymbol)return
    // Let the discovery take over from the fifth tap, then reveal the miniature.
    clearTap()
    navSymbol.dataset.rarity=rarity
    navSymbol.classList.add('is-discovery')
    glowTimer=setTimeout(clearDiscoveryGlow,1600)
  }
  function clearNotice(){
    clearDiscoveryGlow()
    clearTimeout(noticeTimer)
    discovery.replaceChildren()
  }
  onDiscovery=index=>{
    setReminder(index)
    showStar()
    clearNotice()
    const notice=document.createElement('button')
    notice.type='button'
    notice.setAttribute('aria-controls','guide-collection')
    notice.innerHTML=`<svg width="26" height="26" viewBox="0 0 28 28" fill="currentColor" aria-hidden="true">
      <path d="M11 3Q12 14 22 15Q12 16 11 27Q10 16 0 15Q10 14 11 3M22 0L23 5L28 6L23 7L22 12L21 7L16 6L21 5Z"/>
    </svg><span><strong></strong><small>Added to Star Collection</small></span><b aria-hidden="true">→</b>`
    const {name,rarity}=collectionItems()[index]
    const title=notice.querySelector('strong')
    title.textContent=name
    if(rarity){
      celebrateDiscovery(rarity)
      notice.dataset.rarity=rarity
      const badge=document.createElement('em')
      badge.textContent=rarity
      title.after(badge)
    }
    if(rarity==='Mythic'){
      for(let i=0;i<14;i++){
        const spark=document.createElement('i')
        spark.setAttribute('aria-hidden','true')
        spark.style.setProperty('--x',(i%7-3)*32+'px')
        spark.style.setProperty('--y',(i<7?-1:1)*(48+i%3*9)+'px')
        spark.style.setProperty('--delay',(.22+i%7*.09)+'s')
        notice.append(spark)
      }
    }
    notice.onclick=openAlbum
    function pause(){
      clearTimeout(noticeTimer)
      notice.classList.remove('leaving')
    }
    function schedule(){
      pause()
      noticeTimer=setTimeout(()=>{
        if(document.activeElement===notice||notice.matches(':hover'))return
        notice.classList.add('leaving')
        noticeTimer=setTimeout(clearNotice,270)
      },5000)
    }
    notice.onfocus=notice.onpointerenter=pause
    notice.onblur=notice.onpointerleave=schedule
    discovery.append(notice)
    schedule()
  }
  showStar()
  let albumOpen=false,albumMotion=null
  function settleAlbum(){
    albumMotion?.cancel()
    albumMotion=null
    syncIcon()
    if(!albumOpen){
      album.hidden=true
      if(album.parentNode===guide)panel.append(album)
    }
  }
  function moveAlbum(){
    albumMotion=surfaceMotion(album,navPlay,albumOpen,albumMotion)
    if(!albumMotion)return settleAlbum()
    syncIcon()
    albumMotion.onfinish=event=>{
      if(event.target===albumMotion&&albumMotion.playState==='finished')settleAlbum()
    }
  }
  function hideAlbum(focus=false){
    if(!albumOpen)return
    albumOpen=false
    focusedCard=hoveredCard=null
    previewCard(null)
    album.inert=true
    const standalone=album.parentNode===guide
    if(standalone){
      updatePlayLabel(false)
      moveAlbum()
    }else{
      for(const child of panel.children)if(child!==album)child.inert=false
      albumButton.setAttribute('aria-expanded','false')
      settleAlbum()
    }
    if(focus)(standalone?navPlay:albumButton)?.focus({preventScroll:true})
  }
  let activeCard=null,focusedCard=null,hoveredCard=null
  function previewCard(card){
    if(!albumOpen)card=null
    if(card===activeCard)return
    activeCard?.draw?.(0)
    activeCard=card
    if(navSymbol){
      if(card&&!panelOpen)navSymbol.dataset.rarity=card.tile.dataset.rarity
      else delete navSymbol.dataset.rarity
    }
    if(!card)return
    card.start=performance.now()
    card.last=-Infinity
    if(!panelOpen&&card.draw)animateMark()
  }
  function miniature(scene,tile){
    const card={tile}
    tile.onpointerenter=()=>{hoveredCard=card;previewCard(card)}
    tile.onfocus=()=>{focusedCard=card;previewCard(card)}
    tile.onpointerleave=()=>{
      if(hoveredCard!==card)return
      hoveredCard=null
      previewCard(focusedCard)
    }
    tile.onblur=()=>{
      if(focusedCard!==card)return
      focusedCard=null
      previewCard(hoveredCard)
    }
    const canvas=document.createElement('canvas')
    canvas.width=canvas.height=144
    canvas.setAttribute('aria-hidden','true')
    const c=canvas.getContext('2d')
    if(c){
      c.globalCompositeOperation='lighter'
      c.globalAlpha=.65
      const render=scene[1]()
      const plot=(x,y,r,color)=>{
        c.fillStyle=color
        c.fillRect(72+x*60,72+y*60,Math.max(1,r*.72),Math.max(1,r*.72))
      }
      function draw(t){
        c.clearRect(0,0,144,144)
        // Condense the collapse on hover, then let the wings beat in real time.
        const time=scene===rareScene&&t>0 ? 2.4+t+Math.min(t,1.6) : t
        render(time,plot)
      }
      draw(0)
      card.draw=draw
    }
    return canvas
  }
  function openAlbum(){
    if(albumOpen)return
    // A new in-chat view can interrupt the standalone shelf's return flight.
    if(panelOpen&&albumMotion)settleAlbum()
    albumOpen=true
    clearTap()
    clearNotice()
    endFlight()
    readCollection()
    setReminder(null)
    showStar()
    const items=collectionItems()
    const found=items.filter(item=>item.scene).length
    album.querySelector('.guide-count').textContent=found+' of '+items.length+' discovered'
    shelf.replaceChildren()
    items.forEach(({name,scene,rarity},i)=>{
      const tile=document.createElement(scene?'button':'div')
      const label=document.createElement('span')
      tile.className='guide-tile'
      if(scene){
        tile.type='button'
        tile.setAttribute('aria-label','Replay '+name+(rarity?', '+rarity:''))
        tile.append(miniature(scene,tile))
        label.textContent=name
        tile.onclick=()=>{
          hideAlbum(true)
          startFlight(performance.now(),scene)
          if(!panelOpen)animateMark()
        }
      }else{
        const star=document.createElement('i')
        star.setAttribute('aria-hidden','true')
        star.textContent='✧'
        tile.append(star)
        label.textContent='Unfound '+(i+1)
      }
      tile.append(label)
      if(rarity){
        const tier=document.createElement('small')
        tier.className='guide-tier'
        tile.dataset.rarity=rarity
        tier.dataset.rarity=rarity
        tier.textContent=rarity
        tile.append(tier)
      }
      shelf.append(tile)
    })
    backToChat.textContent=panelOpen?'← Back to chat':'✕ Close collection'
    if(panelOpen){
      albumButton.setAttribute('aria-expanded','true')
      for(const child of panel.children)if(child!==album)child.inert=true
    }else{
      // Keep the collection outside the hidden, inert conversation.
      if(album.parentNode!==guide)guide.append(album)
      updatePlayLabel(false)
    }
    album.hidden=false
    album.inert=false
    album.scrollTop=0
    if(!panelOpen)moveAlbum()
    backToChat.focus({preventScroll:true})
  }
  albumButton.onclick=openAlbum
  backToChat.onclick=()=>hideAlbum(true)
  function welcomeWave(){
    const button=document.createElement('button')
    button.type='button'
    button.className='guide-wave'
    button.innerHTML='<canvas width="660" height="168" aria-hidden="true"></canvas><span>✧ Surprise me</span>'
    button.onpointermove=e=>{
      const box=button.getBoundingClientRect()
      center=(e.clientX-box.left)/box.width
      energy=1
    }
    button.onpointerleave=()=>{center=.5}
    button.onclick=()=>answer('Surprise me')
    messages.append(button)
    wave=button.querySelector('canvas').getContext('2d')
  }
  function drawWave(time){
    const c=wave
    c.clearRect(0,0,660,168)
    c.globalCompositeOperation='lighter'
    const palette=['#79eed9','#81baff','#b8a1ff','#ffab84']
    for(let k=0;k<24;k++){
      const color=palette[k%4]
      c.strokeStyle=color+(k%6?'54':'df')
      c.lineWidth=k%6?1.2:2.4
      c.beginPath()
      for(let x=0;x<=660;x+=3){
        const u=x/660
        const amplitude=(41+energy*26*Math.exp(-50*(u-center)**2))*Math.sin(Math.PI*u)**1.4
        const y=84+amplitude*(Math.sin(13*u+time+k*.14)+.44*Math.cos(21*u-time*1.5+k*.22))
        c.lineTo(x,y)
        if(k%3===0&&Math.abs(u-((time*.13+k*.257)%1))<.0023){
          c.fillStyle=color
          c.fillRect(x-3,y-3,6,6)
        }
      }
      c.stroke()
    }
    energy*=.94
  }
  // Use the existing orbit clock so changes of speed never jump the electrons.
  let atomPhase=0,atomTime=null,atomSpeed=1,answerTime=0
  let navMark=null,navDots=[]
  let lastEdit=-Infinity
  function listenToEdit(hasText){
    lastEdit=hasText?performance.now():-Infinity
    if(mark.dataset.state!=='thinking')atomState(hasText?'listening':'idle')
  }
  function atomState(state){
    mark.dataset.state=state
    if(navMark&&panelOpen)navMark.dataset.state=state
    if(state==='answered')answerTime=performance.now()
    if(state==='idle'||state==='thinking')lastEdit=-Infinity
    if(state==='idle')atomSpeed=1
  }
  async function respondWithAtom(raw,starter,handler=respond){
    const version=epoch
    atomState('thinking')
    try{
      await handler(raw,starter)
      if(version===epoch)atomState(panelOpen?'answered':'idle')
    }catch(error){
      if(version===epoch)atomState('idle')
      throw error
    }
  }
  function advanceAtom(now,still){
    const dt=atomTime===null?0:Math.min(64,Math.max(0,now-atomTime))
    atomTime=now
    const elapsed=now-answerTime
    const sinceEdit=Math.max(0,now-lastEdit)
    if(mark.dataset.state==='listening'&&sinceEdit>=1500)atomState('idle')
    if(mark.dataset.state==='answered'&&elapsed>=850)atomState(sinceEdit<1500?'listening':'idle')
    if(still)return
    const listening=mark.dataset.state==='listening'
    if(listening){
      const scale=String(1+0.65*Math.exp(-sinceEdit/210))
      mark.style.setProperty('--listen-scale',scale)
      navMark?.style.setProperty('--listen-scale',scale)
    }
    const speed=mark.dataset.state==='thinking'?4.5:
      listening?1+1.9*Math.exp(-sinceEdit/530):
      mark.dataset.state==='answered'?1+5*Math.exp(-elapsed/230):1
    atomSpeed+=(speed-atomSpeed)*(1-Math.exp(-dt/95))
    atomPhase+=dt*.0016*atomSpeed
  }
  function orbitFrame(now){
    if(!panelOpen&&!flight&&!activeCard)return
    const still=document.body.classList.contains('quiet')||matchMedia('(prefers-reduced-motion: reduce)').matches
    // Only the highlighted miniature needs frames. Reuse the atom's animation loop.
    if(activeCard?.draw&&!still&&now-activeCard.last>=40){
      activeCard.last=now
      activeCard.draw((now-activeCard.start)/1000)
    }
    if(flight)drawFlight(now,still,panelOpen?atomButton:navPlay)
    if(!panelOpen){
      if(flight||(activeCard?.draw&&!still))orbitId=requestAnimationFrame(orbitFrame)
      return
    }
    if(wave&&wave.canvas.isConnected)drawWave(still?0:now*.0014)
    advanceAtom(now,still)
    satellites.forEach((group,i)=>{
      const a=atomPhase*(1+i*.28)+i*2.1
      const x=Math.cos(a),y=Math.sin(a)
      group.firstChild.setAttribute('cx',20*x)
      group.firstChild.setAttribute('cy',8*y)
      if(navDots[i]){
        navDots[i].setAttribute('cx',9*x)
        navDots[i].setAttribute('cy',3.7*y)
      }
    })
    orbitId=requestAnimationFrame(orbitFrame)
  }
  let orbitId=0
  function animateMark(){
    cancelAnimationFrame(orbitId)
    atomTime=null
    if(panelOpen)orbitFrame(performance.now())
    else if(flight||activeCard)orbitId=requestAnimationFrame(orbitFrame)
  }
  function suggest(label,action){
    const b=document.createElement('button')
    b.type='button'
    b.className='site-guide__prompt'
    b.textContent=label
    b.onclick=action
    prompts.append(b)
  }
  function choices(){
    shuffle.hidden=!!section
    prompts.replaceChildren()
    if(!section){
      const items=rotatePrompts('home',suggestions.map(question=>({question})),4)
      items.forEach(({question})=>suggest(question,()=>answer(question)))
      return
    }
  }
  // Inner pages share a tab-local thread. Store plain text and catalog positions only.
  const threadKey='spectrum.chat.v1'
  const blankThread=()=>({turns:[],topic:null,previous:null,list:[]})
  let thread=blankThread(), epoch=0, catalog=[], queue=Promise.resolve()
  const reset=document.createElement('button')
  reset.type='button'
  reset.className='guide-reset'
  reset.textContent='↺ Reset'
  reset.setAttribute('aria-label','Reset conversation')
  reset.title='Clear this conversation and start over'
  const note=guide.querySelector('.site-guide__note'), originalNote=note.textContent
  const cloudNote='For AI answers, Cloudflare receives the question, topic and site excerpts. Reset clears this tab’s chat.'
  function readThread(){
    try{
      const data=JSON.parse(sessionStorage.getItem(threadKey))
      if(Array.isArray(data?.turns)&&Array.isArray(data.list))thread=data
      note.textContent=location.protocol==='https:'?cloudNote:'Website and selected linked sources · Reset clears this tab’s chat.'
    }catch{note.textContent='Memory is limited to this page. Answers come from the site and linked sources.'}
  }
  function saveThread(){
    try{sessionStorage.setItem(threadKey,JSON.stringify(thread))}
    catch{note.textContent='Memory is limited to this page. Answers come from the site and linked sources.'}
  }
  reset.onclick=()=>{
    clearTap()
    clearNotice()
    hideAlbum()
    endFlight()
    epoch++
    atomState('idle')
    thread=blankThread()
    try{sessionStorage.removeItem(threadKey)}catch{}
    messages.replaceChildren()
    input.value=''
    lastSource=null
    initialized=false
    wave=null
    choices()
    welcome()
    input.focus()
  }
  function paintTurn(turn){
    message(turn.ask,'user')
    const card=message('')
    if(turn.title){
      const h=document.createElement('strong')
      h.textContent=turn.title
      card.append(h)
    }
    const body=document.createElement('p')
    body.textContent=turn.text
    card.append(body)
    if(turn.quote){
      const details=document.createElement('details')
      const summary=document.createElement('summary')
      summary.textContent='View supporting passage'
      const quote=document.createElement('p')
      quote.textContent=turn.quote
      details.append(summary,quote)
      card.append(details)
    }
    const find=turn.page===location.href&&turn.find&&section.finds().find(f=>f.title===turn.find)
    if(find){
      const button=document.createElement('button')
      button.className='guide-follow'
      button.textContent=find.label+' ↗'
      button.onclick=()=>{toggle(false);find.open()}
      card.append(button)
    }else for(const id of turn.links||[]){
      const entry=catalog[id]
      if(!entry?.href)continue
      const link=document.createElement('a')
      link.className='site-guide__result'
      link.href=entry.href
      link.textContent=entry.title+' ↗'
      link.onclick=()=>toggle(false)
      card.append(link)
    }
    messages.scrollTop=messages.scrollHeight
  }
  // A question is available only if its answer exists in the current source
  // or in a closely related story. The patterns match prose, not catalog positions.
  const questionBank=[
    [/^Thank you to Braulio/i,'Who helped bring the talk to QubitHUB?'],
    [/^Thanks to DTU/i,'Who organized the decoder hackathon?'],
    [/^On October 7, I went to Stanford/i,'Which talk did he attend at Q-FARM?'],
    [/^I left wanting to understand/i,'What did he want to learn after DEFCON?'],
    [/^My path into quantum/i,'How did he get into quantum computing?'],
    [/^I.m applying to PhD/i,'What does he want to study next?'],
    [/^I.m a graduate student/i,'Where does he study?'],
    [/^Quantum chemistry independent study/i,'Who advises the chemistry project?'],
    [/^I use PyTorch/i,'What does he study with PyTorch?'],
    [/^I study how DFTBML/i,'What is his chemistry project about?'],
    [/^Carnegie Mellon describes Prof. David/i,'What does Prof. Yaron study?'],
    [/^In 50 preregistered jobs/i,'What did the IonQ tests show?'],
    [/^I separate two guarantees/i,'How do the two guarantees differ?'],
    [/^The topology simulations/i,'How large were the networks?'],
    [/^I brought an egg carton/i,'Why bring an egg carton?'],
    [/^Checking the fidelity/i,'Why can’t you check every pair?'],
    [/^The model-free certificate/i,'How do hidden tests work?'],
    [/^The model-based guard/i,'How does the guard work?'],
    [/^The distinction has a cost/i,'What does testing cost?'],
    [/^I began with reinforcement/i,'Why did he move beyond routing?'],
    [/^The companion Zenodo/i,'Where is the research code?'],
    [/^Independent Study,.*with Prof/i,'Who advised the network study?'],
    [/^The proposed fix combines/i,'How does the proxy help?'],
    [/^Handshake latency/i,'What speedup is he targeting?'],
    [/^Post-quantum cryptographic certificates/i,'Why are large certificates a problem?'],
    [/^Master.s Thesis,.*Advisors/i,'Who advises the thesis?'],
    [/^Thesis defense and final/i,'When is the defense planned?'],
    [/^His advice changed/i,'What was Amit’s interview advice?'],
    [/^I recently had.*visit Google/i,'Who showed him around Google?'],
    [/^The campus is designed/i,'What was the Google campus like?'],
    [/^That perspective makes/i,'How did his interview prep change?'],
    [/^As impressive as the building/i,'What mattered most on the visit?'],
    [/^At DuQuantum at Duke/i,'What did Team Popeyes win?'],
    [/^The moment I remember most/i,'What happened at 5:30 a.m.?'],
    [/^We had 24 hours/i,'What was the 24-hour challenge?'],
    [/^I rebuilt the textbook/i,'How did he adapt the circuit for Willow?'],
    [/^I tested and merged/i,'How did the team combine its work?'],
    [/^Gate count mattered/i,'Why wasn’t gate count enough?'],
    [/^The game.s central mechanic/i,'How does the game use interference?'],
    [/^The Last Call received/i,'What did The Last Call win?'],
    [/^The Last Call, which I built/i,'Who built The Last Call?'],
    [/^Someone is outside/i,'How does the game start?'],
    [/^Listen: recombine/i,'What happens if you listen?'],
    [/^Trace: record/i,'What happens if you trace the call?'],
    [/^Erase: read/i,'What does Erase do?'],
    [/^The AR version/i,'How was AR tested?'],
    [/^The game is the front end/i,'What runs behind Phase Hunter?'],
    [/^The team name has a history/i,'Where did the team name come from?'],
    [/^The three certificates/i,'Which Q-SITE awards did they earn?'],
    [/^Our decoder used/i,'How did the decoder work?'],
    [/^Team Popeyes placed second/i,'How did the decoder team place?'],
    [/^We started with a classical/i,'How did they model the portfolio?'],
    [/^My contribution focused/i,'What was Tanish’s role?'],
    [/^My team placed third/i,'How did they place at YQuantum?'],
    [/^The quantum chemistry portion/i,'Which lab stood out?'],
    [/^I.m excited to share.*Quantum Excellence/i,'How did he earn the badge?'],
    [/^What stayed with me was the set/i,'Which trade-offs stood out?'],
    [/^The best part of the visit.*Zhou/i,'What did he discuss with Prof. Zhou?'],
    [/^Stanford Q-FARM describes/i,'What was Zhou’s seminar about?'],
    [/^I attended Stanford DEFCON/i,'What stood out at DEFCON?'],
    [/^Stanford DEFCON lists/i,'Who gave the keynote?'],
    [/^Standard active quantum/i,'How does active correction work?'],
    [/^The framework begins/i,'How does AutoQEC work?'],
    [/^This talk gave me/i,'What did he take away from the talk?'],
    [/^I also asked her what skills/i,'What skills do tech companies value?'],
    [/^She spoke about the importance/i,'What did Arushi say about connections?'],
    [/^The connection to AI/i,'How did the seminar connect to AI?'],
    [/^I last studied biology/i,'What was his biology background?'],
    [/^Anthony Chen from/i,'What did Anthony Chen present?'],
    [/^The poster session/i,'What did he see at the poster session?'],
    [/^Ran penetration testing/i,'What did he do in his security internship?'],
    [/^Supported content strategy/i,'How did he use AI in his internship?'],
    [/^On the practicum team/i,'What is Cyber SimLab?']
  ]
  const relatedTopics=[
    /entangled pair|delivered entanglement|quantum network promise/i,
    /chemical Hamiltonians|David Yaron/i,/DuQuantum|Dicke-state circuits/i,
    /The Last Call|Best of Quantum Playground/i,/Phase Hunter|Q-SITE Hacks/i,
    /portfolio|YQuantum/i,/Stanford DEFCON/i,/Q-FARM|Harry.*Zhou/i,
    /Cyber SimLab|Cybersecurity Competition|Penetration Testing|SEO & AI Intern/i,
    /Student Ambassador|^About$/i
  ]
  // Build the first questions from the current view, before a topic exists.
  // Each button carries a local passage, document, or interactive page action.
  function pageQuestions(view,dom){
    const key=view.key
    const finds=view.finds()
    const questions=[]
    function add(question,target){
      if(question&&!questions.some(q=>q.question===question))questions.push({question,...target})
    }
    function passages(entry){
      if(!entry)return
      entry.passages.forEach(({text},index)=>{
        const question=questionBank.find(([pattern])=>pattern.test(text))?.[1]
        // Story hooks can be shortened versions of the same archive paragraph.
        if(questions.some(q=>q.find&&text.startsWith(q.find.body.slice(0,40))))return
        if(question)add(question,{id:catalog.indexOf(entry),index})
      })
    }
    const visible=selector=>[...dom.querySelectorAll(selector)]
    if(key==='intro'){
      add('What does Tanish research?',{command:'Current research'})
      add('What are his latest posts?',{command:'Latest posts'})
      add('Who is Tanish?',{command:'Who is Tanish?'})
      add('What does he model in chemistry?',{command:'Chemistry'})
      add('Can I see his résumé?',{doc:direct.resume})
      add('How can I reach Tanish?',{doc:direct.contact})
      add('Where is his academic CV?',{doc:direct.cv})
    }else if(key==='about'){
      passages(catalog.find(e=>e.kind==='section'&&e.href.endsWith('#about')))
    }else if(key==='map'){
      add('How can a network verify entanglement?',{command:'Networks'})
      add('What does he model in chemistry?',{command:'Chemistry'})
      add('What is his thesis about?',{command:'Security'})
    }else if(key==='posts'){
      const cards=visible('#posts .post-card:not([hidden]) .post-title a')
      const stories=cards.map(a=>catalog.find(e=>e.kind==='post'&&new URL(e.href).pathname===new URL(a.href,location.href).pathname))
      for(const story of stories){
        const count=questions.length
        passages(story)
        if(stories.length>1)questions.splice(count+1)
      }
      if(questions.length<3){
        add('What are the latest posts?',{command:'Latest posts'})
        add('Where can I browse all the posts?',{doc:direct.posts})
      }
    }else if(key==='recruiters'){
      add('Can I see his résumé?',{doc:direct.resume})
      add('Where is his academic CV?',{doc:direct.cv})
      add('How can I reach Tanish?',{doc:direct.contact})
    }else if(key==='contact'||key==='reach'){
      add('How can I reach Tanish?',{doc:direct.contact})
      add('What could I ask about quantum games?',{find:finds[0]})
      add('What could I ask about networks?',{find:finds[1]})
      add('How could I start a research conversation?',{find:finds[2]})
    }else{
      const labels={
        carton:['How likely is one test to find a bad egg?','What does checking cost?','Can a good sample hide a bad egg?'],
        experience:['How did he use AI in his internship?','What did he do in security?'],
        publications:[null,'What is NeuroCrypt?'],
        'entanglement-research':[null,'How close was the model’s prediction?'],
        'chemistry-research':[null,'Why share model parameters?'],
        'security-research':[null,null,'Why compare IPv4 and IPv6?']
      }
      const rows={projects:'.row',publications:'.publication',recognition:'.row, .credential-card'}[key]
      const nodes=rows?visible('#'+key+' :is('+rows+')'):[]
      finds.forEach((find,i)=>{
        if(nodes[i]?.hidden)return
        const question=nodes[i]?.dataset.question||labels[key]?.[i]||find.title
        if(question.endsWith('?'))add(question,{find})
        if(key==='projects'&&nodes.filter(n=>!n.hidden).length===1){
          const entry=catalog.filter(e=>e.kind==='projects')[i]
          const detail=['Who built The Last Call?','What was his role at DuQuantum?','How can learners review AI decisions?','Who built Phase Hunter?','How did he model the portfolio?'][i]
          if(entry?.passages.length)add(detail,{id:catalog.indexOf(entry),index:0})
          if(i===0&&entry)passages(entry)
          const extra=[null,'What did Team Popeyes score?','What decisions need human approval?','What does the notebook compare?','What part of the circuit did he build?'][i]
          if(extra&&entry?.passages.length)add(extra,{id:catalog.indexOf(entry),index:0})
        }
      })
      if(key==='reader'){
        passages(catalog.find(e=>e.kind==='post'&&new URL(e.href).pathname===location.pathname))
      }
      if(key.endsWith('-research'))passages(catalog.find(e=>e.kind==='research'&&e.href.endsWith('#'+key)))
      if(key==='experience'){
        const security=catalog.find(e=>e.kind==='experience'&&e.title.includes('Penetration'))
        if(security)add('What did he find in the Android app?',{id:catalog.indexOf(security),index:0})
      }
      if(key==='publications'&&questions.length<3){
        const papers=catalog.filter(e=>e.kind==='publication')
        nodes.forEach((node,i)=>{
          if(node.hidden||!papers[i])return
          const id=catalog.indexOf(papers[i])
          add('Who wrote the paper?',{id,index:0})
          if(papers[i].passages[2])add('What approach did the paper take?',{id,index:2})
        })
      }
      const leader=key==='recognition'&&nodes.find(n=>n.dataset.group==='Leadership'&&!n.hidden)
      if(leader&&questions.length===1){
        const role=leader.textContent.replace(/\s+/g,' ').trim()
        const entry=catalog.find(e=>e.kind==='recognition'&&e.title==='Student Ambassador')
        if(entry&&role){
          add('When did he become an ambassador?',{role,id:catalog.indexOf(entry)})
        }
      }
      if(key==='recognition'&&questions.length<3&&nodes.some(n=>n.classList.contains('credential-card')&&!n.hidden)){
        passages(catalog.find(e=>e.kind==='post'&&e.title.startsWith('Learning across the quantum stack')))
      }
    }
    return questions
  }
  function pageScope(){
    const key=section.key
    const filter=document.querySelector('#'+key+' .picker [aria-pressed="true"]')?.textContent||''
    const posts=key==='posts'?[...document.querySelectorAll('#posts .post-card:not([hidden]) .post-title a')].map(a=>a.pathname).join(','):''
    return [location.href,filter,posts].join('|')
  }
  let displayedScope=''
  // Remember only the order of public prompt labels, locally in this tab.
  // Move shown labels to the back so unseen ones win even when filters change.
  const promptHistory=new Map()
  function rotatePrompts(key,pool,limit){
    const history=promptHistory.get(key)||[]
    const ordered=[...pool].sort((a,b)=>history.indexOf(a.question)-history.indexOf(b.question))
    // Even a two-question selection should offer something different on reopening.
    const batch=ordered.slice(0,history.length&&pool.length===2?1:limit)
    const labels=batch.map(item=>item.question)
    const recent=history.filter(q=>!labels.includes(q)).concat(labels)
    promptHistory.delete(key)
    promptHistory.set(key,recent.slice(-60))
    if(promptHistory.size>50)promptHistory.delete(promptHistory.keys().next().value)
    return batch
  }
  function showPageQuestions(){
    displayedScope=pageScope()
    prompts.replaceChildren()
    const pool=pageQuestions(section,document)
    shuffle.hidden=pool.length<2
    const items=rotatePrompts(displayedScope,pool,pool.length>=6?3:2)
    for(const item of items)suggest(item.question,()=>answer(item.question,item))
    if(!items.length)suggest('Surprise me',()=>answer('Surprise me'))
    messages.scrollTop=messages.scrollHeight
  }
  function followUps(limit=2){
    const t=thread.topic,entry=catalog[t?.id]
    if(thread.list.length)return []
    // Contact and document requests don't replace the active story, but the
    // next suggestions should reflect the document the visitor just requested.
    const links=thread.turns.at(-1)?.links||[]
    const documents=links.map(i=>catalog[i]).filter(e=>e&&Object.values(direct).includes(e))
    if(documents.length){
      return [
        ['How can I reach Tanish?',direct.contact],
        ['Can I see his résumé?',direct.resume],
        ['Where is his academic CV?',direct.cv]
      ].filter(([,doc])=>!documents.includes(doc)).map(([question,doc])=>({question,doc}))
    }
    const last=thread.turns.at(-1)
    if(last?.links?.length===1&&catalog[last.links[0]]?.href.endsWith('#about')){
      const options=['What was his undergraduate degree?', 'What is his thesis about?', 'When is he applying for a PhD?', 'What is his undergraduate GPA?', 'When will he graduate?']
      const recent=thread.turns.slice(-5).map(t=>t.ask.toLowerCase())
      return options.filter(q=>!recent.includes(q.toLowerCase())).slice(0,limit).map(question=>({question}))
    }
    if(!entry)return []
    const recent=thread.turns.slice(-8)
    const asked=new Set(recent.map(turn=>turn.ask.toLowerCase()))
    const focus=keywords((thread.turns.at(-1)?.ask||'')+' '+(t.text||''))
    const focusNames=keywords(t.text||'').filter(w=>w.length>=5)
    const choices=[]
    const group=relatedTopics.find(re=>re.test(entry.title))
    function scan(doc,id){
      const same=id===t.id
      for(const [index,{text}] of (doc.passages||[]).entries()){
        if(same&&t.seen.includes(index))continue
        if(recent.some(turn=>turn.text.includes(text)||turn.quote&&text.includes(turn.quote)))continue
        let question=questionBank.find(([pattern])=>pattern.test(text))?.[1]
        if(!question&&same&&doc.kind==='publication'&&index===2)question='What approach did the paper take?'
        if(!question&&same&&doc.kind==='publication'&&index===0)question='Who wrote the paper?'
        if(!question||asked.has(question.toLowerCase()))continue
        if(question==='Who built The Last Call?'&&recent.some(turn=>turn.text.includes('Abhinaya Nagalla')))continue
        if(question==='What did Team Popeyes win?'&&recent.some(turn=>turn.text.includes('Best Use of Gemini')))continue
        if(question==='What did The Last Call win?'&&recent.some(turn=>turn.text.includes('Best of Quantum Playground')))continue
        const namedLink=!same&&doc.kind==='linked-source'&&matches(focusNames,doc.title)
        const score=(namedLink?16:same?10:0)+Math.min(5,matches(focus,text))
        choices.push({question,id,index,score})
      }
    }
    scan(entry,t.id)
    if(group)catalog.forEach((doc,id)=>{
      if(id!==t.id&&group.test(doc.title))scan(doc,id)
    })
    return choices.sort((a,b)=>b.score-a.score)
      .filter((item,i,all)=>all.findIndex(other=>other.question===item.question)===i).slice(0,limit)
  }
  function shuffleQuestions(){
    if(shuffle.hidden||(section&&!catalog.length))return
    const top=messages.scrollTop
    const reading=messages.scrollHeight-messages.clientHeight-top>4
    // Restart the feedback even for rapid clicks, without replacing the focused button.
    const animate=!document.body.classList.contains('quiet')&&!matchMedia('(prefers-reduced-motion: reduce)').matches
    if(shuffle.classList.contains('is-shuffling')){
      shuffle.classList.remove('is-shuffling')
      if(animate)void shuffle.offsetWidth
    }
    if(section)refreshQuestions()
    else choices()
    if(animate){
      for(const chip of prompts.children)chip.classList.add('shuffled-question')
      shuffle.classList.add('is-shuffling')
    }
    if(reading)messages.scrollTop=top
  }
  function refreshQuestions(){
    if(thread.turns.at(-1)?.scope===pageScope())nextQuestions(true)
    else showPageQuestions()
  }
  function choiceLabel(entry){
    const areas={'entanglement-research':'Networks','chemistry-research':'Chemistry','security-research':'Security'}
    const name=areas[entry.href.split('#')[1]]||entry.title.split(/ — | · /)[0]
    return excerpt(name,32)
  }
  function nextQuestions(reopened=false){
    shuffle.hidden=thread.list.length>0
    prompts.replaceChildren()
    if(thread.list.length){
      thread.list.slice(0,3).forEach(id=>{
        const label=choiceLabel(catalog[id])
        suggest(label,()=>answer(label))
      })
    }else{
      const pool=followUps(Infinity)
      const key=displayedScope+'|topic:'+thread.topic?.id
      if(!reopened)promptHistory.delete(key)
      if(reopened&&pool.length<3){
        const topic=catalog[thread.topic?.id]
        if(topic&&thread.topic.index>=0)pool.push({question:'Where can I read the original?',command:'Source'})
        const browse={research:['What else is he researching?','Current research'],publication:['Which other papers has he written?','Publications'],projects:['What else has he built?','Projects'],experience:['Where else has he worked?','Experience'],recognition:['What else has he won?','Awards'],post:['What are his latest posts?','Latest posts']}
        const [question,command]=browse[topic?.kind]||['What is he researching?','Current research']
        pool.push({question,command})
        if(pool.length===1)pool.push({question:'Where can I find his writing?',doc:direct.posts})
      }
      const items=rotatePrompts(key,pool,2)
      for(const item of items)suggest(item.question,()=>answer(item.question,item))
      if(!items.length){
        const kind=catalog[thread.topic?.id]?.kind
        const browse={publication:'Publications',projects:'Projects',experience:'Experience',recognition:'Awards',post:'Latest posts'}[kind]||'Current research'
        suggest(browse,()=>answer(browse))
      }
      if(thread.previous&&items.length<2)suggest('Previous topic',()=>answer('Previous topic'))
    }
    suggest('✧ Another find',()=>answer('Another find'))
    messages.scrollTop=messages.scrollHeight
  }
  const useful=p=>p.text.length>=45&&!/^(thank|i.m grateful|looking forward|watch |download |verify |view the|https?:)/i.test(p.text)
  const keywords=s=>[...new Set(words(s.replace(/\b(he|his|her|she|they|their|them|that|there|those|then|its|why|was|were|has|had|have|about|more|else|other|really|would|could|also|and|when|which|give|some|said|says|talk|happened|one|been|further|detail[s]?|work[s]?|next|got|into|very|example|like)\b/gi,' ')))]
  const matches=(terms,text)=>{
    const set=new Set(words(text))
    return terms.filter(w=>set.has(w)).length
  }
  function remember(id,index,text){
    if(thread.topic?.id!==id){
      if(thread.topic)thread.previous=thread.topic
      thread.topic={id,seen:[]}
    }
    const t=thread.topic
    t.text=text
    t.index=index
    if(index>=0&&!t.seen.includes(index))t.seen.push(index)
  }
  // Correct only unambiguous near matches. Preserve existing words, numbers and URLs.
  let lexicon
  function conversationalQuery(raw){
    if(!lexicon){
      const known=new Set(),targets=new Set()
      const add=(text,set)=>{for(const w of text.toLowerCase().match(/[a-z]+/g)||[])set.add(w)}
      for(const e of catalog){
        add(e.search||'',known)
        add(e.title,targets)
      }
      add('tanish rajpal research researches resources projects awards publications papers resume contact education experience internships advisor advisors supervisor collaborators teammates interview advice lessons learned studying studies studying graduate university google campus chemistry security networks authentication hamiltonians molecules molecular entanglement verification quantum chemistry hardware thesis advisor details explain second third first fourth previous summarize please about more tell which when where what team project',targets)
      lexicon={known,targets}
    }
    const {known,targets}=lexicon
    function near(a,b){
      if(Math.abs(a.length-b.length)>1)return false
      if(a.length<b.length)return near(b,a)
      let i=0
      while(i<b.length&&a[i]===b[i])i++
      if(a.length>b.length)return a.slice(i+1)===b.slice(i)
      return a.slice(i+1)===b.slice(i+1)||
        (a[i]===b[i+1]&&a[i+1]===b[i]&&a.slice(i+2)===b.slice(i+2))
    }
    const q=compact(raw).toLowerCase().replace(/’/g,"'")
    if(/https?:|@/.test(q))return q
    return q.replace(/^(?:(?:hey|hi|sorry|oops|actually|no|wait|i meant|i mean|rather|not that one|please)[ ,!]+)+/,'')
      .replace(/^(?:can|could|would) (?:you|u) (?:please )?/,'')
      .replace(/\b(?:pls|plz|please)\b[.!?]*$/,'')
      .replace(/\b(?:whats|what's)\b/g,'what is').replace(/\bwho's\b/g,'who is')
      .replace(/\b(?:wat|wht|waht|whta)\b/g,'what').replace(/\b(?:teh|hte)\b/g,'the')
      .replace(/\b[a-z]{5,30}\b/g,w=>{
        if(known.has(w)||targets.has(w))return w
        let match
        for(const t of targets)if(t.length>=5&&near(w,t)){
          if(match)return w
          match=t
        }
        return match||w
      }).trim()
  }
  function overviewIntent(query){
    const topic=query.toLowerCase().replace(/[’']/g,"'").replace(/[^a-z' ]/g,' ')
      .replace(/\b(?:sorry|oops|actually|no|meant|mean|rather|please|can|could|you|i|want|to|see|give|show|tell|me|about|what|which|is|are|does|do|all|of|the|his|your|he|tanish(?:'s)?|rajpal(?:'s)?|list|an|overview|summary|current|ongoing|different|has|done|on|and|past)\b/g,' ')
      .replace(/\s+/g,' ').trim()
    if(/^(?:research(?:es|ing)?|reserach|reasearch)(?: (?:areas?|topics?|projects?|work|interests?|directions?))?$/.test(topic))return 'research'
    if(/^(?:resources?|resourses?|links?|materials?)$/.test(topic))return 'resources'
  }
  // Answer common questions only from facts found in published passages.
  function publishedAnswer(raw){
    const q=compact(raw.toLowerCase().replace(/[’']/g,'').replace(/[^a-z0-9]+/g,' '))
    const prior=thread.turns.at(-1)?.links?.[0]
    const find=part=>catalog.findIndex(e=>e.href?.includes(part))
    const bio=find('#about'),thesis=find('#security-research'),game=find('/Post13-')
    const get=(id,re)=>catalog[id]?.passages?.find(p=>re.test(p.text))?.text||''
    const source=(id,text)=>text&&id>=0?{id,text}:null
    const unknown={text:'I couldn’t verify that in Tanish’s published material. Try asking about his studies, research or projects.'}
    if(/\b(favou?rite|pizza|salary|phone number|home address|birthday|date of birth|personal email|private email)\b/.test(q))return unknown
    if(/^(?:how (?:can|do) i (?:email|e mail) (?:him|tanish|you)|(?:what is |whats |give me )?(?:tanishs |his |your )?(?:email|e mail)(?: address)?)$/.test(q)){
      const address=document.querySelector('#reach a[href^="mailto:"]')?.getAttribute('href').slice(7)
      return source(catalog.indexOf(direct.contact),address?'You can email Tanish at '+address+'.':'Use the email link or message form on the contact page.')
    }
    if(/\b(last call|quantum horror game)\b/.test(q)||prior===game&&/\b(it|that game|the game|teammates?|team)\b/.test(q)){
      const line=get(game,/The Last Call, which I built/)
      if(/\b(win|won|awards?|prizes?|recognition)\b/.test(q)){
        const award=line.match(/received the (.+?) at the (.+?)\./)
        return award?source(game,'The Last Call won the '+award[1]+' at the '+award[2]+'.'):null
      }
      if(/\b(who|team|teammates?|built|collaborators?)\b/.test(q)){
        const team=line.match(/which I built with (.+?) as (.+?),/)
        return team?source(game,'Tanish and '+team[1]+' built The Last Call as '+team[2]+'.'):null
      }
      return null
    }
    if(/\b(thesis|dissertation)\b/.test(q)||prior===thesis&&!/\b(graduate|graduation|degree|gpa|masters|undergraduate|phd)\b/.test(q)&&/\b(advis\w+|reader|defen\w+|supervis\w+|when|who|topic)\b/.test(q)){
      const credits=get(thesis,/Advisors:/)
      if(/\breaders?\b/.test(q))return source(thesis,credits.split('Reader: ')[1])
      if(/\b(advis\w+|supervis\w+|mentors?|who)\b/.test(q))return source(thesis,credits.split('Advisors: ')[1]?.split(' · ')[0])
      if(/\b(defen\w+|deadline|due|when)\b/.test(q))return source(thesis,get(thesis,/Thesis defense/))
      if(/\b(results?|findings?|grade|score)\b/.test(q))return unknown
      if(/\b(about|topic|focus|cover|study|studies|what|whats)\b/.test(q)||q.endsWith('thesis'))
        return source(thesis,get(thesis,/My thesis studies/).replace(/^My thesis/,'Tanish’s thesis'))
      return null
    }
    const intro=get(bio,/graduate student at/)
    const degree=intro.match(/graduate student at (.+?), finishing an? (.+?) in ([A-Z][a-z]+ \d{4})\./)
    if(!degree)return null
    const [,school,program,date]=degree
    const college=intro.split('My undergraduate degree is in ')[1]
    const gpa=college?.match(/([\d.]+\/[\d.]+) GPA/)?.[1]
    const under=/\b(bachelors?|undergrad\w*|btech|b tech|valedictorian)\b/.test(q)
    const grad=/\b(masters?|ms|cmu|carnegie mellon|graduate school|graduate gpa)\b/.test(q)
    const asksGpa=/\b(gpa|cgpa|grade point average)\b/.test(q)
    if(asksGpa&&/\b(required|minimum|average for|admission|high school)\b/.test(q))return unknown
    if(asksGpa&&grad&&!under)return {text:'I couldn’t verify a graduate GPA. The GPA listed in About is for his undergraduate degree.',id:bio}
    if(asksGpa&&gpa)return source(bio,'Tanish’s undergraduate GPA was '+gpa+'.')
    if(/\b(phd|ph d|doctoral|doctorate)\b/.test(q)&&/\b(apply\w*|plans?|start|pursu\w*|when|doing)\b/.test(q))
      return source(bio,get(bio,/applying to PhD/).split('.')[0].replace(/^I.m /,'Tanish is ')+'.')
    if(/\b(phd|ph d|doctoral|doctorate|paper|project|conference|research|internship|coursework|tuition|scholarship|high school|professor)\b/.test(q))return null
    if(under&&college){
      if(/\b(when|where|school|college|university|year)\b/.test(q))return unknown
      return source(bio,'Tanish earned his undergraduate degree in '+college.split(',')[0]+' and graduated as valedictorian.')
    }
    const timing=/\b(graduation|graduate|graduating|finishing|finish|completion|complete)\b/.test(q)&&/\b(when|date|year|month|how soon|expected|graduation)\b/.test(q)
    const studying=/\b(degree|major|masters|ms|studying|pursuing|enrolled|(?:academic |graduate |masters )?programme?|specialization|grad school)\b/.test(q)||/\b(what|where)\b.*\b(study|studies|attend|go to school)\b/.test(q)
    const brief=prior===bio&&/^(?:and |what about )?(?:when|where|which (?:school|university|institute)|when exactly|when does he finish|what year|what month|what is he studying)$/.test(q)
    if(brief&&/where|institute|university|school/.test(q))return source(bio,'He studies at '+school+'.')
    if((timing||studying||brief)&&!/\b(programming|programs|computer program|award|won|job|cost|age|born|start|started|why|who|another|second|grade|accepted|admission|rejected|how many)\b/.test(q)){
      if((timing&&!studying)||(brief&&/when|year|month/.test(q)))return source(bio,'Tanish expects to finish his '+program+' in '+date+'.')
      return source(bio,'Tanish is pursuing an '+program+' at '+school+'. He expects to graduate in '+date+'.')
    }
    return null
  }
  async function respond(raw,starter){
    let query=conversationalQuery(starter?.command||raw)
    const old=thread.topic, current=catalog[old?.id]
    const follow=starter||followUps().find(item=>item.question.toLowerCase()===compact(raw).toLowerCase())
    const pendingAdvisor=thread.askAdvisor
    thread.askAdvisor=false
    const list=thread.list
    thread.list=[]
    function reply(text,links=[],title='',find='',quote=''){
      displayedScope=pageScope()
      const turn={ask:raw,text,links,title,find,quote,page:location.href,scope:displayedScope}
      thread.turns.push(turn)
      thread.turns=thread.turns.slice(-12)
      saveThread()
      paintTurn(turn)
      nextQuestions()
    }
    const fact=!starter?.command&&!starter?.find&&publishedAnswer(raw)
    if(fact){
      if(fact.id===undefined)return reply(fact.text)
      remember(fact.id,-1,fact.text)
      return reply(fact.text,[fact.id])
    }
    if(follow&&!follow.find&&!follow.command){
      if(follow.doc)return reply(follow.doc===direct.contact?'Here’s how to reach Tanish.':follow.doc===direct.posts?'Here are all the posts.':'Here’s the document.',[catalog.indexOf(follow.doc)])
      if(follow.role){
        remember(follow.id,-1,follow.role)
        return reply(follow.role,[follow.id],'From the site')
      }
      const entry=catalog[follow.id]
      const text=entry.passages[follow.index].text
      remember(follow.id,follow.index,text)
      return reply(text,[follow.id],entry.kind==='linked-source'?'From the linked source':'From Tanish’s site')
    }
    const showList=(title,ids)=>{
      thread.options=ids
      thread.list=ids
      reply(title,ids)
    }
    const ids=catalog.map((_,i)=>i)
    const selected=starter?-1:list.findIndex(id=>choiceLabel(catalog[id]).toLowerCase()===compact(raw).toLowerCase())
    if(selected>=0)query=String(selected+1)
    const page=ids.find(i=>catalog[i].kind==='post'&&new URL(catalog[i].href).pathname===location.pathname)
    const typed=starter?.find||section.finds().find(f=>compact(f.title).toLowerCase()===query)
    if(typed||/\b(surprise|random (?:find|post|story|fact|project)|another find|one more find|something interesting|something new|pick for me|show me something|fun fact|feeling lucky)\b|^another( one)?[!.?]*$/i.test(query)){
      const f=typed||section.draw()
      const terms=keywords(f.body)
      const route=section.key
      const subject={'chemistry-research':'chemical hamiltonians','entanglement-research':'certifying delivered','security-research':'post-quantum network','carton':'carton'}[route]
      const specific=route==='carton'?ids.find(i=>catalog[i].href.endsWith('#entanglement-research')):subject&&ids.find(i=>catalog[i].title.toLowerCase().includes(subject))
      const game=route==='projects'&&catalog.filter(e=>e.kind==='projects')[section.finds().findIndex(x=>x.title===f.title)]
      const id=page??specific??(game?catalog.indexOf(game):undefined)??ids.filter(i=>catalog[i].kind!=='section').map(i=>{
        const e=catalog[i]
        return [i,(e.title===f.title?100:0)+matches(terms,e.search||e.summary)+(e.kind===section.key?5:0)]
      }).sort((a,b)=>b[1]-a[1])[0][0]
      const e=catalog[id]
      const index=e.passages?.findIndex(p=>p.text.startsWith(f.body.slice(0,45)))??-1
      remember(id,index,f.body)
      return reply(f.body,[id],typed?'':f.title,f.title)
    }
    if(/my application|application status|track my|private records/.test(query))return reply('I only have published material. You can ask Tanish directly.',[catalog.indexOf(direct.contact)])
    const firstThree=kind=>ids.filter(i=>catalog[i].kind===kind).slice(0,3)
    if(/^(?:thanks|thank you|awesome|cool|nice|got it|thanks a lot)[!.]*$/.test(query)){
      thread.list=list
      return reply(current?'You’re welcome! We can keep exploring this topic or switch to another.':'You’re welcome! What else are you curious about?')
    }
    if(/^(?:hi|hello|hey|howdy)[!.?]*$/.test(query))return reply('Hi! Want to explore Tanish’s research, projects, or stories?')
    if(/latest posts|recent posts|newest posts|what is new|all posts/.test(query))return showList('Here are three recent stories. Which one interests you?',firstThree('post'))
    const overview=overviewIntent(query)
    const biography=ids.find(i=>catalog[i].kind==='section'&&catalog[i].href.endsWith('#about'))
    if(biography!==undefined&&/^(?:who is (?:he|tanish(?: singh)?(?: rajpal)?)|(?:tell me (?:more )?about |what is )?(?:(?:tanish(?: singh)?(?: rajpal)?(?:'s)?|his|your) )?(?:background|education|studies|gpa|degree|academic background|school|university)|where (?:did|does|is) (?:he|tanish) (?:study|studying|go to school)|tell me about (?:him|tanish))[.!?]*$/.test(query)){
      const text=catalog[biography].passages[0].text
      remember(biography,0,text)
      return reply(text,[biography],'From Tanish’s bio')
    }
    const collection=query.replace(/^(?:show me |list |tell me about |what are |what about )/,'').replace(/^(?:all |of |his |the |tanish's |your )+/,'').replace(/[.!?]+$/,'')
    const kind=({projects:'projects',papers:'publication',publications:'publication',awards:'recognition',experience:'experience',internships:'experience'})[collection]
    if(kind){
      const group=ids.filter(i=>catalog[i].kind===kind)
      if(group.length)return showList('Which one would you like to hear about? You can reply with a name or number.',group)
    }
    if(overview==='resources'){
      const sections=['research','publications','projects'].map(key=>ids.find(i=>catalog[i].kind==='section'&&catalog[i].href.endsWith('#'+key)))
      return reply('Looking for research, papers, or projects? Here are those collections and his academic CV.',[...sections,catalog.indexOf(direct.cv)].filter(i=>i>=0))
    }
    if(overview==='research'||/^(?:what (?:is (?:tanish|he)|are you) )?working on[?.!]*$/.test(query)){
      const research=ids.filter(i=>catalog[i].kind==='research')
      return showList('Tanish studies how to verify entanglement in quantum networks, predict molecular energies, and authenticate networks with post-quantum certificates. Which project would you like to explore?',research)
    }
    if(/^(?:what (?:were we|was i) (?:discussing|talking about)|what did i ask|what was my (?:last|previous) question)/.test(query)){
      const last=thread.turns.at(-1)
      return reply(last?'You asked “'+last.ask+'”'+(current?' We were discussing '+current.title+'.':''):'This is the start of our conversation.')
    }
    if(list.length&&/^(?:more|tell me more|which one|why|how does it work|who was involved|what about it)[!.?]*$/.test(query))return showList('Which one do you mean? A name or number works.',list)
    if(current&&/^(?:sources?|links?|where (?:is|did|does).*(?:from|read|find)|show (?:me )?(?:the )?source|where can i (?:read|find) (?:it|that)|how do you know)[?.!]*$/.test(query))
      return reply('Here’s the source for that answer.',[old.id])
    if(current&&/^(?:summari[sz]e(?: it| that| this)?|sum (?:it |that )?up|shorter|briefly|in brief|simpler|short version|nutshell|tl;?dr)[.!?]*$/.test(query)){
      const sentence=old.text.split(/(?<!Prof|Dr|Mr|Ms)[.!?](?=\s|$)/)[0]
      const brief=old.text.slice(0,sentence.length+1)
      return reply(excerpt(brief,205),[old.id])
    }
    // Keep the last choices for corrections, without keeping the suggestion chips open.
    const options=list.length?list:(thread.options||[]).filter(i=>catalog[i])
    const choice=query.replace(/^(?:and |no, )/,'').replace(/[?!.]+$/,'').replace(/^(?:what about |how about |tell me (?:more )?about |show me |explain |let's do |what is )/,'').replace(/ instead$/,'').replace(/^the /,'').replace(/ (?:one|project|topic|paper|story)$/,'')
    const ordinal=['first','second','third','fourth','fifth','sixth'].indexOf(choice)
    const number=choice.match(/^#?([1-9])(?:st|nd|rd|th)?$/)
    const pos=number?Number(number[1])-1:choice==='last'?options.length-1:ordinal
    let id=options[pos]
    if(choice==='other'&&options.includes(old?.id)){
      const others=options.filter(i=>i!==old.id)
      if(others.length>1)return showList('Which of the others did you mean?',others)
      id=others[0]
    }
    if(id===undefined&&pos>=0)return options.length?showList('Which of these did you mean?',options):reply('Which list do you mean? Try “research areas” or “latest posts”.')
    const aliases={chemistry:'chemistry-research',networks:'entanglement-research',network:'entanglement-research',entanglement:'entanglement-research',security:'security-research',authentication:'security-research',thesis:'security-research'}
    const area=aliases[choice.replace(/ research$/,'')]
    if(area)id=ids.find(i=>catalog[i].kind==='research'&&catalog[i].href.endsWith('#'+area))
    if(id===undefined&&choice.length>=4){
      const exact=options.filter(i=>catalog[i]?.title.toLowerCase().includes(choice))
      if(exact.length===1)id=exact[0]
    }
    function showAdvisor(target){
      const entry=catalog[target]
      const index=entry.passages.findIndex(p=>/advisor|with Prof\./i.test(p.text))
      if(index<0)return reply('I couldn’t find an advisor listed for this project.',[target])
      const text=entry.passages[index].text
      remember(target,index,text)
      return reply(text,[target],entry.title)
    }
    if(id!==undefined){
      if(pendingAdvisor&&catalog[id].kind==='research')return showAdvisor(id)
      const entry=catalog[id]
      let index=entry.passages.findIndex(p=>p.text.startsWith(entry.summary.slice(0,40)))
      if(index<0)index=entry.passages.findIndex(useful)
      const text=entry.passages[index]?.text||entry.summary
      remember(id,index,text)
      return reply(text,[id],entry.kind==='research'?'From Tanish’s research notes':'From the site')
    }
    if(/previous topic|go back to (?:that|the previous|the last)/.test(query)){
      if(!thread.previous)return reply('We haven’t switched topics yet. What would you like to explore?')
      const prev=thread.previous
      thread.previous=old;thread.topic=prev
      return reply(prev.text,[prev.id])
    }
    const doc=/\b(contact|email|reach out|reach (?:him|tanish)|get in touch)\b/.test(query)?'contact':/resume|résumé|resumé/.test(query)?'resume':/\bcv\b|curriculum vitae/.test(query)?'cv':''
    if(doc&&!/advice|interview|prepar|say about|suggest/.test(query)){
      const links=doc==='resume'&&/\bcv\b/.test(query)?['resume','cv']:[doc]
      return reply(doc==='contact'?'Here’s how to reach Tanish.':'You can get the document here.',links.map(k=>catalog.indexOf(direct[k])))
    }
    // Interpret short references against the active source before searching the whole site.
    if(current&&/^(?:tell me more(?: about (?:it|that|this))?|more(?: details)?|what else|go on|keep going|continue|and then|what happened next|elaborate|anything else|go deeper)[?.!]*$/.test(query)){
      const passages=current.passages||[]
      for(let offset=1;offset<=passages.length;offset++){
        const i=(old.index+offset)%passages.length
        const text=passages[i].text
        if(!old.seen.includes(i)&&useful(passages[i])&&!old.text.includes(text)&&!text.includes(old.text)){
          remember(old.id,i,text)
          return reply(text,[old.id],'More from '+current.title)
        }
      }
      return reply('That’s all I found in this source. Want to explore another project or read the original?',[old.id])
    }
    const advisor=/\b(?:advisors?|advisers?|advised|supervis(?:or|ors|es|ed|ing)|mentor(?:s|ed)?)\b/.test(query)
    const researchOptions=ids.filter(i=>catalog[i].kind==='research')
    if(advisor&&/^(?:who (?:is|are|was|were|supervises|supervised|advised|mentors|mentored) |what about |and )?(?:(?:he|him|his|tanish|tanish's|the|that|it|this|project|study|research|thesis|advisors?|advisers?|advised|supervisors?|mentors?) *)+[?.!]*$/.test(query)){
      const target=query.includes('thesis')?researchOptions.find(i=>catalog[i].href.endsWith('#security-research')):current?.kind==='research'&&!list.length?old.id:undefined
      if(target!==undefined)return showAdvisor(target)
      thread.askAdvisor=true
      return showList('Which research project do you mean? Each has its own advisor.',researchOptions)
    }
    const intent=[
      [/\bwho\b|\b(team|collaborators?|advisor|mentor)\b/,/teamed up|built with|advisor|led team|with [A-Z][a-z]+ [A-Z]|prof\./i],
      [/\b(won|win|awards?|placed|prizes?|recognition)\b/,/won|award|placed|winner|prize|runner-up/i],
      [/\b(advice|tips?|suggest|recommend)\b/,/advice|recommend|suggest/i],
      [/\b(learn|takeaway|lesson)\b/,/learn|perspective|stayed with|remind|taught/i],
      [/\b(how|play|built|build|tools|technology|implemented)\b/,/players|built|using|develop|implemented|algorithm/i],
      [/\b(when|date|year)\b/,/20\d\d|January|February|March|April|May|June|July|August|September|October|November|December/],
      [/\b(where|location)\b/,/campus| at | in /i]
    ].find(([pattern])=>pattern.test(query))
    const terms=keywords(query)
    const refers=/\b(it|he|she|his|her|they|them|their|there|that|its|those|this)\b/.test(query)
    const topicTerms=terms.filter(w=>!['made','built','build','create','created','developed','won','win','award','play','team','take','place','happen','behind','use','used','mean','learn','lesson','advice','game','project','story','paper','visit','get','result','based','research','outcome','study','actually','involved','any','out','takeaway','anyth','explain','summarize'].includes(w))
    const more=/\b(more|next|else|continue|expand|elaborate|go on|deeper|why|details|what happened|what about that|explain that|what did (?:he|she|they) say)\b/.test(query)
    const anchor=current?old.id:page
    const ranked=ids.filter(i=>catalog[i].search).map(i=>{
      const e=catalog[i],hits=matches(terms,e.search+' '+e.title)
      const score=hits*5+matches(terms,e.title)*3+(i===anchor&&hits?4:0)+(list.includes(i)?2:0)-(e.kind==='section'?3:0)
      return {i,score,hits}
    }).sort((a,b)=>b.score-a.score)
    const best=ranked[0]
    if(id===undefined){
      if(anchor!==undefined&&((refers||intent)&&!topicTerms.length||!terms.length&&more||/^(tell me more|go on|continue|what happened next|why)[?.!]*$/.test(query)))id=anchor
      else if(best.hits&&best.hits>=Math.ceil(terms.length*.45))id=best.i
      else if(anchor!==undefined&&/\b(who|when|where|why|how|what)\b/.test(query)&&!terms.length)id=anchor
    }
    const local=location.origin==='http://127.0.0.1:8744'
    const candidates=[]
    const roster=/\b(who|whom|names?|members?|roster|teammates?)\b/.test(query)
    const explicit=ranked.filter(r=>catalog[r.i].kind!=='section'&&topicTerms.length&&matches(topicTerms,catalog[r.i].title)>=Math.max(1,Math.ceil(topicTerms.length*.75))).sort((a,b)=>Number(catalog[a.i].kind==='recognition')-Number(catalog[b.i].kind==='recognition'))[0]
    const related=current&&/\b(?:there|this|its|it|that|those|they|their|them|his|he|she|her)\b|^(?:and |what about |how about |who |when |where |why )/.test(query)
    const named=ranked.find(r=>r.i!==anchor&&catalog[r.i].kind!=='section'&&topicTerms.some(w=>matches([w],catalog[r.i].title)&&!matches([w],current?.title||'')))
    const scoped=related&&!named&&!explicit
    if(scoped&&/^(?:and )?who (?:did (?:he|tanish) (?:work|collaborate|team up) with|was (?:in|on) (?:the|his) team)[?.!]*$/.test(query))query='who was on the team?'
    const preferred=scoped?anchor:explicit?.i??(roster&&anchor!==undefined&&(refers||!topicTerms.length)?anchor:id??anchor)
    const pool=(scoped||roster||explicit||more)&&preferred!==undefined?[preferred]:[...new Set([preferred,...ranked.filter(r=>r.hits).slice(0,4).map(r=>r.i)])]
    for(const docId of pool){
      const doc=catalog[docId]
      if(!doc||doc.kind==='section'&&docId!==preferred)continue
      for(const [i,p] of (doc.passages||[]).entries()){
        if(p.text.length<25)continue
        let score=matches(terms,p.text)*5+(docId===preferred?14:0)
        if(intent?.[1].test(p.text))score+=6
        if(scoped&&i===old.index&&!more)score+=4
        if(/\b(?:win|won|awards?)\b/.test(query)&&/\b(?:won|placed|winner|awarded)\b/i.test(p.text))score+=10
        if(roster&&/thanks to|teamed up|teammates|built with|led team|collaborat|team members/i.test(p.text))score+=20
        if(more&&old?.id===docId)score+=old.seen.includes(i)?-40:i===old.index+1?12:0
        if(!roster&&!useful(p))score-=10
        candidates.push({docId,i,score,text:p.text.slice(0,620)})
      }
    }
    const top=candidates.sort((a,b)=>b.score-a.score).filter((x,i,a)=>a.findIndex(y=>y.text===x.text)===i).slice(0,8)
    const missing=scoped?'I couldn’t confirm that in “'+current.title+'”. Did you mean a different project or story?':'I couldn’t find a source for that. Could you name the project, event, or person you mean?'
    if(!current&&!page&&!terms.length&&/^(?:tell me more|why|what else|go on|how does it work|who was there)[?.!]*$/.test(query))return reply('What would you like to explore? Try “research areas”, “projects”, or “latest posts”.')
    if(!top.length||(!current&&!page&&!best.hits&&id===undefined))return reply(missing)
    const subject=catalog[preferred]?.title||section.name
    // Only the active public source provides context. Keep the transcript in this tab.
    if(/^what about |^how about /.test(query)&&explicit)query=query.replace(/^(?:what|how) about /,'tell me about ')
    const payload={question:query,context:subject,passages:top.map(x=>x.text)}
    const version=epoch
    const pending=message(raw,'user')
    const status=message('Checking the sources…')
    status.classList.add('guide-thinking')
    let result,offline=false,limited=false
    try{
      if(!local&&location.protocol!=='https:')throw new Error('Offline')
      const endpoint=['tanishsinghrajpal.com','www.tanishsinghrajpal.com'].includes(location.hostname)
        ?'https://ask-spectrum-tsr.tanishsinghrajpal.workers.dev/api/ask':'/api/ask'
      const response=await fetch(local?'http://127.0.0.1:8745/ask':endpoint,{
        method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload),
        signal:AbortSignal.timeout(40000)
      })
      limited=response.status===429
      if(!response.ok)throw new Error('unavailable')
      result=await response.json()
    }catch{offline=true}
    finally{pending.remove();status.remove()}
    if(version!==epoch)return
    const hit=top[result?.index]
    if(!offline)note.textContent=local?'On-device AI · Website and selected linked sources. Reset clears this tab’s chat.':cloudNote
    if(hit&&!result.blocked&&result.extract&&result.answer&&hit.text.includes(result.answer)){
      remember(hit.docId,hit.i,hit.text)
      return reply(result.answer,[hit.docId],'From the site')
    }
    if(hit&&!result.blocked&&!result.extract&&result.answer&&result.quote&&compact(hit.text).includes(compact(result.quote))){
      remember(hit.docId,hit.i,hit.text)
      return reply(result.answer,[hit.docId],'','',result.quote)
    }
    if(offline)note.textContent=limited?'Please wait a minute before asking AI again. Site excerpts are available.':'AI is unavailable. Site excerpts are still available.'
    if(result?.blocked&&!best.hits&&!scoped)return reply('I can help with Tanish’s research, projects, and stories. Which would you like to explore?')
    if(roster&&!/favorite|favourite|salary|phone|address|private/.test(query)){
      const credit=top.find(x=>x.docId===preferred&&/teamed up with|which I built with|my teammates were|team members included/i.test(x.text))
      if(credit&&/who (?:made|built|created|developed|worked)|team|collaborat/.test(query)){
        remember(credit.docId,credit.i,credit.text)
        return reply(credit.text.split(/(?<=[.!?])\s+/)[0],[credit.docId],'From the site')
      }
      return reply(missing)
    }
    if(explicit&&preferred!==old?.id&&topicTerms.length&&matches(topicTerms,catalog[preferred].title)===topicTerms.length)remember(preferred,-1,catalog[preferred].summary)
    if(offline){
      if(id!==undefined&&top[0].score>=14&&best.hits&&best.hits>=terms.length){
        const item=top[0]
        remember(item.docId,item.i,item.text)
        return reply(excerpt(item.text,440),[item.docId],'From the site')
      }
    }
    return reply(missing)
  }
  function runInThread(action){
    const version=epoch
    queue=queue.then(async()=>{
      indexPromise ||= loadIndex()
      const entries=await indexPromise
      if(version!==epoch||!section)return
      if(!catalog.length)catalog=[...entries,...Object.values(direct)]
      await action()
    }).catch(()=>{
      indexPromise=undefined
      if(version===epoch&&section)message('I couldn’t load that passage. Try asking about a project or a story.')
    })
  }
  // Home draws across published topics instead of using an individual tab's scene.
  let lastHomeFind
  const homeSection=document.querySelector('#intro')?{
    key:'intro',name:'Spectrum',
    finds(){
      return catalog.filter(e=>['post','projects','research'].includes(e.kind)&&e.summary)
        .map(e=>({title:e.title,body:e.summary,label:e.kind==='post'?'Read story':'Explore topic',
          open:()=>{const link=document.createElement('a');link.href=e.href;link.hidden=true;document.body.append(link);link.click();link.remove()}}))
    },
    draw(){
      const pool=this.finds().filter(item=>item.title!==lastHomeFind)
      const item=pool[Math.floor(Math.random()*pool.length)]
      lastHomeFind=item.title
      return item
    }
  }:null
  function changeSection(next){
    if(next?.key===section?.key){
      if(next&&initialized&&panelOpen&&catalog.length&&displayedScope!==pageScope())showPageQuestions()
      return
    }
    clearTap()
    clearNotice()
    hideAlbum()
    endFlight()
    epoch++
    atomState('idle')
    section=next
    input.value=''
    if(next){
      close.before(reset)
      readThread()
    }else{
      reset.remove()
      note.textContent=originalNote
    }
    wave=null
    initialized=false
    lastSource=null
    messages.replaceChildren()
    subtitle.textContent=next?'Exploring '+next.name:originalSubtitle
    input.placeholder=next?'Ask about Tanish…':originalPlaceholder
    choices()
    animateMark()
    if(panelOpen)welcome()
  }
  addEventListener('spectrum-section',e=>changeSection(e.detail))
  function collapseOnHome(){
    if(!document.body.classList.contains('landing'))return
    if(panelOpen)toggle(false,false)
    else if(panel.hidden)changeSection(homeSection)
  }
  addEventListener('viewchange',collapseOnHome)
  // Clicking Home again while already at #intro does not fire hashchange.
  document.addEventListener('click',event=>{
    if(event.defaultPrevented||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return
    if(event.target.closest?.('a[data-route="intro"]'))collapseOnHome()
  })
  // Back/forward cache can restore a page from before a reset.
  addEventListener('pageshow',e=>{
    if(!e.persisted)return
    restoreReminder()
    if(document.body.classList.contains('landing'))return collapseOnHome()
    if(!section)return
    const active=section
    section=null
    thread=blankThread()
    changeSection(active)
  })
  function welcome(){
    if(initialized){
      if(section&&catalog.length)refreshQuestions()
      return
    }
    if(section&&thread.turns.length){
      initialized=true
      runInThread(()=>{
        thread.turns.forEach(paintTurn)
        displayedScope=pageScope()
        if(thread.turns.at(-1).scope===displayedScope)nextQuestions()
        else showPageQuestions()
      })
      return
    }
    if(section){
      const title=document.querySelector('.article-header h1')?.textContent
      message(title?'Tap the wave to discover a passage from “'+title+'” or ask me a question.':'Tap the wave for a surprise from '+section.name+' or ask me a question.')
      welcomeWave()
      runInThread(showPageQuestions)
    }else message('What would you like to explore? Try “How does the quantum horror game work?” or choose a topic below.')
    initialized=true
  }
  async function answer(raw,starter) {
    const query = compact(raw).toLowerCase();
    if (!query) return;
    if(wave){
      wave.canvas.closest('button').remove()
      wave=null
    }
    if(section){
      runInThread(()=>respondWithAtom(raw,starter))
      return
    }
    return respondWithAtom(raw,starter,homeAnswer)
  }
  async function homeAnswer(raw) {
    const query=compact(raw).toLowerCase()
    message(raw, 'user');
    if (lastSource && summaryFollowUp(query)) {
      results(`In brief: ${shortSummary(lastSource)}`, [
        { title: `Read: ${lastSource.entry.title}`, summary: 'Source for this summary', href: lastSource.entry.href }
      ]);
      return;
    }
    const wantsResume = includesAny(query, ['resume', 'résumé', 'resumé', 'recruiter']);
    const wantsCV = /\bcv\b/u.test(query) || query.includes('curriculum vitae');
    if (wantsResume || wantsCV) {
      const documents = wantsResume && wantsCV ? [direct.resume, direct.cv] : [wantsResume ? direct.resume : direct.cv];
      results(wantsResume && wantsCV ? 'Here are Tanish’s résumé and academic CV.' : wantsResume ? 'Here is Tanish’s one-page résumé.' : 'Here is Tanish’s academic CV.', documents); return;
    }
    if (includesAny(query, ['contact', 'email', 'reach out', 'get in touch'])) {
      results('You can contact Tanish here.', [direct.contact]); return;
    }
    if (includesAny(query, ['all posts', 'all articles', 'browse posts'])) {
      results('You can search or filter every post here.', [direct.posts]); return;
    }
    if (includesAny(query, ['my application', 'application status', 'track application', 'track my', 'to-do', 'todo', 'task list'])) {
      results('I can check published research updates, but I don’t have access to private application or task records. You can ask Tanish directly.', [direct.contact]);
      return;
    }
    let entries;
    try {
      indexPromise ||= loadIndex();
      entries = await indexPromise;
    } catch {
      indexPromise = undefined;
      results('I couldn’t load the site index just now. These pages are still available:', [direct.posts, direct.contact]);
      return;
    }
    if (includesAny(query, ['latest posts', 'recent posts', 'newest posts', 'what is new'])) {
      results('The newest posts on the site are:', entries.filter(entry => entry.kind === 'post').slice(0, 3));
      return;
    }
    if (includesAny(query, ['current research', 'research projects', 'what are you working on', 'what is tanish working on'])) {
      results('These are the research projects currently described on the site:', entries.filter(entry => entry.kind === 'research').slice(0, 3));
      return;
    }
    const queryWords = [...new Set(words(query))];
    const ranked = entries.map(entry => {
      const title = new Set(words(entry.title));
      const summary = new Set(words(entry.summary));
      const body = new Set(words(entry.search));
      const coverage = queryWords.filter(word => title.has(word) || summary.has(word) || body.has(word)).length;
      const score = queryWords.reduce((total, word) => total + (title.has(word) ? 6 : 0) + (summary.has(word) ? 2 : 0) + (body.has(word) ? 1 : 0), 0);
      return { entry, coverage, score };
    }).filter(result => result.score > 0).sort((a, b) => b.coverage - a.coverage || b.score - a.score);
    if (ranked.length && ranked[0].coverage >= Math.max(1, Math.ceil(queryWords.length * .6))) {
      const best = ranked[0].entry;
      const passages = best.passages || [];
      const match = passages.map(passage => {
        const terms = new Set(words(passage.text));
        const coverage = queryWords.filter(word => terms.has(word)).length;
        const score = queryWords.reduce((total, word) => total + (terms.has(word) ? 1 : 0), 0)
          + (passage.text.length > 120 ? .5 : 0);
        return { passage, coverage, score };
      }).sort((a, b) => b.coverage - a.coverage || b.score - a.score)[0];
      const publicationSummary = best.kind === 'publication'
        && queryWords.every(word => new Set(words(best.title)).has(word))
        ? passages[1] : null;
      if (match && match.coverage) {
        sourcedAnswer(best, publicationSummary || match.passage);
      } else {
        results('This is the closest page I found on Tanish’s website:', [best]);
      }
    } else {
      results('I couldn’t find that in the published site. You can browse the posts or ask Tanish directly.', [direct.posts, direct.contact]);
    }
  }

  const suggestions = ['Current research', 'Latest posts', 'Résumé', 'Contact', 'Academic CV', 'The Last Call', 'Phase Hunter', 'Google visit'];
  choices()

  if(homeSection&&document.body.classList.contains('landing'))changeSection(homeSection)
  const askButton=document.querySelector('.ask')
  const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)')
  let panelMotion=null
  let navPlay
  function updatePlayLabel(open){
    if(!navPlay)return
    if(!open&&albumOpen&&album.parentNode===guide){
      navPlay.title='Close Star Collection'
      navPlay.setAttribute('aria-label',navPlay.title)
      navPlay.setAttribute('aria-expanded','true')
      navPlay.removeAttribute('aria-description')
      return
    }
    const label=open?'Play with the navigation atom':'Play with the sparkle'
    const hint=navPlay.dataset.unseen?'New '+navPlay.dataset.unseen+' discovery in Star Collection. ':''
    navPlay.title=hint+(open?label:'Tap for a surprise. Hold for Star Collection.')
    navPlay.setAttribute('aria-label',label)
    if(open){
      if(hint)navPlay.setAttribute('aria-description',hint.trim())
      else navPlay.removeAttribute('aria-description')
      navPlay.removeAttribute('aria-expanded')
    }else{
      navPlay.setAttribute('aria-description',hint+'Hold or press Down Arrow to open Star Collection')
      navPlay.setAttribute('aria-expanded','false')
    }
  }
  function makeAskIcon(button){
    if(!button)return ()=>{}
    // Keep the existing Ask listener and give the moving artwork a stable hit target.
    const controls=document.createElement('span')
    controls.className='ask-controls'
    button.before(controls)
    button.textContent='Ask'
    navPlay=document.createElement('button')
    navPlay.type='button'
    navPlay.className='ask-play'
    controls.append(button,navPlay)
    updatePlayLabel(false)
    navPlay.addEventListener('mousedown',e=>{
      if(panelOpen&&document.activeElement===input)e.preventDefault()
    })
    navPlay.setAttribute('aria-controls',album.id)
    let press=null,skipClick=false
    function cancelHold(){
      if(!press)return
      clearTimeout(press.timer)
      press=null
      navPlay.classList.remove('is-holding')
    }
    function beginHold(id,x,y){
      cancelHold()
      skipClick=false
      if(panelOpen||albumOpen)return
      navPlay.classList.add('is-holding')
      press={id,x,y,timer:setTimeout(()=>{
        cancelHold()
        skipClick=true
        if(!panelOpen)openAlbum()
      },600)}
    }
    navPlay.addEventListener('pointerdown',e=>{
      if(e.button!==0||!e.isPrimary)return
      beginHold(e.pointerId,e.clientX,e.clientY)
      if(press)navPlay.setPointerCapture?.(e.pointerId)
    })
    navPlay.addEventListener('pointermove',e=>{
      if(press?.id===e.pointerId&&Math.hypot(e.clientX-press.x,e.clientY-press.y)>12){
        skipClick=true
        cancelHold()
      }
    })
    for(const type of ['pointerup','pointercancel','lostpointercapture']){
      navPlay.addEventListener(type,e=>{
        if(press?.id===e.pointerId)cancelHold()
      })
    }
    navPlay.addEventListener('contextmenu',e=>{
      if(!panelOpen&&(press||skipClick))e.preventDefault()
    })
    navPlay.addEventListener('keydown',e=>{
      if(e.repeat)return
      if(e.key===' '||e.key==='Enter')skipClick=false
      if(e.key===' ')beginHold('space')
      if(e.key==='Escape')cancelHold()
      if(e.key==='ArrowDown'&&!panelOpen){
        e.preventDefault()
        cancelHold()
        openAlbum()
      }
    })
    navPlay.addEventListener('keyup',e=>{if(e.key===' ')cancelHold()})
    navPlay.addEventListener('blur',cancelHold)
    addEventListener('blur',cancelHold)
    navPlay.addEventListener('click',()=>{
      if(skipClick){skipClick=false;return}
      if(!panelOpen&&albumOpen)return hideAlbum(true)
      hideAlbum()
      playAtom()
    })
    navPlay.innerHTML=`<span class="ask-symbol" aria-hidden="true"><span>✧</span><svg width="20" height="20" viewBox="-10 -10 20 20" fill="none" stroke-width="1.25" stroke-linejoin="round">
      <defs><radialGradient id="spectrum-gold" cx="43%" cy="38%" r="62%">
        <stop stop-color="#fffef4"/><stop offset=".48" stop-color="#ffe68a"/><stop offset="1" stop-color="#ffab42"/>
      </radialGradient></defs>
      <g class="nav-atom">
        <path stroke="currentColor"/><path stroke="#c6a0ff"/><path stroke="#6beace"/>
        <circle class="atom-core" fill="white" r="0"/>
        <circle class="atom-wave" r="2.2" opacity="0" stroke="currentColor" stroke-width=".65"/>
        <g class="nav-electrons" opacity="0"></g>
      </g>
    </svg></span>`
    navSymbol=navPlay.querySelector('.ask-symbol')
    const paths=navPlay.querySelectorAll('path')
    navMark=navPlay.querySelector('.nav-atom')
    const effects=document.createElementNS(svgNS,'g')
    effects.setAttribute('transform','scale(.45)')
    for(const shape of mark.querySelectorAll('.atom-sparks,.atom-stars,.atom-heart,.atom-twins,.atom-echoes')){
      effects.append(shape.cloneNode(true))
    }
    navMark.append(effects)
    const core=navMark.querySelector('.atom-core')
    const electrons=navMark.querySelector('.nav-electrons')
    // Reuse the orbit angles and colors, with a single clock for both icons.
    navDots=satellites.map(group=>{
      const copy=group.cloneNode(true)
      copy.firstChild.setAttribute('r','1.14')
      electrons.append(copy)
      return copy.firstChild
    })
    // Match ten samples on each curved edge to four per edge of the gold star.
    const starPoints=Array.from({length:40},(_,i)=>{
      const j=Math.floor(i/4),f=i%4/4
      const r=j%2?4.2:9,s=j%2?9:4.2
      const a=j*Math.PI/5,b=(j+1)*Math.PI/5
      return [(1-f)*r*Math.sin(a)+f*s*Math.sin(b),-(1-f)*r*Math.cos(a)-f*s*Math.cos(b)]
    })
    return (p,star=0)=>{
      // Interpolate four concave sparkle edges into a single ellipse, then fan it out.
      const x=6.5+2.5*p,y=6.5-2.8*p
      const a=1.8+(x-1.8)*p,b=1+(.5523*y-1)*p
      const c=1+(.5523*x-1)*p,d=1.8+(y-1.8)*p
      const curve=`M${x} 0 C${a} ${b} ${c} ${d} 0 ${y} C${-c} ${d} ${-a} ${b} ${-x} 0 C${-a} ${-b} ${-c} ${-d} 0 ${-y} C${c} ${-d} ${a} ${-b} ${x} 0Z`
      paths.forEach((path,i)=>{
        path.setAttribute('d',curve)
        path.setAttribute('transform','rotate('+[0,60,-60][i]*p+')')
        if(i)path.setAttribute('opacity',p)
      })
      const face=paths[0]
      if(star>0){
        // Use the current curve even when the atom is already forming.
        const points=starPoints.map(([sx,sy],i)=>{
          const edge=Math.floor(i/10)
          const t=edge%2?1-i%10/10:i%10/10,u=1-t
          const px=(edge<2?1:-1)*(3*u*u*t*a+3*u*t*t*c+t*t*t*x)
          const py=(edge===0||edge===3?-1:1)*(u*u*u*y+3*u*u*t*d+3*u*t*t*b)
          return (px+(sx-px)*star)+' '+(py+(sy-py)*star)
        })
        face.setAttribute('d','M'+points.join('L')+'Z')
        face.setAttribute('fill','url(#spectrum-gold)')
        face.setAttribute('fill-opacity',star)
        face.style.stroke='color-mix(in srgb, var(--tier,#fff2b0) '+star*100+'%, currentColor)'
        navSymbol.style.setProperty('--starlight',String(star))
      }else{
        face.removeAttribute('fill')
        face.removeAttribute('fill-opacity')
        face.style.stroke='color-mix(in srgb, #8ebfff '+p*100+'%, currentColor)'
        navSymbol.style.removeProperty('--starlight')
      }
      core.setAttribute('r',1.52*p)
      electrons.setAttribute('opacity',Math.max(0,3*p-2))
    }
  }
  const drawAskIcon=makeAskIcon(askButton)
  drawAskIcon(0)
  restoreReminder()
  addEventListener('storage',event=>{
    if(event.key===unseenKey||event.key===null)restoreReminder()
  })
  let iconFrame=0
  function syncIcon(){
    // Sample both eased timelines so a quick switch to Ask has a single writer.
    cancelAnimationFrame(iconFrame)
    const chat=panelMotion?.effect?.getComputedTiming().progress??Number(panelOpen)
    const collection=albumMotion?.effect?.getComputedTiming().progress??Number(albumOpen&&album.parentNode===guide)
    drawAskIcon(chat,collection*(1-chat))
    if(panelMotion||albumMotion)iconFrame=requestAnimationFrame(syncIcon)
  }
  function settlePanel(){
    panelMotion?.cancel()
    panelMotion=null
    syncIcon()
    if(panelOpen)return
    panel.hidden=true
    if(album.parentNode===panel)hideAlbum()
    if(document.body.classList.contains('landing'))changeSection(homeSection)
  }
  // Both standalone surfaces use the same timing and travel from their own control.
  function surfaceMotion(surface,anchor,opening,motion){
    if(!surface.animate||reducedMotion.matches||document.body.classList.contains('quiet')){
      motion?.cancel()
      return null
    }
    const duration=420
    if(motion&&(opening?motion.currentTime>=duration:motion.currentTime<=0)){
      motion.cancel()
      return null
    }
    // Reverse in place on a quick second interaction. Measure fresh bounds otherwise.
    if(!motion){
      const trigger=anchor?.getBoundingClientRect?.()
      const box=surface.getBoundingClientRect?.()
      let start='translateY(18px) scale(.94)'
      if(trigger?.width&&trigger.height&&box?.width&&box.height){
        const dx=trigger.left+trigger.width/2-box.left-box.width/2
        const dy=trigger.top+trigger.height/2-box.top-box.height/2
        start='translate('+dx+'px,'+dy+'px) scale('+(trigger.width/box.width)+','+(trigger.height/box.height)+')'
      }
      motion=surface.animate([
        {opacity:0,transform:start,transformOrigin:'center',borderRadius:'48px'},
        {opacity:1,transform:'translate(0px,0px) scale(1,1)',transformOrigin:'center',borderRadius:'18px'}
      ],{duration,easing:'cubic-bezier(.22,.68,.28,1)',fill:'both'})
      if(!opening)motion.currentTime=duration
    }
    motion.playbackRate=opening?1:-1.45
    motion.play()
    return motion
  }
  function movePanel(){
    panelMotion=surfaceMotion(panel,askButton,panelOpen,panelMotion)
    if(!panelMotion)return settlePanel()
    panelMotion.onfinish=event=>{
      if(event.target===panelMotion&&panelMotion.playState==='finished')settlePanel()
    }
    syncIcon()
  }
  reducedMotion.addEventListener?.('change',()=>{
    if(!reducedMotion.matches)return
    if(panelMotion)settlePanel()
    if(albumMotion)settleAlbum()
  })
  function toggle(open,restoreFocus=true) {
    if(panelOpen===open)return
    if(open)hideAlbum()
    panelOpen=open
    if(navMark)navMark.dataset.state=open?(mark.dataset.state||'idle'):'idle'
    panel.inert=!open
    launcher.setAttribute('aria-expanded',String(open))
    launcher.setAttribute('aria-label',open?'Hide website guide':'Open website guide')
    askButton?.setAttribute('aria-expanded',String(open))
    updatePlayLabel(open)
    const noticeHost=open?discoveryHeader:guide
    noticeHost.append(discovery)
    if(open){
      if(document.body.classList.contains('landing'))changeSection(homeSection)
      panel.hidden=false
      welcome()
      animateMark()
      messages.scrollTop=messages.scrollHeight
      input.focus({preventScroll:true})
    }else{
      clearTap()
      clearNotice()
      endFlight()
      if(restoreFocus)askButton?.focus({preventScroll:true})
    }
    movePanel()
  }
  askButton?.setAttribute('aria-controls',panel.id)
  askButton?.setAttribute('aria-expanded','false')
  launcher.addEventListener('click',()=>toggle(!panelOpen))
  close.addEventListener('click', () => toggle(false));
  document.addEventListener('keydown', event => {
    if(event.key==='Escape'&&!panelOpen){
      hideAlbum(true)
      clearTap()
      clearNotice()
      endFlight()
    }
    if (event.key === 'Escape' && panelOpen){
      if(albumOpen)hideAlbum(true)
      else toggle(false)
    }
  });
  form.addEventListener('submit', event => {
    event.preventDefault();
    const query = input.value.trim();
    if (!query) return;
    input.value = '';
    answer(query);
  });
})();
