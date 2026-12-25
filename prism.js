(()=>{
const q=s=>document.querySelector(s),box=q('.optics'),c=q('canvas'),g=c.getContext('2d'),paths=[...document.querySelectorAll('.paths a')]
const {sin,cos,PI,random,min,max,hypot}=Math,reduce=matchMedia('(prefers-reduced-motion:reduce)')
const colors=paths.map((a,i)=>{a.style.setProperty('--y',(14+i*18)+'%');return a.style.getPropertyValue('--c')})
const stars=Array.from({length:520},()=>[random(),random(),random()**4*1.5+.22])
const grains=Array.from({length:650},()=>[random(),random()-.5,random()*6.28,random()])
let w,h,r,x,y,targets=[],time=0,last=0,playing=!reduce.matches,visible=true,active=-1,tx=0,ty=0,rx=0,ry=0,dirty=true
function invalidate(){dirty=true}
addEventListener('viewchange',invalidate)
reduce.addEventListener('change',invalidate)
function fit(){
 const b=c.getBoundingClientRect()
 w=b.width;h=b.height;if(!w||!h)return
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
// Draw and hit-test the same curve, even as the glass moves under the pointer.
// The transparent target follows just the incoming beam. The rest of the
// canvas keeps its normal scrolling, surprise and navigation gestures.
const beam=document.createElement('div')
beam.className='white-beam'
beam.tabIndex=0
beam.setAttribute('role','slider')
beam.setAttribute('aria-label','Move the white beam up or down. Enter to center.')
beam.setAttribute('aria-orientation','vertical')
beam.setAttribute('aria-valuemin','-100')
beam.setAttribute('aria-valuemax','100')
beam.setAttribute('aria-valuenow','0')
box.insertBefore(beam,q('.glass'))
let drag=null,pull=0,returning=false,exits=[]
function steer(amount){
 pull=max(-1,min(1,amount))
 returning=false
 beam.setAttribute('aria-valuenow',Math.round(-100*pull))
 invalidate()
}
function centerBeam(){
 if(reduce.matches||!playing)steer(0)
 else if(pull){returning=true;invalidate()}
}
beam.onpointerdown=e=>{
 if(drag||e.button!==0)return
 beam.setPointerCapture(e.pointerId)
 drag={id:e.pointerId,y:e.clientY,initial:pull}
 returning=false
 highlight(-1)
}
beam.onpointermove=e=>{
 if(e.pointerId===drag?.id)steer(drag.initial+(e.clientY-drag.y)/(.63*r))
}
function release(e){
 if(e.pointerId!==drag?.id)return
 drag=null
 centerBeam()
}
beam.onpointerup=beam.onpointercancel=beam.onlostpointercapture=release
beam.onkeydown=e=>{
 const value={ArrowUp:pull-.1,ArrowDown:pull+.1,ArrowLeft:pull+.1,ArrowRight:pull-.1,Home:1,End:-1,Enter:0,Escape:0}[e.key]
 if(!drag&&Number.isFinite(value)){e.preventDefault();steer(value)}
}
beam.onblur=()=>{if(!drag)centerBeam()}
function rayY(k,ey,i,off=0){
 const exit=exits[i]
 return exit[1]+(ey-exit[1])*(k*k*(3-2*k)*.55+.45*k)+sin(PI*k)*r*(off+.048*sin(time*1.2+i+k*6)-pull*(.11+i*.018))
}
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
 const yaw=-.38+.16*turn+rx*.43,pitch=.16+.1*cos(time*.65)+ry*.29
 function project(X,Y,Z){
 const A=X*cos(yaw)+Z*sin(yaw),B=Z*cos(yaw)-X*sin(yaw),C=Y*cos(pitch)-B*sin(pitch),D=Y*sin(pitch)+B*cos(pitch)
 const m=r*(1+.04*pulse)*4.5/(4.5-D)
 return [x+(A+C*.13)*m,y+(C-A*.13)*m]
 }
 const tri=[[-.05,-1.06],[-1,.76],[1,.76]]
 const [A,B,C,D,E,F]=[.42,-.42].flatMap(z=>tri.map(([u,v])=>project(u,v,z)))
 // Refract at fixed points on the two sloping faces in prism coordinates.
 function facePoint([u,v],t){
  return project(tri[0][0]*(1-t)+u*t,tri[0][1]*(1-t)+v*t,0)
 }
 const entry=facePoint(tri[1],.56+.13*pull)
 exits=colors.map((_,i)=>facePoint(tri[2],.56-.08*pull+(i-2)*(.045+.012*pull)))
 const source=[0,y+.3*r+.88*r*pull]
 const tilt=Math.atan2(entry[1]-source[1],entry[0])
 beam.style.width=hypot(entry[0],entry[1]-source[1])+'px'
 beam.style.transform='translateY('+(source[1]-22)+'px) rotate('+tilt+'rad)'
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
 for(let j=0;j<35;j++){
 const u=j/35-.5
 const ps=[]
 for(let i=0;i<=60;i++){const k=i/60;ps.push([entry[0]*k,entry[1]+(1-k)*r*(.21+.65*pull+u*.38+sin(k*7+time+j*.13)*.17)])}
 line(ps,'#b5deff2b',.85+.45*white)
 }
 line([source,entry],'#cbebff25',5+6*white)
 line([source,entry],'#e3faffd0',1.3+white)
 crest(source,entry,incoming,'#ffffff',3.4)
 targets.forEach(([ex,ey],i)=>{
 const exit=exits[i],col=colors[i],focus=active===i
 g.globalAlpha=active<0 ? .85 : focus?1:.19
 function ray(k,off){
 return [exit[0]+k*(ex-exit[0]),rayY(k,ey,i,off)]
 }
 const center=Array.from({length:71},(_,j)=>ray(j/70,0))
 line(center,col+'11',(focus?30:17)*(1+.5*pulse))
 for(let j=0;j<19;j++){
 const ps=[]
 for(let k=0;k<=70;k++)ps.push(ray(k/70,(j-9)*.005+.035*sin(time+k*.08+j*.32)))
 line(ps,col+'38',focus?1.2:.65)
 }
 line(center,col+'b0',(focus?2:.9)*(1+.65*pulse))
 for(let j=0;j<grains.length;j++){
 const [a,b,t,d]=grains[j],k=(a+time*(.035+d*.06))%1
 const [px,py]=ray(k,b*(.16+d*.38)+.04*sin(time+t))
 g.fillStyle=col+(d>.87?'cc':'55');g.fillRect(px,py,d*1.5+.2,d*1.5+.2)
 }
 if(beyond>=0)light(...ray(beyond,0),focus?23:15,col,sin(PI*beyond))
 light(ex,ey,(focus?40:18)*(1+.85*pulse),col,.58+.42*pulse)
 })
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
 exits.forEach((exit,i)=>{
  g.globalAlpha=active<0 ? .88 : active===i?1:.32
  line([entry,exit],colors[i]+'c0',1.4+.4*pulse)
  crest(entry,exit,inside,colors[i],3)
 })
 g.globalAlpha=1
 light(...A,r*.23,'#a2d4ff',.72);light(...B,r*.13,'#80caff',.75)
 light(...entry,r*(.27+.19*white),'#a9e5ff',.74+.26*white)
}
function frame(now){
 if(visible&&w&&!document.hidden&&now-last>=32&&(playing||dirty)){
 if(playing)time+=min(now-last,55)*.001
 if(returning){
  const next=pull*.78
  steer(!playing||reduce.matches||Math.abs(next)<.003?0:next)
  returning=pull!==0
 }
 if(!drag){rx+=(tx-rx)*.13;ry+=(ty-ry)*.13}
 render();last=now;dirty=Math.abs(tx-rx)+Math.abs(ty-ry)>.001
 }
 requestAnimationFrame(frame)
}
const preview=document.createElement('div')
preview.id='peek';preview.hidden=true;q('.railguide').prepend(preview)
const snippets=[
 ['/Posts/Post9-certifying-entanglement/images/two-layer-certification.png','Can we trust an entangled pair?','Network verification'],
 ['','How do molecular models preserve symmetry?','Hamiltonians'],
 ['/assets/last-call.webp','One call. Two doors. A quantum horror game.','The Last Call'],
 ['/assets/team.webp','Lab visits, hackathons and conversations','15 stories'],
 ['/assets/portrait-mini.webp','From computer engineering to quantum networks','My story']]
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
 if(drag||e.target===beam)return
 const b=c.getBoundingClientRect(),u=e.clientX-b.left,v=e.clientY-b.top
 if(!reduce.matches&&playing){tx=u/w*2-1;ty=v/h*2-1;dirty=true}
 if(e.target===q('.glass'))highlight(-1);if(e.target!==c)return
 if(!exits.length)return
 let near=-1,dist=24
 targets.forEach(([ex,ey],i)=>{
 const exit=exits[i]
 const k=(u-exit[0])/(ex-exit[0])
 if(k<=.13||k>=1.05)return
 const d=Math.abs(rayY(k,ey,i)-v)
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
 dialog.querySelector('#archive-title').textContent=item.querySelector('.post-title').textContent
 dialog.querySelector('p').textContent=item.querySelector('p').textContent
 q('#visit').href=item.querySelector('.post-title a').href
 if(!dialog.open)dialog.showModal()
}
q('#random').onclick=q('.glass').onclick=q('#another').onclick=surprise
q('#dismiss').onclick=()=>dialog.close()
dialog.onclick=e=>{if(e.target===dialog&&e.clientX<dialog.getBoundingClientRect().left)dialog.close()}
})()
