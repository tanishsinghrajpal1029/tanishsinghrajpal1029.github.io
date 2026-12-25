(()=>{
const q=(s,p=document)=>p.querySelector(s),all=(s,p=document)=>[...p.querySelectorAll(s)]
const article=!!q('.article-main'),root=article?'../../index.html':''
const reduce=matchMedia('(prefers-reduced-motion: reduce)')
const paths=[
 ['Networks','entanglement-research','#ff9079'],
 ['Chemistry','chemistry-research','#ffc360'],
 ['Playground','projects','#6beace'],
 ['Field notes','posts','#8ebfff'],
 ['My path','about','#c6a0ff']]
const main=q('main')
const band=document.createElement('div')
band.className='spectrum-band'
band.innerHTML='<div class="band-title"><a href="/">← Spectrum</a><div class="page-name"></div></div><div class="scene-box"><div class="scene-art"></div><div class="scene-tip" aria-live="polite"></div></div><nav class="beam-links" aria-label="Explore the spectrum"></nav>'
main.prepend(band)
if(article){
 const back=q('.back',main)
 back.textContent='← All field notes'
 q('.band-title a',band).replaceWith(back)
}
const rail=q('.beam-links',band)
paths.forEach(([name,id,color])=>{
 const a=document.createElement('a');a.href=({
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
})[id];a.textContent=name;a.style.setProperty('--ray',color);rail.append(a)
})
let selected=0
const motion=document.createElement('button')
motion.className='motion-key'
band.querySelector('.band-title').append(motion)
const reveal=document.createElement('button')
const scene=q('.scene-box',band)
scene.id='interactive-scene'
reveal.className='reveal-scene'
reveal.setAttribute('aria-controls',scene.id)
const games=['Last Call','Willow','SimLab','Phase','QAOA']
const decks=new Map()
const jump=el=>el?.scrollIntoView({behavior:paused?'instant':'smooth',block:'center'})
let scheduleScene,loadingScene
const state={
 get paused(){return paused},
 packet:1,
 changePacket(){state.packet=(state.packet+1)%3;scheduleScene?.()}
}
function loadScene(){
 if(loadingScene)return
 const tip=q('.scene-tip',band)
 tip.textContent='Loading visualization…'
 loadingScene=import('./scenes.js?v=3').then(({setupScenes})=>{
  loadingScene=null
  if(scene.hidden)return
  scheduleScene=setupScenes({q,all,band,paths,reduce,article,motion,state,games,jump})
  scheduleScene()
 }).catch(()=>{
  loadingScene=null
  tip.textContent='Couldn’t load the visualization. Close and reopen to retry.'
 })
}
function revealScene(open){
 scene.hidden=motion.hidden=!open
 if(scheduleScene)scheduleScene()
 else if(open)loadScene()
 reveal.setAttribute('aria-expanded',String(open))
 reveal.textContent=open?'Close visualization ×':'Explore in 3D　＋'
}
reveal.onclick=()=>revealScene(scene.hidden)
band.append(reveal)
let paused=reduce.matches
function playback(){
 document.body.classList.toggle('quiet',paused)
 motion.textContent=paused?'▷  Play':'Ⅱ  Pause'
}
playback();motion.onclick=()=>{if(q('#stop'))q('#stop').click();else{paused=!paused;playback()}}
q('#stop')?.addEventListener('click',()=>{paused=q('#stop').textContent.includes('Play');playback()})
const presets={about:[4,'About me'],research:[0,'Research'],projects:[2,'Playground'],posts:[3,'Field notes'],publications:[3,'Publications'],experience:[4,'Experience'],recognition:[4,'Recognition'],recruiters:[4,'Résumé & CV'],contact:[4,'Contact'],reach:[4,'Reach out'],carton:[0,'Networks'],map:[0,'Research map']}
function update(){
 const id=article?'posts':q('.view:not([hidden])').id
 revealScene(false)
 band.hidden=id==='intro'
 if(band.hidden)return
 const [i,title]=presets[id]
 selected=document.body.dataset.section==='chemistry-research'?1:i
 if(id==='research'&&document.body.dataset.section==='security-research')selected=-1
 document.body.style.setProperty('--beam',paths[selected]?.[2]||'#b1baa9')
 all('a',rail).forEach((a,i)=>a.toggleAttribute('aria-current',i===selected))

 q('.page-name').textContent=title
 // Keep Ask's page context independent of whether the artwork was opened.
 const key=article?'reader':id==='research'?q('.research-card:not([hidden])').id:id
 state.section=sectionFor(key,title)
 dispatchEvent(new CustomEvent('spectrum-section',{detail:state.section}))

 if(!article&&id!=='intro')scrollTo({top:0,behavior:'instant'})
}
function refreshSelection(){
 if(band.hidden)return
 dispatchEvent(new CustomEvent('spectrum-section',{detail:state.section}))
 if(!scene.hidden)scheduleScene?.()
}
addEventListener('selectionchange',refreshSelection)
if(!article)new MutationObserver(refreshSelection).observe(q('#post-count'),{childList:true})
addEventListener('viewchange',update);update()


const progress=document.createElement('div')
progress.className='track'
q('.top').append(progress)
const measure=()=>progress.style.width=100*scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight)+'%'
addEventListener('scroll',measure,{passive:true});addEventListener('resize',measure);measure()
const zoom=document.createElement('dialog')
zoom.className='lightbox'
zoom.innerHTML='<button aria-label="Close photograph">×</button><img alt=""><p></p>'
document.body.append(zoom)
const original=document.createElement('a')
original.target='_blank'
original.rel='noopener'
original.textContent='Open full resolution ↗'
const pdf=original.cloneNode()
pdf.textContent='Open original PDF ↗'
// Attach gallery links only when there is a real destination.
const certificates=all('.certificate-preview a')
const storyImages=all('.article-main img[data-story-gallery]')
const galleryImages=storyImages.length?storyImages:certificates.map(link=>q('img',link))
const itemName=storyImages.length?'image':'certificate'
const full=q('img',zoom),caption=q('p',zoom),dismiss=q('button',zoom)
const gallery=document.createElement('div')
gallery.className='certificate-browser'
gallery.innerHTML='<button type="button" aria-label="Previous '+itemName+'">←</button><span></span><button type="button" aria-label="Next '+itemName+'">→</button>'
zoom.insertBefore(gallery,full)
const strip=document.createElement('div')
strip.className='certificate-strip'
strip.setAttribute('role','group')
strip.setAttribute('aria-label',storyImages.length?'Jump to an image':'Jump to a certificate')
zoom.append(strip)
// Keep the preview outside the scrolling strip so its edges aren't clipped.
const peek=document.createElement('div')
peek.className='certificate-peek'
peek.setAttribute('aria-hidden','true')
peek.hidden=true
peek.innerHTML='<img alt=""><span></span>'
zoom.append(peek)
let previewButton=null
function hidePeek(){
 previewButton=null
 peek.hidden=true
}
function placePeek(){
 if(!previewButton)return
 const center=previewButton.offsetLeft+previewButton.offsetWidth/2-strip.scrollLeft
 if(center<0||center>strip.clientWidth)return hidePeek()
 const left=Math.max(0,Math.min(center-peek.offsetWidth/2,strip.clientWidth-peek.offsetWidth))
 peek.style.left=(strip.offsetLeft+left)+'px'
 peek.style.top=strip.offsetTop+'px'
}
function showPeek(button,source){
 if(!zoom.open||strip.hidden)return
 previewButton=button
 q('img',peek).src=source.src
 q('span',peek).textContent=source.alt
 peek.hidden=false
 placePeek()
}
strip.onscroll=placePeek
if(typeof ResizeObserver!=='undefined')new ResizeObserver(placePeek).observe(strip)
zoom.onclose=hidePeek
zoom.oncancel=e=>{
 if(!peek.hidden){e.preventDefault();hidePeek()}
}
const thumbs=[]
function syncThumbnails(index){
 strip.hidden=index<0
 if(strip.hidden)return
 // Reuse the existing previews only once the viewer has been opened.
 if(!thumbs.length)galleryImages.forEach((source,i)=>{
  const button=document.createElement('button')
  button.type='button'
  button.onpointerenter=e=>{if(e.pointerType!=='touch')showPeek(button,source)}
  button.onfocus=()=>{
   if(!button.matches(':focus-visible'))return
   if(button.offsetLeft<strip.scrollLeft||button.offsetLeft+button.offsetWidth>strip.scrollLeft+strip.clientWidth){
    strip.scrollLeft=button.offsetLeft-(strip.clientWidth-button.offsetWidth)/2
   }
   showPeek(button,source)
  }
  button.onpointerleave=button.onblur=()=>{if(previewButton===button)hidePeek()}
  button.setAttribute('aria-label','Show '+itemName+' '+(i+1)+' · '+source.alt)
  const thumb=document.createElement('img')
  thumb.alt=''
  thumb.draggable=false
  thumb.src=source.src
  button.append(thumb)
  button.onclick=()=>{hidePeek();browseGallery(i-currentIndex)}
  strip.append(button)
  thumbs.push(button)
 })
 const active=thumbs[index]
 const moveFocus=strip.contains(document.activeElement)
 thumbs.forEach(button=>{
  if(button===active)button.setAttribute('aria-current','true')
  else button.removeAttribute('aria-current')
 })
 if(moveFocus)active.focus({preventScroll:true})
 hidePeek()
 if(strip.scrollWidth>strip.clientWidth){
  const left=active.offsetLeft-(strip.clientWidth-active.offsetWidth)/2
  strip.scrollTo({left,behavior:paused?'instant':'smooth'})
 }
}
let currentIndex=-1,swipe=null
zoom.onclick=e=>{
 if(e.target===zoom||e.target===dismiss||(currentIndex<0&&e.target===full))zoom.close()
}
function showImage(img,index=-1){
 hidePeek()
 const browsing=index>=0
 currentIndex=index
 swipe=null
 zoom.classList.toggle('browsing',browsing)
 gallery.hidden=!browsing
 const position=browsing?(index+1)+' of '+galleryImages.length:''
 q('span',gallery).textContent=position
 full.src=img.dataset.full||img.src
 full.alt=img.alt
 caption.setAttribute('aria-live','polite')
 caption.textContent=img.alt
 zoom.setAttribute('aria-label',browsing?(storyImages.length?'Image ':'Certificate ')+position+' · '+img.alt:img.alt)
 dismiss.setAttribute('aria-label',browsing?'Close '+itemName:'Close photograph')
 original.hidden=!browsing
 original.href=full.src
 if(browsing)zoom.insertBefore(original,strip)
 else original.remove()
 const source=browsing&&img.closest('a[href$=".pdf"]')
 if(!source&&document.activeElement===pdf)dismiss.focus()
 pdf.hidden=!source
 if(source){pdf.href=source.href;zoom.insertBefore(pdf,strip)}
 else pdf.remove()
 if(!zoom.open)zoom.showModal()
 syncThumbnails(index)
}
function browseGallery(step){
 if(currentIndex<0||!step)return
 const next=(currentIndex+step+galleryImages.length)%galleryImages.length
 showImage(galleryImages[next],next)
 if(!paused&&full.animate){
  full.getAnimations().forEach(animation=>animation.cancel())
  full.animate([{opacity:.45,transform:'translateX('+Math.sign(step)*20+'px)'},{opacity:1,transform:'translateX(0)'}],{duration:190,easing:'ease-out'})
 }
}
gallery.firstElementChild.onclick=()=>browseGallery(-1)
gallery.lastElementChild.onclick=()=>browseGallery(1)
zoom.onkeydown=e=>{
 if(currentIndex<0||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey)return
 if(e.key!=='ArrowLeft'&&e.key!=='ArrowRight')return
 e.preventDefault()
 browseGallery(e.key==='ArrowLeft'?-1:1)
}
// Leave vertical scrolling and pinch gestures to the browser.
full.draggable=false
full.onpointerdown=e=>{
 swipe=null
 if(currentIndex<0||!e.isPrimary||e.button!==0)return
 swipe={id:e.pointerId,x:e.clientX,y:e.clientY}
 full.setPointerCapture(e.pointerId)
}
full.onpointerup=e=>{
 if(swipe?.id!==e.pointerId)return
 const dx=e.clientX-swipe.x,dy=e.clientY-swipe.y
 swipe=null
 if(Math.abs(dx)>=45&&Math.abs(dx)>1.4*Math.abs(dy))browseGallery(dx<0?1:-1)
}
full.onpointercancel=full.onlostpointercapture=()=>{swipe=null}
certificates.forEach((link,index)=>{
 link.setAttribute('aria-haspopup','dialog')
 link.onclick=e=>{
  if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||!zoom.showModal)return
  e.preventDefault()
  showImage(q('img',link),index)
 }
})
function enlarge(img){
 img.tabIndex=0;img.setAttribute('role','button');img.title='Enlarge image'
 const index=storyImages.indexOf(img)
 if(index>=0)img.setAttribute('aria-haspopup','dialog')
 img.onclick=()=>showImage(img,index)
 img.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();img.click()}}
}
all('.project-visual img,.profile-feature img,.article-main img').filter(img=>!img.closest('a')).forEach(enlarge)
if(article)return
function chooser(parent,labels,select){
 const bar=document.createElement('div')
 bar.className='picker'
 const buttons=labels.map((title,i)=>{
  const b=document.createElement('button')
  b.textContent=title;b.onclick=()=>{
   buttons.forEach(t=>t.setAttribute('aria-pressed',t===b))
   select(i);dispatchEvent(new Event("selectionchange"))
  };bar.append(b);return b
 })
 parent.before(bar);buttons[0].click()
 return bar
}
const photo=q('.photo-frame img'),cap=q('.profile-feature figcaption')
const portraitFull=photo.dataset.full,portraitSet=photo.srcset
const scenes=[
 [photo.getAttribute('src'),photo.alt,cap.textContent,'#posts'],
 ['/assets/portrait.webp','Visiting Stanford University','At Stanford University during a campus visit.','#posts'],
 ['/Posts/Post1-yquantum-2026/images/yquantum-team-enhanced.jpg','The YQuantum team at Yale','My first quantum portfolio project at YQuantum.','/Posts/Post1-yquantum-2026/index.html'],
 ['/Posts/Post12-duquantum-duke-2026/images/team-popeyes-gemini-award.jpeg','Team Popeyes at DuQuantum','Our team at the DuQuantum awards presentation.','/Posts/Post12-duquantum-duke-2026/index.html'],
 ['/Posts/Post6-google-san-francisco/images/google-sf-solo-original.jpeg','Visiting Google San Francisco','A conversation about interviews at Google.','/Posts/Post6-google-san-francisco/index.html']]
chooser(q('.photo-frame'),['Portrait','Stanford','Yale','Duke','Google'],i=>{
 const [file,alt,text,url]=scenes[i]
 photo.dataset.full=i?file:portraitFull
 if(i)photo.removeAttribute('srcset')
 else photo.srcset=portraitSet
 photo.src=file;photo.alt=alt;cap.innerHTML=text+' <span aria-hidden="true"> · </span> <a href="'+url+'">'+(i>1?'Read the story':'Field notes')+' ↗</a>'
 if(!paused)photo.animate([{opacity:.25},{opacity:1}],{duration:400})
})
const projects=all('#projects .row')
for(const [id,path,label] of [[1,'/Posts/Post12-duquantum-duke-2026/images/team-popeyes-gemini-award.jpeg','Team Popeyes at the DuQuantum awards presentation'],[4,'/Posts/Post1-yquantum-2026/images/yquantum-presentation-enhanced.jpg','Presenting the portfolio optimization project at YQuantum']]){
 const fig=document.createElement('figure')
 fig.className='project-visual'
 fig.innerHTML='<img loading="lazy" alt="'+label+'" src="'+path+'"><figcaption>'+label+'</figcaption>'
 q('.org',projects[id]).after(fig)
 enlarge(q('img',fig))
}
chooser(projects[0],['The Last Call','Willow','Cyber SimLab','Phase Hunter','QAOA','Show all'],i=>{
 projects.forEach((p,j)=>p.hidden=i!==5&&j!==i)
})
const groups=all('#publications .subheading')
chooser(groups[0],['All papers','Preprints','Journal','Conference'],i=>{
 groups.forEach((heading,j)=>{
  heading.hidden=i!==0&&j!==i-1
  let next=heading.nextElementSibling
  while(next?.matches('.publication')){next.hidden=heading.hidden;next=next.nextElementSibling}
 })
})
const honors=all('#recognition .row,#recognition .credential-card')
const categories=['All','Competitions','Credentials','Leadership']
chooser(honors[0],categories,i=>{
 honors.forEach(p=>p.hidden=i!==0&&p.dataset.group!==categories[i])
})
const diagrams=all('.research-visual')
diagrams.forEach(fig=>{
 const b=document.createElement('button');b.className='explore-diagram';b.textContent='Expand diagram　⤢'
 b.onclick=()=>{
  const dlg=document.createElement('dialog');dlg.className='figure-modal'
  const copy=q('svg',fig).cloneNode(true)
  copy.removeAttribute('aria-labelledby')
  copy.querySelectorAll('[id]').forEach(n=>n.removeAttribute('id'))
  dlg.innerHTML='<button aria-label="Close diagram">×</button>'+copy.outerHTML+'<p>'+q('desc',fig).textContent+'</p>'
  document.body.append(dlg);dlg.onclose=()=>dlg.remove();dlg.onclick=()=>dlg.close();dlg.showModal()
 }
 fig.append(b)
})
function sectionFor(key,title){
 const name=article?'this story':({'entanglement-research':'Networks','chemistry-research':'Chemistry','security-research':'Security'})[key]||title
 const accent=document.body.style.getPropertyValue('--beam')||'#9ed5ff'
 const clean=node=>node?.textContent.replace(/\s+/g,' ').trim()
 function excerpt(node){
  const s=clean(node)||''
  if(s.length<=255)return s
  const chunk=s.slice(0,250),end=chunk.lastIndexOf('. ')
  return end>70?chunk.slice(0,end+1):chunk.slice(0,chunk.lastIndexOf(' '))+'…'
 }
 function reveal(node){
  const detail=node.closest('details')||q('details',node)
  if(detail)detail.open=true
  jump(node)
  if(!paused)node.animate([{backgroundColor:accent+'38'},{backgroundColor:'transparent'}],{duration:1800})
 }
 function finds(){
  const result=[]
  const add=(title,body,label,open)=>result.push({title,body,label,open})
  const story=n=>{
   const a=q('.post-card .post-title a[href^="/Posts/Post'+n+'-"]')
   if(a)add(clean(a),excerpt(q('p',a.closest('.post-card'))),'Open story',()=>a.click())
  }
  const rows=selector=>all('#'+key+' '+selector)
  if(key==='posts'){
   all('.post-card .post-title a').forEach(a=>add(clean(a),excerpt(q('p',a.closest('.post-card'))),'Open story',()=>a.click()))
  }else if(key==='reader'){
   const items=all('.prose p')
   // Text anchors survive added paragraphs and layout changes.
   const hooks={
    1:[['We started','How does a portfolio become a quantum circuit?'],['My contribution','Which part of the circuit did I build?'],['Beyond the theoretical','What did we try beyond the theory?']],
    2:[['The quantum chemistry','What made Lab 4c stand out?'],['Beyond the labs','Which talks stayed with me after summer school?']],
    3:[['How much','How much can a single quantum system tell us?'],['Anthony Chen','Can one experiment reveal many observables?'],['Monika Aidelsburger','What can a quantum simulator teach us?'],['The poster session','What did I find away from the lecture hall?']],
    4:[['I last studied','What was it like to return to biology after Grade 10?'],['The connection to AI','Where did AI enter the picture?'],['Prof. Jason','What did the second lab do differently?']],
    5:[['I also asked','Which skills matter to big tech now?'],['Prompt engineering','What comes after writing a good prompt?'],['She spoke','How do you build a genuine connection?']],
    6:[['His advice','What changed how I prepare for interviews?'],['As impressive','What mattered more than the campus?'],['The campus','Where do people recharge at Google?']],
    7:[['Standard active','What if error correction could run on its own?'],['The Gottesman','How does a GKP code store information?'],['The framework','Where does a machine start looking for a code?']],
    8:[['The team name','Why did we call ourselves Team Popeyes?'],['For the Scientific','What challenge did we turn into a game?'],['The game is','What runs underneath Phase Hunter?']],
    9:[['Tests on','What can a random sample miss?'],['The distinction','What does testing cost a network?'],['Eight experimental','What happened when I revisited eight datasets?']],
    10:[['What stayed','What do you give up for a better encoding rate?'],['The best part','What happened after the seminar?']],
    11:[['I attended','Which moment from Stanford DEFCON stayed with me?'],['I did not','What was hard to follow from the audience?'],['I left','What did I want to learn afterwards?']],
    12:[['The moment','What happened at 5:30 in the morning?'],['Gate count','What does a gate count miss?'],['We had','What could we build in 24 hours?']],
    13:[['Someone is','One caller. Two doors. Which do you open?'],['The game’s central','What do you lose when you learn which path the call took?']],
    14:[['I brought','Why bring eggs to a quantum computing talk?'],['Checking the fidelity','How do you test a pair you still want to use?']],
    15:[['Team Popeyes','Where did our decoder finish among 91 teams?'],['Our decoder','What information did our decoder start with?']]
   }
   const number=Number(location.pathname.match(/Post(\d+)-/)?.[1])
   const normalize=s=>s.replace(/’/g,"'")
   for(const [anchor,title] of hooks[number]||[]){
    const p=items.find(el=>normalize(clean(el)).startsWith(normalize(anchor)))
    if(p)add(title,excerpt(p),'Read in context',()=>reveal(p))
   }
   if(result.length<2)items.filter(p=>clean(p).length>90&&!p.matches('.source')).forEach(p=>{
    if(!result.some(item=>item.body===excerpt(p)))add('From the notebook',excerpt(p),'Read in context',()=>reveal(p))
   })
   if(result.length<2)add('Where did this story begin?',clean(q('.article-header h1')),'Back to the opening',()=>jump(q('.article-header')))
  }else if(key==='about'){
   ;[1,3,6,12,5,2].forEach(story)
  }else if(key==='projects'){
   const questions=['What if checking a door changes what you hear?','What happens when a textbook circuit meets real hardware?','Which decisions should an AI leave to the analyst?','Where would you measure next?','What does an insurance portfolio have in common with a spin system?']
   const clues=['One call arrives at two doors. In The Last Call, the information you collect changes the interference you can use to solve the puzzle.','For Willow, I rebuilt a Dicke-state circuit around the connections between qubits. Calibration data helped me decide which qubits to use.','Cyber SimLab puts AI in the middle of a security investigation. An agent can help sort alerts while a person stays in charge of consequential decisions.','Phase Hunter hides a boundary in a ring of quantum spins. Every measurement spends part of your budget, so you have to choose where to look.','At YQuantum we translated the problem of choosing investments into an Ising model. The spin configuration represents a portfolio.']
   rows('.row').forEach((row,i)=>add(questions[i],clues[i],'Explore '+games[i],()=>{rows('.picker button')[i].click();reveal(row)}))
  }else if(key==='publications'){
   const titles=['Can a network guarantee the quality of a pair?','Inside NeuroCrypt','Who controls a digital health record?','What if a barcode and a scale disagree?','Can a goalkeeper predict a penalty shot?']
   rows('.publication').forEach((row,i)=>add(titles[i],clean(q('.publication-summary',row)),'Read study summary',()=>{rows('.picker button')[0].click();reveal(row)}))
  }else if(key==='experience'||key==='recognition'){
   all('#'+key+' .row,#'+key+' .credential-card').forEach(row=>{
    add(clean(q('h3',row)),excerpt(q('p',row)||q('.org',row)),'See the details',()=>{rows('.picker button')[0]?.click();reveal(row)})
   })
  }else if(key==='recruiters'){
   rows('.document-card').forEach(row=>add(clean(q('h3',row)),clean(q('p',row)),'Preview PDF',()=>q('.document-preview',row).click()))
   ;[13,12,1].forEach(story)
  }else if(key==='map'){
   const ideas=['What connects learning a model with testing its predictions?','What happens when a certificate gets too large for the network?','How can you infer errors without reading out the information you want to protect?','How do you check the quality of an entangled pair you want to keep?','Which symmetries should a model of molecular energy preserve?','How can the same optimization problem describe a portfolio and a spin system?']
   all('[data-atom-node]').forEach((n,i)=>add(n.getAttribute('aria-label'),ideas[i],'Explore this orbit',()=>{n.dispatchEvent(new MouseEvent('click'));jump(q('#atom-detail'))}))
  }else if(key==='carton'){
   const stages=[
    ['One test, three spoiled eggs','A dozen eggs hide three bad ones. A single random test has a one-in-four chance of finding one. How many tests would you spend?'],
    ['The cost of checking','Cracking an egg tells you what was inside. Now imagine the test also uses up an entangled pair. Which pairs would you sacrifice?'],
    ['A good sample, a bad egg','Even if every egg you checked was good, a spoiled one could still be hiding in the carton. What can the sample tell you about the rest?']]
   stages.forEach(([title,body],i)=>add(title,body,'Try this stage',()=>{all('[data-step]')[i].click();jump(q('#lesson'))}))
  }else if(key==='contact'||key==='reach'){
   const prompts=['If we built a game around a quantum effect, which effect would you choose and how would a player discover it?','If we could run only one experiment on a quantum network, what would you want that experiment to tell us?','What is one result from your work that changed your mind about a research question?']
   prompts.forEach((body,i)=>add(['Quantum game ideas','A network experiment','Changing your mind'][i],body,'Go to the message form',()=>{if(key==='contact')location.hash='reach';else{jump(q('#name'));q('#name').focus({preventScroll:true})}}))
  }else if(key.endsWith('-research')){
   const topics={
    'entanglement-research':[
     ['Can you test a pair and still use it?','Testing a pair can consume it. Randomly testing some pairs gives evidence about the average quality of the ones you keep.','Try the carton experiment',()=>location.hash='carton'],
     ['Two numbers, two sources','A certificate from 3,000 pairs came out to 0.818. A model predicted 0.817. The close agreement raises a question about what each number guarantees.']],
    'chemistry-research':[
     ['What is a Hamiltonian?','A Hamiltonian describes the energy of a physical system. For a molecule, it accounts for how its particles move and interact.'],
     ['Why symmetry?','Turning an isolated molecule in space should leave its energy unchanged. That is one example of the symmetry a model should respect.'],
     ['What do the shapes show?','The shapes illustrate atomic orbitals. Try rotating them to see the different orientations.']],
    'security-research':[
     ['Why count packets?','A larger authentication certificate can spill across multiple packets. Try changing the message size in the illustration while keeping packet capacity fixed.','Change message size',state.changePacket],
     ['Where does delay come from?','Every request that needs a reply has to wait for the round trip. Longer paths make each exchange more expensive.'],
     ['Why simulate a network?','A simulation lets researchers vary one condition, such as link delay, while keeping the others fixed.']]
   }
   topics[key].forEach(([title,body,label,open])=>add(title,body,label||'Explore the study',open||(()=>reveal(q('#'+key+' details')))))
   if(key==='entanglement-research')[9,14].forEach(story)
  }
  return result
 }
 function draw(){
  if(!decks.has(key))decks.set(key,{bag:[],last:-1})
  const deck=decks.get(key),options=finds()
  if(!deck.bag.length)deck.bag=options.map((_,i)=>i)
  const candidates=deck.bag.filter(i=>i!==deck.last||deck.bag.length===1)
  deck.last=candidates[Math.floor(Math.random()*candidates.length)]
  deck.bag.splice(deck.bag.indexOf(deck.last),1)
  return options[deck.last]
 }
 return {key,name,draw,finds}
}
})()
