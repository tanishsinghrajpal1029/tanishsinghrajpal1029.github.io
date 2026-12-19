(()=>{
const q=s=>document.querySelector(s),box=q('.optics'),c=q('canvas'),g=c.getContext('2d'),paths=[...document.querySelectorAll('.paths a')]
const {sin,cos,PI,random,min,max,hypot}=Math,reduce=matchMedia('(prefers-reduced-motion:reduce)')
const colors=paths.map((a,i)=>{a.style.setProperty('--y',(14+i*18)+'%');return a.style.getPropertyValue('--c')})
const stars=Array.from({length:520},()=>[random(),random(),random()**4*1.5+.22])
const grains=Array.from({length:650},()=>[random(),random()-.5,random()*6.28,random()])
let w,h,r,x,y,targets=[],time=0,last=0,playing=!reduce.matches,visible=true,active=-1,tx=0,ty=0,rx=0,ry=0,dirty=true
// The same five bands as the player, softened over several canvas frames.
// Only light changes. The prism geometry and pointer targets stay fixed.
const glow = [0,0,0,0,0]
let bands = null
addEventListener('simranlevels', event => { bands = event.detail })
function resetLight(){
 bands=null
 glow.fill(0)
 dirty=true
}
addEventListener('viewchange',resetLight)
reduce.addEventListener('change',resetLight)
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
function render(){
 g.clearRect(0,0,w,h)
 g.globalCompositeOperation='lighter'
 const warmth=(glow[0]+glow[1]+glow[2]+glow[3]+glow[4])/5
 light(x,y,r*2.5,'#4761bf',.19+.15*warmth)
 for(let [u,v,d] of stars){g.fillStyle='#bdcdff';g.globalAlpha=.33+.21*sin(35*u+time)+.26*warmth;g.fillRect(u*w,v*h,d,d)}
 g.globalAlpha=1
 const yaw=-.38+.16*sin(time*.56)+rx*.43,pitch=.16+.1*cos(time*.65)+ry*.29
 function project(X,Y,Z){
 const A=X*cos(yaw)+Z*sin(yaw),B=Z*cos(yaw)-X*sin(yaw),C=Y*cos(pitch)-B*sin(pitch),D=Y*sin(pitch)+B*cos(pitch)
 const m=r*4.5/(4.5-D)
 return [x+(A+C*.13)*m,y+(C-A*.13)*m]
 }
 const tri=[[-.05,-1.06],[-1,.76],[1,.76]]
 const [A,B,C,D,E,F]=[.42,-.42].flatMap(z=>tri.map(([u,v])=>project(u,v,z)))
 const entry=[x-r*.5,y+r*.08],exit=[x+r*.44,y-r*.07]
 g.save();g.translate(x,y);g.rotate(-.26)
 for(let i=0;i<3;i++){g.beginPath();g.ellipse(0,0,r*(1.29+i*.17),r*(1.29+i*.17),0,0,PI*2);g.strokeStyle='#a3bfff1c';g.lineWidth=.7;g.stroke()}
 for(let i=0;i<100;i++){let a=i*PI/50,t=r*1.46;line([[t*cos(a),t*sin(a)],[(t+((i%5)?3:7))*cos(a),(t+((i%5)?3:7))*sin(a)]],'#bcd3ff50',.75)}
 g.restore()
 for(let j=0;j<35;j++){
 const u=j/35-.5
 const ps=[]
 for(let i=0;i<=60;i++){const k=i/60;ps.push([entry[0]*k,entry[1]+(1-k)*r*(.21+u*.38+sin(k*7+time+j*.13)*.17)])}
 line(ps,'#b5deff2b',.85)
 }
 line([[0,y+.3*r],entry,exit],'#e3faffc5',1.3)
 targets.forEach(([ex,ey],i)=>{
 const col=colors[i],z=i-2,focus=active===i
 g.globalAlpha=active<0 ? .85+.15*glow[i] : focus?1:.19
 function ray(k,off){
 const b=sin(PI*k)
 return [exit[0]+k*(ex-exit[0]),exit[1]+(ey-exit[1])*(k*k*(3-2*k)*.55+.45*k)+b*r*(off*(1+.42*glow[i])+.048*sin(time*1.2+i+k*6))]
 }
 const center=Array.from({length:71},(_,j)=>ray(j/70,0))
 line(center,col+'11',focus?30:17+12*glow[i])
 for(let j=0;j<19;j++){
 const ps=[]
 for(let k=0;k<=70;k++)ps.push(ray(k/70,(j-9)*.005+.035*sin(time+k*.08+j*.32)))
 line(ps,col+'38',focus?1.2:.65)
 }
 line(center,col+'b0',focus?2:.9+.85*glow[i])
 for(let j=0;j<grains.length;j++){
 const [a,b,t,d]=grains[j],k=(a+time*(.035+d*.06))%1
 const [px,py]=ray(k,b*(.16+d*.38)+.04*sin(time+t))
 g.fillStyle=col+(d>.87?'cc':'55');g.fillRect(px,py,d*1.5+.2,d*1.5+.2)
 }
 const point=ray((time*.24+i*.23)%1,0)
 light(...point,focus?23:10+12*glow[i],col,.8)
 light(ex,ey,focus?40:18+14*glow[i],col,.66)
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
 for(let i=0;i<6;i++)line([entry,[exit[0],exit[1]+(i-3)*r*.044]],colors[i%5]+'a0',1.6)
 g.restore()
 light(...A,r*.23,'#a2d4ff',.72);light(...B,r*.13,'#80caff',.75)
 light(...entry,r*.32,'#68b6ff');light(...exit,r*(.46+.21*warmth),colors[active]||'#ffc5df')
 line([entry,exit],'#ffffffce',1.4)
}
function frame(now){
 if(visible&&w&&!document.hidden&&now-last>=32&&(playing||dirty)){
 if(playing)time+=min(now-last,55)*.001
 const ease=1-Math.exp(-min(now-last,80)/240)
 for(let i=0;i<glow.length;i++){
   const level=playing && !reduce.matches && bands ? bands[i]/255 : 0
   glow[i]+=ease*(level-glow[i])
   if(glow[i]<.001)glow[i]=0
 }
 rx+=(tx-rx)*.13;ry+=(ty-ry)*.13
 render();last=now;dirty=Math.abs(tx-rx)+Math.abs(ty-ry)>.001
 }
 requestAnimationFrame(frame)
}
const preview=document.createElement('div')
preview.id='peek';preview.hidden=true;q('.railguide').prepend(preview)
const snippets=[
 ['Posts/Post9-certifying-entanglement/images/two-layer-certification.png','Can we trust an entangled pair?','Network verification'],
 ['','How do molecular models preserve symmetry?','Hamiltonians'],
 ['the-last-call-gameplay.png','One call. Two doors. A quantum horror game.','The Last Call'],
 ['Posts/Post12-duquantum-duke-2026/images/team-popeyes-gemini-award.jpeg','Lab visits, hackathons and conversations','15 stories'],
 ['stanford-visit.jpg','From computer engineering to quantum networks','My story']]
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
 const b=c.getBoundingClientRect(),u=e.clientX-b.left,v=e.clientY-b.top
 if(!reduce.matches&&playing){tx=u/w*2-1;ty=v/h*2-1;dirty=true}
 if(e.target===q('.glass'))highlight(-1);if(e.target!==c)return
 const k=(u-x-r*.44)/(targets[0][0]-x-r*.44)
 let near=-1,dist=24
 if(k>.13&&k<1.05)targets.forEach(([,ey],i)=>{
 const d=Math.abs(y-r*.07+(ey-y+r*.07)*(k*k*(3-2*k)*.55+.45*k)+sin(k*PI)*r*.048*sin(time*1.2+i+k*6)-v)
 if(d<dist){dist=d;near=i}
 })
 c.style.cursor=near>=0?'pointer':'default';highlight(near)
}
box.onpointerleave=()=>{tx=ty=0;highlight(-1)}
c.onclick=()=>{if(active>=0)paths[active].click()}
const toggle=q('#stop')
function label(){toggle.textContent=playing?'Ⅱ　Pause motion':'▶　Play motion'}
toggle.onclick=()=>{playing=!playing;resetLight();label()}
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
