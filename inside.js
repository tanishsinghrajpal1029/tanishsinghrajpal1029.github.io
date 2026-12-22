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
band.innerHTML='<div class="band-title"><a href="'+root+'#intro">← Spectrum</a><div class="page-name"></div></div><div class="scene-box"><div class="scene-art"></div><div class="scene-tip" aria-live="polite"></div></div><nav class="beam-links" aria-label="Explore the spectrum"></nav>'
main.prepend(band)
const rail=q('.beam-links',band)
paths.forEach(([name,id,color])=>{
 const a=document.createElement('a');a.href=root+'#'+id;a.textContent=name;a.style.setProperty('--ray',color);rail.append(a)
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
function revealScene(open){
 scene.hidden=motion.hidden=!open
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
 selected=location.hash==='#chemistry-research'?1:i
 if(id==='research'&&location.hash==='#security-research')selected=-1
 document.body.style.setProperty('--beam',paths[selected]?.[2]||'#b1baa9')
 all('a',rail).forEach((a,i)=>a.toggleAttribute('aria-current',i===selected))

 q('.page-name').textContent=title
 const current=article?q('.article-main article'):q('#'+id)

 if(!article&&id!=='intro')scrollTo({top:0,behavior:'instant'})
}
addEventListener('viewchange',update);update()
setupScenes()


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
const portraitFull=photo.dataset.full
const scenes=[
 [photo.getAttribute('src'),photo.alt,cap.textContent,'#posts'],
 ['Posts/Post1-yquantum-2026/images/yquantum-team-enhanced.jpg','The YQuantum team at Yale','My first quantum portfolio project at YQuantum.','Posts/Post1-yquantum-2026/index.html'],
 ['Posts/Post12-duquantum-duke-2026/images/team-popeyes-gemini-award.jpeg','Team Popeyes at DuQuantum','Our team at the DuQuantum awards presentation.','Posts/Post12-duquantum-duke-2026/index.html'],
 ['Posts/Post6-google-san-francisco/images/google-sf-solo-original.jpeg','Visiting Google San Francisco','A conversation about interviews at Google.','Posts/Post6-google-san-francisco/index.html']]
chooser(q('.photo-frame'),['Stanford','Yale','Duke','Google'],i=>{
 const [file,alt,text,url]=scenes[i]
 photo.dataset.full=i?file:portraitFull
 photo.src=file;photo.alt=alt;cap.innerHTML=text+' <a href="'+url+'">'+(i?'Read the story':'Field notes')+' ↗</a>'
 if(!paused)photo.animate([{opacity:.25},{opacity:1}],{duration:400})
})
const projects=all('#projects .row')
for(const [id,path,label] of [[1,'Posts/Post12-duquantum-duke-2026/images/team-popeyes-gemini-award.jpeg','Team Popeyes at the DuQuantum awards presentation'],[4,'Posts/Post1-yquantum-2026/images/yquantum-presentation-enhanced.jpg','Presenting the portfolio optimization project at YQuantum']]){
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
function setupScenes(){
 const host=q('.scene-art',band),tip=q('.scene-tip',band)
 const {sin,cos,PI,min,max,abs,pow}=Math,TAU=2*PI
 const colors=paths.map(p=>p[2])
 // Use the player's five bands for light only. Blend adjacent bands as
 // points move across the scene so rotation never causes a brightness jump.
 const glow=[0,0,0,0,0]
 const electrons=all('.research-atom .electron-halo')
 let levels=null
 function resetGlow(){
  levels=null
  glow.fill(0)
  for(const electron of electrons)electron.style.removeProperty('--simran-halo')
 }
 addEventListener('scenelevels',event=>{
  levels=paused||reduce.matches?null:event.detail
  if(key==='map'){
   electrons.forEach((el,i)=>el.style.setProperty('--simran-halo',String(.1+.18*(levels?.[i]||0)/255)))
  }
 })
 addEventListener('viewchange',resetGlow)
 reduce.addEventListener('change',()=>{resetGlow();wake()})
 motion.addEventListener('click',resetGlow)
 const canvas=document.createElement('canvas'),g=canvas.getContext('2d')
 canvas.setAttribute('aria-hidden','true')
 canvas.width=1320;canvas.height=600;g.scale(3,3)
 let key='',hint='',controls=[],hover=-1,chosen=-1,route=0,orbital=1,packet=1
 let tx=0,ty=0,rx=0,ry=0,t=0,last=0,visible=false,frameId=0,queued=0,accent,items=[]
 let yawOffset=0,pitchOffset=0,drag=null,blockClick=false,tween=null
 const tools=document.createElement('div')
 tools.className='scene-tools'
 tools.innerHTML='<span>⤢　Drag to rotate</span><button type="button">✧ Surprise me</button><button type="button">↺ Reset</button>'
 tip.before(tools)
 host.tabIndex=0
 host.setAttribute('aria-description','Drag or use arrow keys to rotate. Home resets the view.')
 const switchMode=tools.children[1]
 let direct=false
 function setMode(enabled){
  direct=enabled
  switchMode.textContent=enabled?'✧ Surprise mode':'◎ Explore'
  host.setAttribute('role',enabled?'group':'button')
  host.setAttribute('aria-label',enabled?hint:'Surprise me with a discovery from this section')
  controls.forEach(b=>{b.hidden=!enabled})
  hover=-1
  tip.textContent=enabled?hint:'✧ Click or tap the artwork for a surprise'
  wake()
 }
 const places=['Stanford','Yale','Duke','Google'],games=['Last Call','Willow','SimLab','Phase','QAOA']
 const groups=['Competitions','Credentials','Leadership']
 const contact=['Message','Email','GitHub','LinkedIn']
 const steps=['Carton','Network','Evidence']
 const points=[[47,113],[154,51],[277,103],[385,53]]
 const nodes=[[34,100],[127,43],[129,155],[221,99],[313,39],[314,151],[404,100]]
 const routes=[[0,1,4,6],[0,2,3,4,6],[0,1,3,5,6],[0,2,5,6]]
 const stars=Array.from({length:270},(_,i)=>[i*137.21%440,i*i*9.417%200,i%7*.15+.27])
 const jump=el=>el?.scrollIntoView({behavior:paused?'instant':'smooth',block:'center'})
 function schedule(){cancelAnimationFrame(queued);queued=requestAnimationFrame(initialize)}
 function initialize(){
  if(band.hidden){cancelAnimationFrame(frameId);frameId=0;host.replaceChildren();return}
  const view=article?'reader':q('.view:not([hidden])').id
  const previous=key
  key=view==='research'?q('.research-card:not([hidden])').id:view
  if(previous!==key){direct=false;yawOffset=pitchOffset=rx=ry=tx=ty=0;tween=null}
  accent=document.body.style.getPropertyValue('--beam')||'#9ed5ff'
  const picker=all('#'+view+' .picker button')
  chosen=picker.findIndex(b=>b.getAttribute('aria-pressed')==='true')
  const oldFocus=controls.findIndex(b=>b===document.activeElement)
  controls=[];hover=-1
  host.replaceChildren(canvas)
  function button(i,name,x,y,w,h,action,description=name){
   const b=document.createElement('button')
   b.type='button';b.className='depth-hit';b.setAttribute('aria-label',name)
   b.style.cssText='left:'+x/4.4+'%;top:'+y/2+'%;width:'+w/4.4+'%;height:'+h/2+'%'
   b.onclick=action
   b.onfocus=b.onpointerenter=()=>{hover=i;tip.textContent=description;wake()}
   b.onblur=b.onpointerleave=()=>{if(hover===i){hover=-1;tip.textContent=hint;wake()}}
   controls[i]=b;host.append(b)
  }
  switch(key){
   case 'about':
    hint='Choose a stop to change the photograph'
    points.forEach(([x,y],i)=>button(i,'View '+places[i],x,y+9,90,86,()=>picker[i].click()));break
   case 'entanglement-research':
    hint='Route '+(route+1)+' of 4 · Tap the network to reroute'
    button(0,'Change network path',220,100,438,188,()=>{route=(route+1)%4;schedule()},hint);break
   case 'chemistry-research':
    hint='Choose an orbital · Illustrative shapes'
    button(0,'Change orbital illustration',184,100,285,193,()=>{orbital=orbital%3+1;schedule()})
    ;['2p','3d','4f'].forEach((n,i)=>button(i+1,n+' orbital',374,48+52*i,68,49,()=>{orbital=i+1;schedule()}));break
   case 'security-research':
    hint='Tap to change message size · Fixed packet capacity'
    button(0,'Change message size',220,100,434,174,()=>{packet=(packet+1)%3;schedule()},hint);break
   case 'projects':
    hint='Select a waveform to open a project'
    games.forEach((n,i)=>button(i,n,48+i*86,104,84,166,()=>picker[i].click()));break
   case 'posts':{
    const cards=all('.post-card'),cats=[...new Set(cards.map(p=>p.dataset.category))]
    items=cards.map((p,i)=>{
     const a=q('h2 a',p),x=32+26.85*i,y=95+sin(i*1.3)*40+(i%2?21:-21)
     if(!p.hidden)button(i,'Open post '+(i+1),x,y,27,50,()=>a.click(),a.textContent)
     return {x,y,color:colors[cats.indexOf(p.dataset.category)],hidden:p.hidden}
    })
    const n=controls.filter(Boolean).length
    hint=n?n+(n===1?' field note':' field notes')+' · Select a point to read':'No matching notes · Try another filter'
    break}
   case 'publications':
    hint='Choose a stack to filter the publication list'
    picker.slice(1).forEach((b,i)=>button(i,b.textContent,87+i*133,100,126,177,()=>b.click()));break
   case 'recognition':
    hint='Choose a medal to filter the highlights'
    groups.forEach((n,i)=>button(i,n,86+i*134,100,130,176,()=>picker[i+1].click()));break
   case 'experience':
    hint='Choose a milestone to jump to an internship'
    ;['Security internship','SEO and AI internship'].forEach((n,i)=>button(i,n,111+218*i,100,193,160,()=>jump(all('#experience .row')[1-i])));break
   case 'recruiters':
    hint='Select a document to open its PDF'
    all('.document-preview').forEach((link,i)=>button(i,i?'Preview CV':'Preview résumé',123+194*i,100,166,182,()=>link.click()));break
   case 'contact':
    hint='Pick a way to connect'
    contact.forEach((n,i)=>button(i,n,i%2?355:85,i<2?56:147,115,86,()=>all('#contact .contact-card a,#contact .sans a')[i].click()));break
   case 'reach':
    hint='Select the envelope to start a draft'
    button(0,'Start a message',237,100,250,165,()=>{jump(q('#name'));q('#name').focus({preventScroll:true})});break
   case 'carton':
    hint='Choose a stage of the experiment'
    steps.forEach((n,i)=>button(i,'Lesson '+(i+1),96+124*i,100,114,176,()=>all('[data-step]')[i].click(),n));break
   case 'map':
    hint='Select an electron to explore its research area'
    all('[data-atom-node]').forEach((n,i)=>button(i,n.dataset.atomNode,220,100,56,54,()=>{n.dispatchEvent(new MouseEvent('click'));jump(q('#atom-detail'))}));break
   case 'reader':
    hint='Each bar is a paragraph · Select one to jump there'
    items=all('.prose p').filter(p=>p.textContent.trim())
    items.forEach((p,i)=>{const w=398/items.length;button(i,'Paragraph '+(i+1),21+(i+.5)*w,100,w,158,()=>jump(p),p.textContent.slice(0,68)+'…')});break
  }
  setMode(direct)
  const name=article?'this story':({'entanglement-research':'Networks','chemistry-research':'Chemistry','security-research':'Security'})[key]||presets[key]?.[1]
  dispatchEvent(new CustomEvent('spectrum-section',{detail:{key,name,draw,finds}}))
  if(oldFocus>=0)controls[oldFocus]?.focus({preventScroll:true})
  paint();wake()
 }
 // Perspective projection, with positive z toward the viewer.
 function camera(x,y,yaw=0,pitch=0,roll=0){
  // Rotate individual models about their own centers. Keep the orbital selector facing forward.
  if(!(key==='chemistry-research'&&x===374)){
   yaw+=yawOffset
   pitch+=pitchOffset
  }
  const a=cos(yaw),b=sin(yaw),d=cos(pitch),e=sin(pitch),f=cos(roll),h=sin(roll)
  return (u,v,z=0)=>{
   const xx=u*a+z*b,zz=z*a-u*b,yy=v*d-zz*e,depth=v*e+zz*d,s=760/(760-depth)
   return [x+s*(xx*f-yy*h),y+s*(xx*h+yy*f),depth,s]
  }
 }
 function path(ps,c,width=1,fill=null){
  g.beginPath();for(const p of ps)g.lineTo(p[0],p[1])
  if(fill){g.closePath();g.fillStyle=fill;g.fill()}
  if(width){g.strokeStyle=c;g.lineWidth=width;g.stroke()}
 }
 function grad(a,b,...cs){
  const gr=g.createLinearGradient(a[0],a[1],b[0],b[1])
  cs.forEach((s,i)=>gr.addColorStop(i/(cs.length-1),s));return gr
 }
 function halo(x,y,r,c,alpha=.5,background=false){
  if(!background){
   const bandX=max(0,min(4,x/110)),i=Math.floor(bandX)
   const light=glow[i]+(glow[min(4,i+1)]-glow[i])*(bandX-i)
   alpha=min(1,alpha*(1+.32*light))
   r*=1+.2*light
  }
  const l=g.createRadialGradient(x,y,0,x,y,r)
  l.addColorStop(0,c);l.addColorStop(.25,c+'66');l.addColorStop(1,c+'00')
  g.save();g.globalCompositeOperation='lighter';g.globalAlpha*=alpha;g.fillStyle=l;g.fillRect(x-r,y-r,r*2,r*2);g.restore()
 }
 function bead(p,size,c){
  const [x,y,,scale=1]=p,r=size*scale
  halo(x,y,r*3.5,c,.62)
  const l=g.createRadialGradient(x-r*.32,y-r*.42,0,x,y,r)
  ;['#ffffff',c,c+'ab','#101525',c].forEach((v,i)=>l.addColorStop([0,.22,.48,.88,1][i],v))
  g.beginPath();g.arc(x,y,r,0,TAU);g.fillStyle=l;g.fill();g.strokeStyle=c;g.lineWidth=.65;g.stroke()
 }
 function textAt(x,y,s,c='#e1e7fa'){
  g.fillStyle=c;g.font='500 13px "Helvetica Neue",Arial';g.textAlign='center';g.fillText(s,x,y)
 }
 function curve(n,fn){return Array.from({length:n+1},(_,i)=>fn(i/n))}
 function ring(P,r,c,phase=0,ratio=1){
  const at=k=>P(r*cos(k*TAU),r*ratio*sin(k*TAU))
  // Keep large orbital guides inside the canvas even when seen face-on.
  if(r>100){
   const span=max(...curve(36,at).map(p=>abs(p[1]-98)))
   if(span>89)r*=89/span
  }
  const ps=curve(70,at)
  path(ps,grad(ps[0],ps[36],c+'36',c+'d0',c+'4a'),.8)
  if(phase!==null)bead(at(t*.12+phase),2.2,c)
 }
 function strand(a,b,c,phase=0,amp=14,lit=true){
  const at=(u,j)=>[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u+sin(PI*u)*(amp+j*(1+.42*sin(t*1.4+phase+u*5)))]
  path(curve(30,u=>at(u,0)),c+'19',5)
  for(let j=-3;j<=3;j++)path(curve(32,u=>at(u,j)),c+(j?'32':'ac'),j?.58:1)
  if(lit){const p=at((phase+t*.29)%1,0);halo(...p,11,c,.9);bead(p,2.1,'#ffffff')}
 }
 function slab(P,w,h,z,d,c){
  const layer=k=>[P(-w,-h,k),P(w,-h,k),P(w,h,k),P(-w,h,k)]
  const front=layer(z),back=layer(z-d)
  for(let i=0;i<4;i++){
   const j=(i+1)%4
   path([front[i],front[j],back[j],back[i],front[i]],c+'aa',.6,grad(front[i],back[j],c+'bc','#151f39',c+'55'))
  }
  path([...front,front[0]],c+'ed',.85,grad(front[0],front[2],c+'af','#1a243b','#11192c',c+'64'))
 }
 function field(){
  const average=glow.reduce((sum,v)=>sum+v,0)/glow.length
  g.clearRect(0,0,440,200);halo(220,100,159+24*average,accent,.11+.13*average,true)
  stars.forEach(([u,v,s],i)=>{g.fillStyle=i%3?'#dce8ff55':accent+'99';g.fillRect((u+440+rx*8*s+sin(t*.3+i)*s*3)%440,v+ry*6*s,s,s)})
 }
 // Wide constellations share a pivot. Fit the vertical extent when pitched toward the viewer.
 function constellation(yaw,pitch){
  const project=camera(220,100,yaw,pitch)
  const fit=1/(1+1.6*abs(sin(pitchOffset)))
  return (u,v,z)=>{
   const [x,y,d,s]=project(u,v,z)
   return [x,100+(y-100)*fit,d,s]
  }
 }
 function follow(i,[x,y,z=0],w,h){
  const b=controls[i]
  if(!b)return
  b.style.left=x/4.4+'%';b.style.top=y/2+'%'
  b.style.zIndex=String(250+Math.round(z))
  if(w)b.style.width=w/4.4+'%'
  if(h)b.style.height=h/2+'%'
 }
 function paint(){
  field()
  const drift=sin(t*.6),tilt=.15*drift+.32*rx,lift=ry*.26+.08*cos(t*.7)
  const hit=i=>hover===i
  if(key==='chemistry-research'){
   const P=camera(188,98,.54*sin(t*.65)+rx*.85,.38*cos(t*.55)+ry*.6,.45+t*.12)
   ring(camera(188,98,tilt,1.18+lift,-.22),143,'#729be9',.2)
   ring(camera(188,98,tilt,1.33+lift,.27),128,'#edaf64',.7)
   const cloud=[]
   for(let k=0;k<orbital*2;k++){
    const a=PI*k/orbital,c=k%2?'#83baff':'#ffc06a'
    for(let i=0;i<44;i++){
     const u=PI*i/44,L=40*(1-cos(u)),R=sin(u)*(37-7*orbital)
     const ps=curve(63,v=>{
      const f=v*TAU+t*.27+i*.035,b=R*cos(f)
      return P(L*cos(a)-b*sin(a),L*sin(a)+b*cos(a),R*sin(f))
     })
     cloud.push([ps[0][2],ps,c])
    }
   }
   cloud.sort((a,b)=>a[0]-b[0])
   g.globalCompositeOperation='lighter'
   for(const [z,ps,c] of cloud){
    path(ps,c+(z>0?'42':'22'),.7)
    g.fillStyle=c+(z>0?'ae':'52')
    for(let i=0;i<ps.length;i+=3)g.fillRect(ps[i][0],ps[i][1],1.1,1.1)
   }
   g.globalCompositeOperation='source-over';bead([188,98],6,'#fff0bf')
   ;['2p','3d','4f'].forEach((s,i)=>{const y=48+i*52,on=orbital===i+1||hit(i+1);if(on)halo(374,y,36,accent,.4);ring(camera(374,y),19,on?accent:'#6c7995',on?.4:null);textAt(374,y+4,s,on?accent:undefined)})
  }else if(key==='entanglement-research'){
   const P=constellation(tilt*.56,lift),seq=routes[route]
   const dots=nodes.map(([x,y],i)=>P(x-220,y-100+4*sin(t+i),sin(i*4+t*.55)*32))
   for(const line of routes)for(let i=1;i<line.length;i++)path([dots[line[i-1]],dots[line[i]]],'#7386ba44',1)
   for(let i=1;i<seq.length;i++)strand(dots[seq[i-1]],dots[seq[i]],accent,i*.28,i%2?11:-11)
   dots.forEach((p,i)=>{
    const active=seq.includes(i),c=active?accent:'#64718f'
    ring(camera(p[0],p[1],tilt,1.04+lift,i*.8+t*.38),22,c,active?i*.13:null)
    bead(p,active?11:7,c)
   })
  }else if(key==='about'||key==='experience'){
   const isPath=key==='about',pts=isPath?points:[[111,103],[329,67]]
   const P=camera(220,134,tilt*.48,1.33+lift*.26,-.05)
   for(let i=-12;i<=12;i++)path(curve(65,u=>P(u*402-201,17*cos(i*.26+t*.45+u*6),i*6)),accent+'29',.65)
   const project=constellation(tilt*.24,lift*.3)
   const stars=pts.map(([x,y],i)=>project(x-220,y-100+4*sin(t*.92+i),28*sin(i*2)))
   stars.forEach((p,i)=>follow(i,[p[0],p[1]+9,p[2]],isPath?65:120,66))
   stars.forEach((p,i)=>{if(i)strand(stars[i-1],p,accent,.3*i,i%2?-19:19)})
   stars.forEach(([x,y],i)=>{
    const c=paths[(i+4)%5][2],on=hit(i)||chosen===i
    ring(camera(x,y,tilt,.98+lift,i*.75+t*.27),on?28:19,c,.25*i)
    bead([x,y],on?12:8,c)
    textAt(x,y+37,isPath?places[i]:i?'2025 · SEO & AI':'2023–24 · Security',on?c:undefined)
   })
  }else if(key==='projects'||key==='reader'){
   const game=key==='projects',n=game?5:items.length
   for(let i=0;i<n;i++){
    const x=game?48+i*86:21+(i+.5)*398/n,c=game?colors[i]:accent,on=hit(i)||chosen===i
    const bars=game?11:1
    const P=camera(x,game?92:100,tilt+.48,lift-.18)
    const base=game?0:52
    if(on)halo(x,94,72,c,.4)
    for(let j=bars-1;j>=0;j--){
     const z=game?sin(j*.57+t+i)*14:0
     const h=game?9+abs(sin(j*.45+i+t*.85)*cos(j*.23-t*.53))*43+(on?8:0):min(110,14+items[i].textContent.length*.19)
     const a=game?3:min(13,145/n),dx=game?(j-5)*6.6:0
     const R=(u,v,k)=>P(dx+u,v+base-(game?0:h*.5),z+k)
     slab(R,a,game?h:h*.5,0,a*1.5,c)
     if(!game||j===5)bead(P(dx,base-h-4,z),game?2:3,c)
    }
    if(game)textAt(x,179,games[i],on?c:undefined)
   }
  }else if(key==='posts'){
   const W=constellation(tilt*.16,lift*.4)
   const pts=items.map(({x,y},i)=>W(x-220,y-100+3*sin(i+t),(12+37*abs(sin(yawOffset)))*cos(i+t*.6)))
   for(let i=1;i<pts.length;i++)strand(pts[i-1],pts[i],items[i].color,i*.33,8*sin(i),!items[i].hidden)
   pts.forEach((p,i)=>{
    follow(i,p,26,32)
    const {color,hidden}=items[i]
    if(!hidden)ring(camera(p[0],p[1],tilt,1.09+lift,t*.32+i),hit(i)?24:15,color,hit(i)?0:null)
    bead(p,hidden?2:hit(i)?11:6.8,color)
   })
  }else if(key==='publications'||key==='recruiters'){
   const papers=key==='publications'
   for(let i=0;i<(papers?3:2);i++){
    const x=papers?87+i*133:123+i*194,c=papers?colors[(i+3)%5]:accent
    const n=papers?[1,1,3][i]:i+1,on=hit(i)||papers&&chosen===i+1
    const P=camera(x,86+sin(i+t)*5-(on?7:0),tilt-.43,.28+lift,.08*sin(i+t*.65))
    halo(x,90,75,c,on?.45:.18)
    for(let j=n-1;j>=0;j--)slab(P,39,51,-j*(on?24:14),4,c)
    for(let j=0;j<8;j++)path([P(-27,-35+j*9,1),P(j%4?25:4,-35+j*9,1)],c+(j?'99':'ff'),j?1.4:4)
    path([P(-35,-47,1),P(35,-47,1)],'#fafcffab',1)
    textAt(x,179,papers?['Preprint','Journal','Conference'][i]:i?'CV · 2 pages':'Résumé · 1 page',on?c:undefined)
   }
  }else if(key==='recognition'){
   groups.forEach((name,i)=>{
    const x=86+134*i,c=colors[i+1],on=hit(i)||chosen===i+1
    const P=camera(x,78+sin(t+i)*5,tilt+.46*sin(t*.75+i),lift,.07*drift)
    path([[-25,18],[-31,70],[0,52],[31,70],[25,18]].map(([a,b])=>P(a,b,-6)),c,.9,c+'53')
    const loop=(r,z)=>curve(60,u=>P(r*cos(u*TAU),r*sin(u*TAU),z))
    for(let j=-6;j<=2;j++)path(loop(43,j),c+'bb',1,grad(P(-30,-33),P(35,33),c,'#232840','#131930',c))
    path(loop(36,3),c,1.2)
    for(let j=0;j<32;j++)bead(P(39*cos(j*PI/16),39*sin(j*PI/16),3),1,c)
    path(curve(10,j=>P((Math.round(j*10)%2?10:24)*sin(j*TAU),-(Math.round(j*10)%2?10:24)*cos(j*TAU),4)),c,1.5,c+'52')
    bead(P(0,0,6),on?10:6,c);halo(...P(34*cos(t+i),34*sin(t+i)).slice(0,2),16,c)
    textAt(x,177,name,on?c:undefined)
   })
  }else if(key==='carton'){
   steps.forEach((name,i)=>{
    const x=96+124*i,y=93+5*sin(t+i),P=camera(x,y,tilt,.24+lift,.15*sin(t+i))
    const c=['#ffd395','#9cc9ff','#8bfcd8'][i]
    halo(x,y,75,c,.32)
    for(let j=0;j<36;j++){
     const u=j*PI/36,r=33*sin(u)*(1-.2*cos(u))
     path(curve(42,v=>P(r*cos(v*TAU),-46*cos(u),r*sin(v*TAU))),c+'70',.8)
    }
    bead([x,y],hit(i)?18:12,c);textAt(x,171,name)
   })
  }else if(key==='security-research'){
   const n=[2,4,7][packet]
   textAt(220,33,'One message · '+n+' packets')
   strand([27,100],[413,100],accent,.2,20)
   for(let j=0;j<n;j++){
    const a=308/n,x=66+(j+.5)*a,y=96+8*sin(j+t*1.7)
    const P=camera(x,y,tilt+.37,lift-.31)
    slab(P,min(30,a*.36),20,10,22,'#81dbce')
    textAt(x+3,y+8,j+1)
   }
   bead([27,100],8,accent);bead([413,100],8,accent)
  }else if(key==='reach'){
   const P=camera(240,98+drift*5,tilt-.24,lift+.12,-.1)
   for(let i=0;i<4;i++)strand([15+i*16,62+26*i],P(-77,0),colors[i],i*.16,6)
   slab(P,78,46,0,6,accent)
   const flap=[P(-78,-46),P(0,hit(0)?-58:9+10*drift,hit(0)?58:15),P(78,-46)]
   path([P(-78,46),P(0,-8),P(78,46)],accent,1)
   path(flap,accent,1.6,grad(flap[0],flap[2],accent,'#303b61',accent))
   bead(flap[1],6,accent)
  }else if(key==='map'||key==='contact'){
   const map=key==='map'
   for(let i=0;i<3;i++)ring(camera(220,100,tilt,1.2+lift,t*.15+i*PI/3),map?80:64,colors[i+2],i*.35)
   bead([220,100],17,accent)
   if(map){
    controls.forEach((b,i)=>{
     const a=(i-1)*TAU/5-PI/2+.15*drift
     const p=i?constellation(tilt+.16,lift)(139*cos(a),67*sin(a),34*sin(t+i)):[220,100]
     if(i)bead(p,hit(i)?12:8,colors[(i-1)%5])
     follow(i,p,40,40)
    })
   }else contact.forEach((n,i)=>{
    const pos=constellation(tilt*.24,lift*.3)(i%2?135:-135,(i<2?-49:37)+4*sin(i+t),35*cos(i*2))
    const [x,y]=pos
    follow(i,[x,y+8,pos[2]],75,56)
    strand([220,100],[x,y],colors[i],i*.43,i%2?17:-17)
    bead([x,y],hit(i)?13:9,colors[i]);textAt(x,y+31,n)
   })
  }
 }
 function wake(){if(!frameId&&visible&&!band.hidden)frameId=requestAnimationFrame(frame)}
 function frame(now){
  frameId=0
  if(!visible||band.hidden||document.hidden)return
  if(!drag&&!paused&&now-last<32){wake();return}
  if(paused&&tween){yawOffset=tween.x+tween.dx;pitchOffset=tween.y+tween.dy;tween=null}
  if(!paused){t+=min(55,now-last)*.001;rx+=(tx-rx)*.17;ry+=(ty-ry)*.17}
  if(tween){
   const u=min(1,(now-tween.start)/550),ease=u*u*(3-2*u)
   yawOffset=tween.x+tween.dx*ease;pitchOffset=tween.y+tween.dy*ease
   if(u===1)tween=null
  }
  const ease=1-Math.exp(-min(now-last,80)/240)
  for(let i=0;i<glow.length;i++){
   const target=levels&&!paused&&!reduce.matches?levels[i]/255:0
   glow[i]+=ease*(target-glow[i])
   if(glow[i]<.001)glow[i]=0
  }
  last=now;paint()
  if(!paused)wake()
 }
 function orient(x,y){
  tween=null
  if(paused){yawOffset=x;pitchOffset=y}
  else tween={start:performance.now(),x:yawOffset,y:pitchOffset,dx:(x-yawOffset)%TAU,dy:(y-pitchOffset)%TAU}
  wake()
 }
 // Each section draws without replacement. Only the primary action follows a find.
 const decks=new Map()
 const preview=document.createElement('dialog')
 preview.className='section-find'
 preview.setAttribute('aria-labelledby','find-title')
 preview.innerHTML='<button class="find-close" aria-label="Close preview">×</button><div class="tagline-mini"></div><h2 id="find-title"></h2><p></p><footer><button class="find-open"></button><button class="find-next">Another find　↻</button></footer>'
 document.body.append(preview)
 q('.find-close',preview).onclick=()=>preview.close()
 preview.onclick=e=>{
  const r=preview.getBoundingClientRect()
  if(e.target===preview&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))preview.close()
 }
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
   const a=q('.post-card h2 a[href^="Posts/Post'+n+'-"]')
   if(a)add(clean(a),excerpt(q('p',a.closest('.post-card'))),'Open story',()=>a.click())
  }
  const rows=selector=>all('#'+key+' '+selector)
  if(key==='posts'){
   all('.post-card h2 a').forEach(a=>add(clean(a),excerpt(q('p',a.closest('.post-card'))),'Open story',()=>a.click()))
  }else if(key==='reader'){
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
   rows('.row').forEach((row,i)=>add(questions[i],clues[i],'Explore '+games[i],()=>{controls[i].click();reveal(row)}))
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
   all('[data-atom-node]').forEach((n,i)=>add(n.getAttribute('aria-label'),ideas[i],'Explore this orbit',()=>controls[i].click()))
  }else if(key==='carton'){
   const stages=[
    ['One test, three spoiled eggs','A dozen eggs hide three bad ones. A single random test has a one-in-four chance of finding one. How many tests would you spend?'],
    ['The cost of checking','Cracking an egg tells you what was inside. Now imagine the test also uses up an entangled pair. Which pairs would you sacrifice?'],
    ['A good sample, a bad egg','Even if every egg you checked was good, a spoiled one could still be hiding in the carton. What can the sample tell you about the rest?']]
   stages.forEach(([title,body],i)=>add(title,body,'Try this stage',()=>{controls[i].click();jump(q('#lesson'))}))
  }else if(key==='contact'||key==='reach'){
   const prompts=['If we built a game around a quantum effect, which effect would you choose and how would a player discover it?','If we could run only one experiment on a quantum network, what would you want that experiment to tell us?','What is one result from your work that changed your mind about a research question?']
   prompts.forEach((body,i)=>add(['Quantum game ideas','A network experiment','Changing your mind'][i],body,'Go to the message form',()=>{if(key==='contact')location.hash='reach';else controls[0].click()}))
  }else if(key.endsWith('-research')){
   const topics={
    'entanglement-research':[
     ['Can you test a pair and still use it?','Testing a pair can consume it. Randomly testing some pairs gives evidence about the average quality of the ones you keep.','Try the carton experiment',()=>location.hash='carton'],
     ['Two numbers, two sources','A certificate from 3,000 pairs came out to 0.818. A model predicted 0.817. The close agreement raises a question about what each number guarantees.']],
    'chemistry-research':[
     ['Can a test catch a mistake you planted?','I deliberately introduced faults to check whether randomized perturbations could catch parameters that had been tied together incorrectly.'],
     ['Different positions, shared parameters','Symmetry can require two parts of a molecular model to share a parameter. I built that constraint into the trainable Hamiltonian.'],
     ['Where does a model start learning?','Before training, I calibrated integrals from PySCF against reference Slater–Koster tables to set the starting parameters.']],
    'security-research':[
     ['Why count packets?','A larger authentication certificate can spill across multiple packets. Try changing the message size in the illustration while keeping packet capacity fixed.','Change message size',()=>controls[0].click()],
     ['What would make a faster handshake convincing?','My thesis targets a 40% reduction in flow completion time under elevated wireless error rates. That is a goal for the simulation to test.'],
     ['Two baselines for one experiment','I compare IPv4 and IPv6 separately to see which effects come from the protocol and which come from the proposed architecture.']]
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
 function surprise(){
  const item=draw()
  q('.tagline-mini',preview).textContent=article?'From this story':key.endsWith('-research')?({ 'entanglement-research':'Networks','chemistry-research':'Chemistry','security-research':'Security' })[key]:presets[key][1]
  q('h2',preview).textContent=item.title
  q('p',preview).textContent=item.body
  const open=q('.find-open',preview)
  open.textContent=item.label+' ↗'
  open.onclick=()=>{preview.close();item.open()}
  if(!preview.open)preview.showModal()
 }
 q('.find-next',preview).onclick=surprise
 switchMode.onclick=()=>setMode(!direct)
 tools.children[2].onclick=()=>orient(0,0)
 host.onkeydown=e=>{
  const step=.21
  if(!direct&&(e.key==='Enter'||e.key===' ')){if(!e.repeat)surprise()}
  else if(e.key==='Home')orient(0,0)
  else if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)){
   tween=null
   yawOffset+=step*((e.key==='ArrowRight')-(e.key==='ArrowLeft'))
   pitchOffset+=step*((e.key==='ArrowUp')-(e.key==='ArrowDown'))
   wake()
  }else return
  e.preventDefault()
 }
 host.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0)return
  tween=null;blockClick=false
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,yaw:yawOffset,pitch:pitchOffset}
  e.target.setPointerCapture(e.pointerId)
 }
 host.onpointermove=e=>{
  const rect=host.getBoundingClientRect()
  if(drag&&e.pointerId===drag.id){
   const dx=e.clientX-drag.x,dy=e.clientY-drag.y
   if(!blockClick&&Math.hypot(dx,dy)<5)return
   blockClick=true;host.classList.add('turning')
   yawOffset=drag.yaw+TAU*dx/rect.width
   pitchOffset=drag.pitch-PI*dy/rect.height
   wake();return
  }
  tx=2*(e.clientX-rect.left)/rect.width-1;ty=2*(e.clientY-rect.top)/rect.height-1
 }
 host.onpointerup=host.onpointercancel=host.onlostpointercapture=e=>{
  if(drag?.id!==e.pointerId)return
  drag=null;host.classList.remove('turning')
 }
 host.addEventListener('click',e=>{
  if(blockClick&&e.detail){e.preventDefault();e.stopImmediatePropagation();return}
  if(!direct&&e.target===host)surprise()
 },true)
 host.onpointerleave=()=>{tx=ty=0}
 new IntersectionObserver(([e])=>{visible=e.isIntersecting;wake()}).observe(host)
 document.addEventListener('visibilitychange',wake)
 motion.addEventListener('click',wake)
 for(const event of ['selectionchange','viewchange'])addEventListener(event,schedule)
 if(!article)new MutationObserver(schedule).observe(q('#post-count'),{childList:true})
 schedule()
}

})()
