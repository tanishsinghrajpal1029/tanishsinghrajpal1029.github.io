(()=>{
const q=s=>document.querySelector(s),box=q('.optics'),c=q('canvas'),g=c.getContext('2d'),paths=[...document.querySelectorAll('.paths a')]
const {sin,cos,PI,random,min,max,hypot}=Math,reduce=matchMedia('(prefers-reduced-motion:reduce)')
const colors=paths.map((a,i)=>{a.style.setProperty('--y',(14+i*18)+'%');return a.style.getPropertyValue('--c')})
const stars=Array.from({length:520},()=>[random(),random(),random()**4*1.5+.22])
let w,h,r,x,y,canvasLeft,canvasTop,targets=[],time=0,last=0,playing=!reduce.matches,visible=true,active=-1,tx=0,ty=0,rx=0,ry=0,dirty=true
function invalidate(){dirty=true}
addEventListener('viewchange',invalidate)
reduce.addEventListener('change',invalidate)
function fit(){
 const b=c.getBoundingClientRect()
 w=b.width;h=b.height;if(!w||!h)return
 canvasLeft=c.offsetLeft;canvasTop=c.offsetTop
 const d=min(devicePixelRatio,2)
 c.width=w*d;c.height=h*d;g.setTransform(d,0,0,d,0,0)
 x=w*.35;y=h*.50;r=min(w*.214,h*.32)
 targets=paths.map(a=>{const t=a.getBoundingClientRect();return [t.left-b.left+4,t.top-b.top+t.height/2]})
 dirty=true
}
function line(ps,stroke,width,fill){
 g.beginPath();for(const [u,v] of ps)g.lineTo(u,v)
 if(fill){g.closePath();g.fillStyle=fill;g.fill()}
 if(width){g.strokeStyle=stroke;g.lineWidth=width;g.stroke()}
}
function fade(a,b,cs){
 const grad=g.createLinearGradient(...a,...b)
 cs.forEach((color,i)=>grad.addColorStop(i/(cs.length-1),color))
 return grad
}
function light(a,b,R,color,strength=1){
 const grad=g.createRadialGradient(a,b,0,a,b,R)
 grad.addColorStop(0,'#fff');grad.addColorStop(.05,color+'ee');grad.addColorStop(.27,color+'56');grad.addColorStop(1,color+'00')
 g.save();g.globalAlpha*=strength;g.fillStyle=grad;g.fillRect(a-R,b-R,2*R,2*R);g.restore()
}
// Cross-section in prism space (+y down). The glass and light share the camera.
// SCHOTT N-F2, indices relative to air at 656.3, 589.3, 546.1, 486.1, 435.8 nm.
// https://media.schott.com/api/public/content/38cbbe876d324e03b1881d33f3d26635?v=723d67d6#page=71
const tri=[[-.05,-1.06],[-1,.76],[1,.76]]
const wavelengths=[656.3,589.3,546.1,486.1,435.8]
const indices=[1.61506,1.61990,1.62408,1.63208,1.64209]
const degree=PI/180
const normal=base=>Math.atan2(tri[0][0]-base[0],base[1]-tri[0][1])
const n1=normal(tri[1]),n2=normal(tri[2])
// Stay clear of total internal reflection at the second face, including violet.
const minAngle=34.6,maxAngle=58,initialAngle=n1/degree+9
function trace(angle){
 const [top,left,right]=tri
 const incident=n1-angle*degree
 const entry=top.map((v,i)=>v+.44*(left[i]-v))
 const slope=(right[0]-top[0])/(right[1]-top[1])
 const rays=indices.map(n=>{
  const inner=n1+Math.asin(sin(incident-n1)/n)
  const m=Math.tan(inner)
  const dx=(top[0]+slope*(entry[1]-top[1])-entry[0])/(1-slope*m)
  const exit=[entry[0]+dx,entry[1]+dx*m]
  const outer=n2+Math.asin(n*sin(inner-n2))
  const screen=[.96,exit[1]+(.96-exit[0])*Math.tan(outer)]
  return {exit,screen,inner,outer}
 })
 return {entry,incident,rays}
}
const beam=document.createElement('div')
beam.className='beam-control'
beam.tabIndex=0
beam.setAttribute('role','slider')
beam.setAttribute('aria-label','Angle of incidence from the surface normal')
beam.setAttribute('aria-orientation','vertical')
beam.setAttribute('aria-valuemin',minAngle)
beam.setAttribute('aria-valuemax',maxAngle)
beam.title='Drag up or down to refract light · Double-click to reset'
const knob=document.createElement('span')
beam.append(knob)
box.insertBefore(beam,q('.glass'))
let optics,angle,drag=null,beamY
let cameraTurn=0,cameraPitch=1
function setAngle(value){
 angle=max(minAngle,min(maxAngle,value))
 optics=trace(angle)
 const label=angle.toFixed(1)
 beam.setAttribute('aria-valuenow',label)
 beam.setAttribute('aria-valuetext',label+' degrees')
 knob.textContent=label+'°'
 paths.forEach((a,i)=>{
  const deviation=(optics.rays[i].outer-optics.incident)/degree
  a.title=wavelengths[i]+' nm · '+deviation.toFixed(2)+'° deviation · N-F2 glass'
 })
 invalidate()
}
setAngle(initialAngle)
beam.onpointerdown=e=>{
 if(drag||e.button!==0||!beamY)return
 const b=c.getBoundingClientRect()
 const at=beamY(e.clientX-b.left)
 drag={id:e.pointerId,at,start:e.clientY,base:at(angle)}
 beam.setPointerCapture(e.pointerId)
 highlight(-1)
}
beam.onpointermove=e=>{
 if(drag?.id!==e.pointerId)return
 const target=drag.base+e.clientY-drag.start
 // Invert the projected line at the grab point, accounting for perspective.
 let lo=minAngle,hi=maxAngle
 for(let j=0;j<14;j++){
  const mid=(lo+hi)/2
  if(drag.at(mid)<target)lo=mid
  else hi=mid
 }
 setAngle((lo+hi)/2)
}
function release(e){
 if(drag?.id===e.pointerId)drag=null
}
beam.onpointerup=beam.onpointercancel=beam.onlostpointercapture=release
beam.ondblclick=()=>setAngle(initialAngle)
beam.onkeydown=e=>{
 const step=e.shiftKey?5:1
 const value={ArrowUp:angle+step,ArrowRight:angle+step,ArrowDown:angle-step,ArrowLeft:angle-step,Home:minAngle,End:maxAngle,Enter:initialAngle}[e.key]
 if(Number.isFinite(value)){e.preventDefault();setAngle(value)}
}
let tips=[]
function render(){
 g.clearRect(0,0,w,h)
 g.globalCompositeOperation='lighter'
 light(x,y,r*2.5,'#4761bf',.19)
 for(let [u,v,d] of stars){g.fillStyle='#bdcdff';g.globalAlpha=.33+.21*sin(35*u+time);g.fillRect(u*w,v*h,d,d)}
 g.globalAlpha=1
 // One phase for the outward turn, glass expansion and five beams.
 const phase=time*.56,turn=sin(phase),outward=(1+turn)*.5,pulse=outward**2
 // One forward pass per turn. The white crest arrives as the glass begins
 // expanding, then the five crests reach their labels at maximum expansion.
 const cycle=(phase/(2*PI)+.75)%1
 const incoming=(cycle-.32)/.23,inside=(cycle-.55)/.16,beyond=(cycle-.71)/.29
 const white=sin(PI*min(1,max(0,(cycle-.28)/.4)))**2
 // Hold the camera during direct manipulation, then ease back into orbit.
 const yaw=-.38+.16*cameraTurn+rx*.43,pitch=.16+.1*cameraPitch+ry*.29
 function project(X,Y,Z){
 const A=X*cos(yaw)+Z*sin(yaw),B=Z*cos(yaw)-X*sin(yaw),C=Y*cos(pitch)-B*sin(pitch),D=Y*sin(pitch)+B*cos(pitch)
 const m=r*(1+.04*((1+cameraTurn)*.5)**2)*4.5/(4.5-D)
 return [x+(A+C*.13)*m,y+(C-A*.13)*m]
 }
 const [A,B,C,D,E,F]=[.42,-.42].flatMap(z=>tri.map(([u,v])=>project(u,v,z)))
 const entry=project(...optics.entry,0)
 const exits=optics.rays.map(ray=>project(...ray.exit,0))
 tips=optics.rays.map(ray=>project(...ray.screen,0))
 // Extend the projected incident line to the canvas edge without changing its angle.
 const slopeAt=value=>{
  const prior=project(optics.entry[0]-1,optics.entry[1]-Math.tan(n1-value*degree),0)
  return (entry[1]-prior[1])/(entry[0]-prior[0])
 }
 const slope=slopeAt(angle)
 const source=[0,entry[1]-entry[0]*slope]
 const gripX=w*.118,gripY=source[1]+gripX*slope
 beamY=u=>{
  const dx=min(u,entry[0]-24)-entry[0]
  return value=>entry[1]+dx*slopeAt(value)
 }
 const tilt=Math.atan(slope)
 beam.style.width=max(44,22+(entry[0]-gripX)*hypot(1,slope)-8)+'px'
 beam.style.transform='translate('+(canvasLeft+gripX-22)+'px,'+(canvasTop+gripY-22)+'px) rotate('+tilt+'rad)'
 knob.style.transform='rotate('+(-tilt)+'rad)'
 // Soft band along the beam, with no point light at the second face.
 function crest(a,b,k,col,width){
  if(k<-.22||k>1.22)return
  const at=t=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]
  line([a,b],fade(at(k-.22),at(k+.22),[col+'00',col+'ce',col+'00']),width)
 }
 g.save();g.translate(x,y);g.rotate(-.26)
 for(let i=0;i<3;i++){g.beginPath();g.ellipse(0,0,r*(1.29+i*.17),r*(1.29+i*.17),0,0,PI*2);g.strokeStyle='#a3bfff1c';g.lineWidth=.7;g.stroke()}
 for(let i=0;i<100;i++){let a=i*PI/50,t=r*1.46;line([[t*cos(a),t*sin(a)],[(t+((i%5)?3:7))*cos(a),(t+((i%5)?3:7))*sin(a)]],'#bcd3ff50',.75)}
 g.restore()
 line([source,entry],'#cbebff25',5+6*white)
 line([source,entry],'#e3faffd0',1.3+white)
 crest(source,entry,incoming,'#ffffff',3.4)
 // Dotted callouts are navigation guides, separate from the optical paths.
 g.save()
 g.setLineDash([2,3])
 targets.forEach(([ex,ey],i)=>{
  const col=colors[i],focus=active===i
  g.globalAlpha=active<0 ? .80 : focus?1:.18
  line([tips[i],[ex,ey]],col,focus?2:1.2)
  if(beyond>=.5){
   const progress=2*beyond-1
   const [u,v]=tips[i]
   light(u+(ex-u)*progress,v+(ey-v)*progress,13,col,.65*sin(PI*progress))
  }
  light(ex,ey,(focus?40:18)*(1+.85*pulse),col,.58+.42*pulse)
 })
 g.restore()
 g.globalAlpha=1
 g.globalCompositeOperation='source-over'
 const faces=[[D,E,F],[A,D,E,B],[B,C,F,E],[A,C,F,D],[A,B,C]]
 const shades=[['#cafbff9e','#28559690','#1123495c'],['#cff1fff0','#6777be65','#97c3ff90'],['#20305a73','#8ea4dfbb','#5e7cd24a'],['#f4fcffdf','#39437e60','#c398fa8c'],['#c9e7ff85','#1c35595e','#a7d9ff24','#2b386977','#89d9f28a']]
 faces.forEach((p,i)=>line(p,'#cadfffa8',1,fade(p[0],p[2],shades[i])))
 g.globalCompositeOperation='lighter'
 for(const p of faces){
  for(let i=0;i<p.length;i++){
   const a=p[i],b=p[(i+1)%p.length]
   line([a,b],fade(a,b,['#bbd0ff33','#f2ffffbb','#a69dff55']),.85)
  }
 }
 g.save()
 line([A,B,C],null,0,'#03071710');g.clip()
 for(let j=0;j<68;j++){
 let t=j/68
 line([[x-r,y+r*(t-.53)],[x+r,y+r*(t-.49-.55*sin(time*.4+t*2))]],colors[j%5]+'14',.7)
 }
 g.restore()
 // Draw transmitted rays through the transparent faces. Only the projected
 // endpoints move. Label positions never influence either refraction.
 g.globalCompositeOperation='source-over'
 exits.forEach((exit,i)=>{
  const tip=tips[i],col=colors[i],focus=active===i
  g.globalAlpha=active<0 ? .95 : focus?1:.12
  line([entry,exit,tip],col+'28',focus?7:4)
  line([exit,tip],col+'14',focus?19:10+6*pulse)
  line([entry,exit,tip],col,focus?2.3:1.1+.45*pulse)
  g.globalCompositeOperation='lighter'
  crest(entry,exit,inside,col,2.4)
  crest(exit,tip,beyond*2,col,2.6)
  g.globalCompositeOperation='source-over'
 })
 g.globalCompositeOperation='lighter'
 g.globalAlpha=1
 light(...A,r*.23,'#a2d4ff',.72);light(...B,r*.13,'#80caff',.75)
 light(...entry,r*(.27+.19*white),'#a9e5ff',.74+.26*white)
}
function frame(now){
 if(visible&&w&&!document.hidden&&now-last>=32&&(playing||dirty)){
 if(playing)time+=min(now-last,55)*.001
 if(!drag){
  if(playing){
   cameraTurn+=(sin(time*.56)-cameraTurn)*.28
   cameraPitch+=(cos(time*.65)-cameraPitch)*.28
  }
  rx+=(tx-rx)*.13;ry+=(ty-ry)*.13
 }
 render();last=now;dirty=Math.abs(tx-rx)+Math.abs(ty-ry)>.001
 }
 requestAnimationFrame(frame)
}
const preview=document.createElement('div')
preview.id='peek';preview.hidden=true;q('.railguide').prepend(preview)
const snippets=[
 ['Posts/Post9-certifying-entanglement/images/two-layer-certification.png','Can we trust an entangled pair?','Network verification'],
 ['','How do molecular models preserve symmetry?','Hamiltonians'],
 ['assets/last-call.webp','One call. Two doors. A quantum horror game.','The Last Call'],
 ['assets/team.webp','Lab visits, hackathons and conversations','15 stories'],
 ['assets/portrait-mini.webp','From computer engineering to quantum networks','My story']]
function highlight(i){
 if(i===active)return
 preview.hidden=i<0
 if(i>=0){
 const [src,title,tag]=snippets[i]
 preview.style.setProperty('--tone',colors[i])
 preview.innerHTML=(i===1?'':('<img alt="" src="'+src+'">'))+'<b>'+title+'</b><span>'+tag+'</span>'
 if(!reduce.matches)preview.animate([{opacity:0,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:200})
 }
 active=i;paths.forEach((a,j)=>a.classList.toggle('lit',j===i));dirty=true
}
paths.forEach((a,i)=>{a.onfocus=()=>highlight(i);a.onblur=()=>highlight(-1);a.onpointerenter=()=>highlight(i)})
box.onpointermove=e=>{
 if(drag||beam.contains(e.target))return
 const b=c.getBoundingClientRect(),u=e.clientX-b.left,v=e.clientY-b.top
 if(!reduce.matches&&playing){tx=u/w*2-1;ty=v/h*2-1;dirty=true}
 if(e.target===q('.glass'))highlight(-1);if(e.target!==c)return
 if(!tips.length)return
 let near=-1,dist=16
 targets.forEach(([ex,ey],i)=>{
  const [sx,sy]=tips[i],dx=ex-sx,dy=ey-sy
  const k=min(1,max(0,((u-sx)*dx+(v-sy)*dy)/(dx*dx+dy*dy||1)))
  const d=hypot(u-sx-k*dx,v-sy-k*dy)
  if(d<dist){dist=d;near=i}
 })
 c.style.cursor=near>=0?'pointer':'default';highlight(near)
}
box.onpointerleave=()=>{tx=ty=0;highlight(-1)}
c.onclick=()=>{if(active>=0)paths[active].click()}
const toggle=q('#stop')
function label(){toggle.textContent=playing?'Ⅱ　Pause motion':'▶　Play motion'}
toggle.onclick=()=>{playing=!playing;invalidate();label()}
new ResizeObserver(fit).observe(box)
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;dirty=true}).observe(c)
addEventListener('viewchange',()=>{highlight(-1);fit()})
label();fit();requestAnimationFrame(frame)
const dialog=q('#find'),archive=[...document.querySelectorAll('.post-card')]
let bag=[]
function surprise(){
 if(!bag.length)bag=archive.slice()
 const item=bag.splice(Math.floor(random()*bag.length),1)[0]
 dialog.querySelector('h2').textContent=item.querySelector('h2').textContent
 dialog.querySelector('p').textContent=item.querySelector('p').textContent
 q('#visit').href=item.querySelector('h2 a').href
 if(!dialog.open)dialog.showModal()
}
q('#random').onclick=q('.glass').onclick=q('#another').onclick=surprise
q('#dismiss').onclick=()=>dialog.close()
dialog.onclick=e=>{if(e.target===dialog&&e.clientX<dialog.getBoundingClientRect().left)dialog.close()}
})()
