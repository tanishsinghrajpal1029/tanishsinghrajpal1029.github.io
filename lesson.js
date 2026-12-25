(()=>{
const $=s=>document.querySelector(s),lesson=$('#lesson'),small=matchMedia('(max-width:550px)')
const range=()=>Array.from({length:12},(_,i)=>i)
function randomSet(n){
 const ids=range()
 for(let k=11;k>0;k--){let j=Math.floor(Math.random()*(k+1));[ids[j],ids[k]]=[ids[k],ids[j]]}
 return ids.slice(0,n)
}
let count=3,step=0,carton=null,protocol='',answer=-1
const pct=n=>100*(1-(12-n)*(11-n)*(10-n)/1320)
function eggTray(){
 const cols=small.matches?3:6,W=cols*108+24,H=12/cols*98+22
 let art=`<svg viewBox="-12 -12 ${W+24} ${H+30}" role="img" aria-label="Carton of twelve eggs. ${carton?carton.hits+' spoiled eggs found in '+count+' tested.':'All eggs are intact.'}">
 <defs>
 <linearGradient id="base" x2=".2" y2="1"><stop stop-color="#c7d2bb"/><stop offset="1" stop-color="#8da396"/></linearGradient>
 <radialGradient id="well" cx=".54" cy=".6" r=".55"><stop stop-color="#192e25"/><stop offset=".74" stop-color="#556958"/><stop offset="1" stop-color="#b2bfa3"/></radialGradient>
 <radialGradient id="egg" cx=".29" cy=".22" r=".81"><stop stop-color="#fffaf1"/><stop offset=".45" stop-color="#ffe3be"/><stop offset=".8" stop-color="#e1af83"/><stop offset="1" stop-color="#ae7759"/></radialGradient>
 <radialGradient id="yolk" cx=".32" cy=".26" r=".74"><stop stop-color="#ffda53"/><stop offset=".7" stop-color="#ffa800"/><stop offset="1" stop-color="#dc6408"/></radialGradient>
 <clipPath id="edge"><rect x="6" y="6" width="${W-12}" height="${H-12}" rx="24"/></clipPath><filter id="grain"><feTurbulence baseFrequency=".73" numOctaves="3" stitchTiles="stitch"/></filter>
 <filter id="shadow" x="-35%" y="-35%" width="180%" height="190%"><feDropShadow dx="3" dy="6" stdDeviation="4" flood-color="#212017" flood-opacity=".38"/></filter>
 <pattern id="speck" width="27" height="31" patternUnits="userSpaceOnUse">${Array.from({length:16},(_,i)=>`<circle cx="${(i*73)%27}" cy="${(i*i*79)%31}" r="${.22+(i%4)*.11}" fill="#703718" opacity=".36"/>`).join('')}</pattern>
 </defs>
 <rect x="1" y="4" width="${W}" height="${H}" rx="27" fill="#617460" filter="url(#shadow)"/>
 <rect width="${W}" height="${H}" rx="27" fill="url(#base)" stroke="#75856d"/>
 <rect x="5" y="5" width="${W-10}" height="${H-10}" rx="23" fill="none" stroke="#e0e7d3" stroke-width="2"/>`
 for(let i=0;i<12;i++){
 const x=66+i%cols*108,y=60+Math.floor(i/cols)*98
 art+=`<g transform="translate(${x} ${y})"><rect x="-49" y="-46" width="98" height="92" rx="37" fill="url(#well)"/></g>`
 }
 art+=`<rect x="6" y="6" width="${W-12}" height="${H-12}" rx="24" clip-path="url(#edge)" filter="url(#grain)" opacity=".28" style="mix-blend-mode:multiply"/>`
 const outline='M0 -40 C19 -40 33 -9 33 7 C33 49 -33 49 -33 7 C-33 -9 -19 -40 0 -40'
 for(let i=0;i<12;i++){
 const x=66+i%cols*108,y=60+Math.floor(i/cols)*98
 const opened=carton?.sample.includes(i),bad=carton?.bad.includes(i)
 art+=`<g transform="translate(${x} ${y}) rotate(${i*47%24-12})">`
 if(opened){
 art+=`<g class="test-mark"><path d="M-34 -8 Q-25 -40 10 -29 Q44 -29 37 6 Q31 36 4 32 Q-42 35 -34 -8" fill="#fff8e2" opacity=".91"/><circle r="22" fill="${bad?'#824033':'url(#yolk)'}"/><path d="${bad?'M-7 -7L7 7M7 -7L-7 7':'M-8 0L-2 6L9 -6'}" stroke="${bad?'white':'#592e0d'}" stroke-width="3.5" stroke-linecap="round" fill="none"/></g>`
 }else art+=`<path d="${outline}" fill="url(#egg)" filter="url(#shadow)"/><path d="${outline}" fill="url(#speck)"/>`
 art+='</g>'
 }
 return art+'</svg>'
}
function sample(){
 const bad=randomSet(3),sample=randomSet(count)
 carton={bad,sample,hits:sample.filter(i=>bad.includes(i)).length}
 render()
}
function eggs(){
 const n=count,k=12-n,odds=pct(n),hits=carton?.hits
 return `<h1>How many eggs would you <em>crack?</em></h1>
 <p>Three of these twelve eggs are spoiled. You can only tell by cracking them. Can you get a <strong>90% chance</strong> of finding at least one while keeping as many eggs intact as possible?</p>
 <div class="tray">${eggTray()}</div>
 ${carton?`<div class="score" role="status"><span><strong>${odds.toFixed(1)}%</strong> chance</span><span><strong>${hits}</strong> spoiled found</span><span><strong>${k}</strong> intact</span></div>
 <p>${hits?'You caught '+hits+' this time.':'You missed all three this time.'} ${n===6?'Six is the smallest sample that clears 90%.':n<6?'This sample size falls short of 90%. Try cracking more.':'You cleared 90%, but you can save more eggs. Try fewer.'}</p>
 <div class="next"><button class="secondary" id="edit">Change sample</button><button class="secondary" id="retry">Run again</button><button id="network">Try it with particles →</button></div>
 <details class="explanation"><summary>Where does ${odds.toFixed(1)}% come from?</summary>
 <p>Imagine hiding the three bad eggs in any three slots. There are 220 possible arrangements. To miss all three, they must all be among the ${k} untouched eggs. That leaves ${Math.round((100-odds)*2.2)} arrangements where you miss. Your chance of catching at least one is 1 − ${Math.round((100-odds)*2.2)}/220.</p>
 <p>Five tests catch at least one 84.1% of the time. Six reach 90.9%. Those odds describe many random cartons. A single run can still surprise you.</p></details>`:
 `<div class="actionbar"><div class="meter"><button id="less" aria-label="Test one fewer egg" ${n===1?'disabled':''}>−</button><output aria-live="polite">${n} ${n===1?'egg':'eggs'}</output><button id="more" aria-label="Test one more egg" ${n===11?'disabled':''}>+</button></div>
 <span class="keep">Keep ${k} intact</span><button class="primary-action" id="crack">Crack ${n} at random →</button></div>
 <p class="note">This is how I introduce quantum networks. Try a guess, then see why.</p>`}
 `
}
let checked=[],faulty=[]
function pairs(){
 return `<div class="network"><div class="pairs">${range().map(i=>{
 const test=checked.includes(i),bad=faulty.includes(i)
 return `<div class="pair"><svg viewBox="0 0 100 54" aria-hidden="true">
 <defs><radialGradient id="orb${i}"><stop stop-color="white"/><stop offset=".23" stop-color="${bad?'#ff8558':'#8deedf'}"/><stop offset="1" stop-color="${bad?'#ff724200':'#56bed400'}"/></radialGradient></defs>
 <g opacity="${test?.4:1}"><path d="M24 27Q50 1 76 27Q50 53 24 27" fill="none" stroke="${bad?'#ff996d':'#93cbd7'}" stroke-dasharray="${bad?'3 5':'none'}"/>
 <circle cx="24" cy="27" r="24" fill="url(#orb${i})"/><circle cx="76" cy="27" r="24" fill="url(#orb${i})"/></g>
 ${test?`<text class="test-mark" x="50" y="34" text-anchor="middle" font-size="22" fill="white">${bad?'×':'✓'}</text>`:''}</svg>
 <span>${!protocol?String(i+1).padStart(2,'0'):test?(bad?'Fail':'Pass'):bad?'Fault':'Kept'}</span></div>`
 }).join('')}</div><div class="caption">${protocol?'Simulator reveal · You would only see the six test results.':'12 deliveries　/　6 tests　/　6 kept'}</div></div>`
}
function run(hidden){
 checked=hidden?randomSet(6):[0,1,2,3,4,5]
 faulty=[7,9,11]
 protocol=hidden?'private':'public';render()
}
function network(){
 const found=checked.filter(i=>faulty.includes(i)).length
 return `<h1 class="result-title">What if the source <em>knows the test?</em></h1>
 <p>A source sends 12 particle pairs. It expects you to test the first six, so it hides three faults in the second half. Choose six pairs to use up in testing.</p>
 ${pairs()}
 <div class="choices"><button id="public">Test the first six</button><button id="private">Pick six in secret</button></div>
 ${protocol?`<p class="response" role="status">${protocol==='public'?'All six passed. Yet three of the six you kept were faulty. The source knew exactly where to hide them.':`You caught ${found} of 3 faults. ${found===0?'Even a good strategy can miss. Try another random sample.':'The source could no longer count on the last six going unchecked.'} A secret random sample catches at least one fault in 90.9% of runs here.`}</p>
 <div class="next"><button id="evidence">What can I actually claim? →</button></div>`:''}
 <p class="note">A simplified model with perfect fault detection. Actual quantum measurements give statistical evidence.</p>`
}
function evidence(){
 return `<h1 class="result-title">Six pass. <em>What do you know?</em></h1>
 <p>Now leave the carton behind. You don’t know how many faults exist. In a new batch, six randomly chosen pairs pass your tests. What would you tell the person receiving the rest?</p>
 <div class="choices"><button id="every">“Every pair is good.”</button><button id="average">“We have evidence about the average.”</button><button id="none">“We learned nothing.”</button></div>
 ${answer<0?'':`<p class="response" role="status">${['A faulty pair could still be sitting in the untested group. The tests can’t give each remaining pair a clean bill of health.','Exactly. A private random sample gives us evidence about the group, even though we never measured the pairs being delivered.','A random test is more likely to expose a batch with many faults. That tells us something about the group, even when we can’t identify each faulty pair.'][answer]}</p>
 <p class="note">In my work with Prof. Michael Mattarock, trusted measurements and fresh, hidden choices let us calculate a lower bound on average fidelity, a measure of how close the kept pairs are to the intended state. A per-pair promise requires additional assumptions about the source. The egg calculation alone gives no quantum fidelity bound.</p>
 <div class="next"><a href="#entanglement-research">Explore the IonQ study ↗</a><a class="secondary" href="/Posts/Post9-certifying-entanglement/index.html">Read the research note ↗</a><button id="restart" class="secondary">Start over</button></div>`}`
}
function go(i){step=i;render();scrollTo({top:0,behavior:'instant'})}
function render(){
 document.querySelectorAll('[data-step]').forEach((b,i)=>b.toggleAttribute('aria-current',i===step))
 lesson.innerHTML=[eggs,network,evidence][step]()
 if(step===1&&protocol)$('#'+protocol).setAttribute('aria-pressed','true')
 if(step===2&&answer>=0)lesson.querySelectorAll('.choices button')[answer].setAttribute('aria-pressed','true')
 const actions={more:()=>{count++;render()},less:()=>{count--;render()},crack:sample,retry:sample,edit:()=>{carton=null;render()},network:()=>go(1),public:()=>run(false),private:()=>run(true),evidence:()=>go(2),restart:()=>{carton=null;count=3;protocol='';checked=[];faulty=[];answer=-1;go(0)}}
 for(const [i,id] of ['every','average','none'].entries())actions[id]=()=>{answer=i;render()}
 for(const [id,fn] of Object.entries(actions)){
 const b=$('#'+id)
 if(b)b.onclick=()=>{fn();const target=$('#'+id)||$('#edit')||$('#crack');if(target&&!target.disabled)target.focus({preventScroll:true})}
 }
}
document.querySelectorAll('[data-step]').forEach((b,i)=>b.onclick=()=>go(i))
small.onchange=()=>{if(step===0)render()}
render()
})()
