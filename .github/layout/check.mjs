import {rangeServer, observe, repeat} from './loop.mjs'
import {chromium} from 'playwright'
import {readdirSync, readFileSync, appendFileSync} from 'node:fs'

const files = readdirSync('.', {recursive:true}).filter(p=>!p.startsWith('.'))
// Posts contain raw content.html fragments. Test them in the published story layout.
const pages = files.filter(p=>p.endsWith('.html') && p!=='index.html' &&
  !/^Posts\/[^/]+\/content\.html$/.test(p)).sort()
for(const fragment of files.filter(p=>/^Posts\/[^/]+\/content\.html$/.test(p))){
  if(!pages.includes(fragment.replace(/content\.html$/, 'index.html')))
    throw Error('Missing story page for '+fragment)
}
const widths = new Set([240,260,280,300,320,340,360,369,375,393,412,430,480,568,640,768,800,812,1024,1152,1280,1366,1440,1536,1920,2560,3440,3840,5120])
for(const path of files.filter(p=>p.endsWith('.css')||p.endsWith('.html'))){
  for(const [,n] of readFileSync(path,'utf8').matchAll(/(?:min|max)-width:\s*(\d+)px(?=[^{}]*\)\s*[^{}]*\{)/g)){
    if(n>=240 && n<=5120) for(const delta of [-1,0,1]) widths.add(+n+delta)
  }
}
const engine=process.argv[2] || 'chromium'
const input={pages,widths:[...widths].sort((a,b)=>a-b)}
const origin='http://127.0.0.1:8845'
const url=origin+'/.github/layout/frame.html'

// This function runs inside each browser. Keep it independent of Node.
async function scan({pages,widths}){
    const frame=document.querySelector('iframe')
    let doc, route, width, count=0
    const issues=new Map()
    const q=s=>doc.querySelector(s)
    const required=s=>{
      const el=q(s)
      if(!el) throw Error(route+' missing '+s)
      return el
    }
    function issue(message){
      const key=route+' — '+message
      if(!issues.has(key)) issues.set(key,new Set())
      issues.get(key).add(width)
    }
    function size(x,h){
      width=x
      frame.width=x
      frame.height=h || (x<=430?760:x<=900?880:960)
      // Flush the parent layout before measuring the child viewport.
      if(frame.offsetWidth!==x || frame.contentWindow.innerWidth!==x) throw Error('Viewport did not resize to '+x)
    }
    async function load(path){
      route=path
      size(369)
      await new Promise(resolve=>{frame.onload=resolve;frame.src='/'+path+'?test=1'})
      doc=frame.contentDocument
      const style=doc.createElement('style')
      style.textContent='*{transition:none!important;animation:none!important;scroll-behavior:auto!important}'
      doc.head.append(style)
      await doc.fonts.ready
      if(!doc.body.innerText.trim()) throw Error('Empty page '+path)
    }
    async function navigate(id){
      route='#'+id
      const win=frame.contentWindow
      if(win.location.hash!==route) await new Promise(resolve=>{
        win.addEventListener('hashchange',resolve,{once:true})
        win.location.hash=id
      })
      const target=doc.getElementById(id)
      if(!target?.getClientRects().length) throw Error('Route did not open '+route)
      return target.closest('.view')
    }

    // Compare each arrowhead's middle vertex with its own shaft endpoint in SVG units.
    function aligned(line,head){
      const path=doc.createElementNS('http://www.w3.org/2000/svg','path')
      function point(d,fraction){
        path.setAttribute('d',d)
        return path.getPointAtLength(path.getTotalLength()*fraction)
      }
      const a=point(line,1), b=point(head,0.5)
      return Math.hypot(a.x-b.x,a.y-b.y)<0.1
    }
    function arrows(root){
      const heads=root.querySelectorAll('.di-arrow')
      if(route==='#research' && heads.length!==2) throw Error('Missing delivery arrows')
      for(const head of heads){
        const parts=el=>el.getAttribute('d').trim().split(/(?=M)/)
        const lines=parts(head.previousElementSibling),tips=parts(head)
        if(lines.length!==tips.length || lines.some((line,i)=>!aligned(line,tips[i])))
          throw Error(route+' shifted arrow in '+head.getAttribute('d'))
      }
    }
    function check(root){
      count++
      if(doc.documentElement.scrollWidth>width+1) issue('horizontal overflow')
      let right=0
      for(const n of doc.querySelectorAll('.top>.monogram,.top>[data-simran],.top>nav>*')){
        const b=n.getBoundingClientRect()
        if(!b.width)continue
        if(b.left<right-1||b.right>width||b.height>55)issue('navigation '+n.textContent.trim().slice(0,15))
        right=b.right
      }
      for(const n of root.querySelectorAll('h1,h2,h3,h4,p,a,button,summary,label,li,svg,img,input,textarea,canvas,select,figcaption,article,section,figure,div,span,strong')){
        const b=n.getBoundingClientRect()
        if(!b.width||!b.height)continue
        // Decorative graphics, accessible hidden labels, and deliberately scrolling rails.
        if(n.closest('svg *,.honeypot,.optics,.section-label,.photo-index,#posts>.intro .eyebrow,.certificate-strip,.site-guide__prompts'))continue
        const edge=b.left< -2||b.right>width+2
        const clip=n.clientWidth&&n.scrollWidth>n.clientWidth+3&&!n.children.length
        if(edge||clip)issue((edge?'offscreen ':'overflow ')+n.localName+' '+(n.getAttribute('class')||'')+' '+n.textContent.trim().slice(0,24))
      }
    }
    await load('index.html')
    if(aligned('M220 110V148','M209 145L213 152L217 145')) throw Error('Arrow regression undetected')
    const ids=[...doc.querySelectorAll('.view,.research-card')].map(n=>n.id)
    for(const id of new Set(['intro','research','chemistry-research','security-research',...ids])){
      const root=await navigate(id)
      for(const n of root.querySelectorAll('details')) n.open=true
      for(const x of widths){size(x);check(root)}
      const expand=root.querySelector('.research-card:not([hidden]) .explore-diagram')
      if(id==='research'&&!expand)throw Error('No delivery diagram')
      if(expand){
        arrows(expand.parentElement)
        expand.click()
        const dialog=required('dialog[open]')
        arrows(dialog)
        for(const x of widths){
          size(x,x>=550&&x<850?320:700)
          check(dialog)
          const b=dialog.querySelector('button').getBoundingClientRect()
          if(b.top<0||b.bottom>frame.height) issue('dialog close button')
        }
        dialog.close()
      }
    }
    // Exercise the opted-in header at every breakpoint without loading audio.
    const mobileControl=required('.simran-mobile')
    mobileControl.hidden=false
    mobileControl.dataset.simran='playing'
    route='mobile player'
    for(const x of widths) if(x<=1120){size(x); check(required('.top'))}
    mobileControl.hidden=true
    mobileControl.dataset.simran='paused'
    await navigate('recognition')
    size(369)
    required('.certificate-preview a').click()
    const gallery=required('dialog[open]')
    route='certificates'
    for(const x of widths){
      size(x,x>500&&x<930?320:680)
      check(gallery)
      if(required('.certificate-browser button:last-child').getBoundingClientRect().right>required('.lightbox>button').getBoundingClientRect().left)issue('overlapping controls')
    }
    gallery.close()
    for(const selector of ['#menu','.ask']){
      route=selector
      size(369)
      required(selector).click()
      await new Promise(resolve=>setTimeout(resolve,450))
      const el=required(selector==='#menu'?'#contents':'.site-guide')
      for(const x of widths){
        size(x,x>=550&&x<950?320:640)
        check(el)
        if(selector==='.ask'){
          const panel=required('.site-guide__panel')
          if(!panel.offsetHeight||required('.site-guide__messages').offsetHeight<60||panel.scrollHeight>panel.clientHeight+2)issue('chat hidden or cropped')
        }
        const b=el.getBoundingClientRect()
        if(!b.height||b.bottom>+frame.height+2||b.top< -2)issue('panel outside viewport')
      }
      required(selector).click()
    }
    for(const path of pages){
      await load(path)
      for(const x of widths){size(x);check(doc.body)}
    }
    return {count,errors:[...issues].map(([key,x])=>key+' at '+[...x].join(', ')+'px')}
}

async function run(){
  if(engine==='chromium'){
    const browser=await chromium.launch()
    try {
      const page=await browser.newPage({reducedMotion:'reduce'})
      await page.route('**/*',route=>route.request().url().startsWith(origin+'/') ? route.continue() : route.abort())
      await page.goto(url)
      const result=await page.evaluate(scan,input)
      await page.emulateMedia({reducedMotion:'no-preference'})
      // Inspect the actual halo paint in the test browser only.
      await page.addInitScript(()=>{
        // Observe actual audio gain without exposing a debug API on the site.
        const createGain=AudioContext.prototype.createGain
        AudioContext.prototype.createGain=function(){
          const node=createGain.call(this)
          window.simranGain ??= node.gain
          return node
        }
        const context=CanvasRenderingContext2D.prototype
        const clear=context.clearRect, fill=context.fillRect
        const radial=context.createRadialGradient
        context.createRadialGradient=function(...args){
          if(this.canvas.classList.contains('spectrum-flight')){
            const {clientWidth:w,clientHeight:h}=this.canvas
            this.canvas.paintRatio=args[5]/Math.min(w*.36,h*.34,260)
          }
          return radial.apply(this,args)
        }
        let prism,scene
        context.clearRect=function(...args){
          if(this.canvas.matches('.optics canvas')) prism=this
          if(this.canvas.matches('.scene-art canvas')) scene=this
          return clear.apply(this,args)
        }
        context.fillRect=function(...args){
          if(scene===this){
            window.sceneHalo=this.globalAlpha
            scene=null
          }
          if(prism===this){
            window.halo=this.globalAlpha
            prism=null
          }
          return fill.apply(this,args)
        }
      })
      await page.goto(origin+'/?test=1')
      const checkHalo=active=>page.waitForFunction(active=>active
        ? window.halo>.192 && window.halo<=.3401
        : Math.abs(window.halo-.19)<.0001,active,{timeout:8000})
      await checkHalo(false)
      async function checkWave(scope, selector, moving) {
        const wave=scope.locator(selector+' .simran-wave')
        await wave.waitFor({state:'visible',timeout:5000})
        // Compare two distinct sets of bar heights to the actual recording
        // at the current playback time. An unrelated looping animation fails.
        const data=readFileSync('assets/simran-levels.bin')
        const floor=[110,173,208,171,182], peak=[231,221,237,218,226]
        function expected(t,i){
          const raw=data[5*t+i]
          const fraction=Math.min(1,Math.max(0,(raw-floor[i])/(peak[i]-floor[i])))
          return (.16+1.04*Math.round(.1*raw+.9*255*fraction)/255).toFixed(3)
        }
        const seen=new Set()
        const deadline=Date.now()+5000
        while(Date.now()<deadline){
          const bars=await wave.locator('i').evaluateAll(nodes=>nodes.map(n=>({
            scale:n.style.getPropertyValue('--simran-scale'),
            transform:getComputedStyle(n).transform,
            animation:getComputedStyle(n).animationName
          })))
          if(bars.length!==5||bars.some(b=>b.animation!=='none')) throw Error('Invalid Simran indicator')
          if(!moving){
            if(bars.every(b=>b.transform==='none')) return
          } else {
            const tick=await page.locator('audio').evaluate(el=>Math.floor(el.currentTime*10))
            for(let t=Math.max(0,tick-4);t<=tick;t++){
              if(bars.every((b,i)=>b.scale===expected(t,i)))
                seen.add(bars.map(b=>b.scale).join(','))
            }
            if(seen.size>=2) return
          }
          await new Promise(resolve=>setTimeout(resolve,100))
        }
        throw Error('Recording levels and Simran indicator disagree at '+selector)
      }
      if(await page.evaluate(()=>performance.getEntriesByType('resource').some(r=>r.name.endsWith('.mp3')||r.name.endsWith('simran-levels.bin'))))
        throw Error('Audio loaded before opt-in')
      await page.evaluate(()=>{
        window.fades={playing:0,paused:0}
        window.addEventListener('simranlevels',({detail:b})=>{
          const gain=window.simranGain?.value
          if(!b || !(gain>.1 && gain<.9)) return
          const light=(b[0]+2*b[1]+3*b[2]+2*b[3]+b[4])/(9*255)
          const opacity=Number(document.querySelector('.simran-wash').style.opacity)
          const state=document.querySelector('.top > [data-simran]').dataset.simran
          if(Math.max(...b)<=255*(gain+.02) && Math.abs(opacity-(.08*gain+.7*light))<.003)
            window.fades[state]++
        })
      })
      await page.locator('.top > [data-simran]').click()
      await page.locator('.top > [data-simran="playing"]').waitFor({timeout:10000})
      const checkGain=predicate=>page.waitForFunction(predicate,null,{timeout:3500})
      await checkGain(()=>window.simranGain?.value>0 && window.simranGain.value<.95)
      await checkWave(page,'.top > [data-simran]',true)
      await checkGain(()=>window.simranGain.value===1)
      // Reverse a partial fade. A stale timer must not pause the resumed track.
      const toggleAudio=page.locator('.top > [data-simran]')
      await toggleAudio.click()
      await checkGain(()=>window.simranGain.value>.1 && window.simranGain.value<.85)
      await toggleAudio.click()
      await checkGain(()=>window.simranGain.value===1 && !document.querySelector('audio').paused)
      if(!await page.evaluate(()=>window.fades.playing>=2 && window.fades.paused>=1))
        throw Error('Scene levels and header glow did not follow the audio fades')
      console.log('Simran audio, scene and glow fade together through a quick reversal')
      await checkHalo(true)
      // Check for visible contrast, not just a nonzero playback signal.
      await page.waitForFunction(()=>window.halo>.25,null,{timeout:8000})
      await page.locator('#stop').click()
      await checkHalo(false)
      await page.locator('#stop').click()
      await checkHalo(true)
      await page.emulateMedia({reducedMotion:'reduce'})
      await checkHalo(false)
      await checkWave(page,'.top > [data-simran]',false)
      await page.waitForFunction(()=>!document.querySelector('.ask-play').style.getPropertyValue('--simran-light'),null,{timeout:3000})
      await page.emulateMedia({reducedMotion:'no-preference'})
      // Check actual painted halos and the shared, bounded audio signal.
      async function iconLight(scope,selector){
        const icon=scope.locator(selector)
        await icon.waitFor({state:'visible',timeout:5000})
        const seen=new Set()
        const deadline=Date.now()+5000
        while(Date.now()<deadline){
          const sample=await icon.evaluate(el=>{
            const doc=el.ownerDocument
            const signal=node=>node.style.getPropertyValue('--simran-light')
            return {opacity:Number(getComputedStyle(el,'::before').opacity),
              value:signal(el), synced:signal(doc.querySelector('.guide-atom'))===signal(doc.querySelector('.ask-play'))}
          })
          if(!sample.synced || sample.opacity>.241) throw Error('Icon lights out of sync or too bright')
          if(sample.opacity>0 && sample.value) seen.add(sample.value)
          if(seen.size>=2) return
          await new Promise(resolve=>setTimeout(resolve,100))
        }
        throw Error('No changing Simran glow on '+selector)
      }
      await iconLight(page,'.top .ask-play')
      await page.locator('.top .ask').click()
      await iconLight(page,'.site-guide .guide-atom')
      const chatInput=page.locator('.site-guide__form input')
      await chatInput.fill('Surprise me')
      for(const state of ['listening','answered']){
        if(state==='answered') await chatInput.press('Enter')
        await page.waitForFunction(s=>['.guide-mark','.nav-atom'].every(selector=>
          document.querySelector(selector)?.dataset.state===s),state,{timeout:4000})
      }
      await page.locator('.guide-atom').click()
      await page.waitForFunction(()=>{
        const reaction=document.querySelector('.guide-atom').dataset.reaction
        return reaction && reaction===document.querySelector('.ask-symbol').dataset.reaction
      },null,{timeout:3000})
      await page.locator('.site-guide__close').click()
      console.log('Simran glow, listening, reply and tap reactions verified together')
      const reader = page.frameLocator('.simran-reader iframe')
      const audio = await page.locator('audio').elementHandle()
      await page.waitForFunction(el=>el.currentTime>0.1,audio)
      await audio.evaluate(el=>{
        for(const event of ['pause','emptied','seeking','loadstart']) {
          el.addEventListener(event,()=>el.dataset.interruption=event)
        }
      })
      const checkScene=active=>page.waitForFunction(active=>active
        ? window.sceneHalo>.111 && window.sceneHalo<=.2401
        : Math.abs(window.sceneHalo-.11)<.0001,active,{timeout:7000})
      const routes=await page.locator('.view:not(#intro),.research-card').evaluateAll(nodes=>nodes.map(n=>n.id))
      for(const id of routes){
        await page.evaluate(id=>{location.hash=id},id)
        await page.locator('#'+id).waitFor({state:'visible'})
        await page.locator('.reveal-scene[aria-expanded="false"]').click()
        await page.locator('.scene-art canvas').waitFor({state:'visible'})
        await page.evaluate(()=>{window.sceneHalo=null})
        await checkScene(true)
        if(id==='map') await page.waitForFunction(()=>[...document.querySelectorAll('.electron-halo')]
          .some(n=>parseFloat(n.style.getPropertyValue('--simran-halo'))>.1),null,{timeout:5000})
      }
      await page.locator('.motion-key').click()
      await checkScene(false)
      await page.locator('.motion-key').click()
      await checkScene(true)
      await page.emulateMedia({reducedMotion:'reduce'})
      await checkScene(false)
      await page.emulateMedia({reducedMotion:'no-preference'})
      await checkScene(true)
      await page.locator('.top > [data-simran]').click()
      await checkScene(false)
      await page.locator('.top > [data-simran]').click()
      await checkScene(true)
      console.log('Simran scene lighting verified on '+routes.length+' routes, motion and audio pause, and reduced motion')
      const before=await audio.evaluate(el=>{delete el.dataset.interruption;return el.currentTime})
      await page.locator('.top nav a[href="#posts"]').click()
      await page.locator('#posts h2 a[href*="Post14-"]').click()
      await reader.locator('.top > [data-simran="playing"]').waitFor({timeout:10000})
      await checkWave(reader,'.top > [data-simran]',true)
      await iconLight(reader,'.top .ask-play')
      await reader.locator('.reveal-scene[aria-expanded="false"]').click()
      await page.waitForFunction(()=>document.querySelector('.simran-reader iframe')?.contentWindow.sceneHalo>.111,null,{timeout:7000})
      console.log('Story lighting verified')
      await reader.locator('a[href*="../Post9-"]').click()
      await page.waitForURL('**/Posts/Post9-*/index.html')
      await reader.locator('.top > [data-simran="playing"]').waitFor({timeout:10000})
      await page.goBack()
      await page.waitForURL('**/Posts/Post14-*/index.html')
      await reader.locator('.top > [data-simran="playing"]').waitFor({timeout:10000})
      await page.goForward()
      await page.waitForURL('**/Posts/Post9-*/index.html')
      await reader.locator('.top > [data-simran="playing"]').waitFor({timeout:10000})
      await reader.locator('.back').click()
      await page.locator('#posts').waitFor()
      if(!await audio.evaluate((el,t)=>el.isConnected&&!el.paused&&!el.dataset.interruption&&el.currentTime>t,before))
        throw Error('Simran restarted or paused during navigation')
      console.log('Audio clock advanced through Writing, two stories, Back, Forward and return')
      async function checkMorph(scope,selector) {
        const audio=page.locator('audio')
        const control=scope.locator(selector)
        const menu=scope.locator('#menu')
        const expanded=await menu.getAttribute('aria-expanded')
        await checkWave(scope,selector,true)
        const geometry=()=>control.evaluate(el=>{
          const label=el.querySelector('span').getBoundingClientRect()
          return [el.offsetWidth,el.offsetHeight,label.left,label.width].join(',')
        })
        const playingSize=await geometry()
        const icon=control.locator('.simran-wave')
        const initial=await icon.evaluate(el=>{
          el.dataset.morphs='0'
          el.addEventListener('transitionend',function record(event){
            if(event.target===el && event.propertyName==='clip-path'){
              el.dataset.morphs=String(Number(el.dataset.morphs)+1)
              if(el.dataset.morphs==='2') el.removeEventListener('transitionend',record)
            }
          })
          return getComputedStyle(el).clipPath
        })
        await checkGain(()=>window.simranGain.value===1)
        const time=await audio.evaluate(el=>el.currentTime)
        await icon.click({timeout:5000})
        await scope.locator(selector+'[data-simran="paused"]').waitFor({timeout:4000})
        await checkGain(()=>window.simranGain.value>0 && window.simranGain.value<1 && !document.querySelector('audio').paused)
        await control.locator('[data-morphs="1"]').waitFor({timeout:3000})
        if(!await icon.evaluate((el,initial)=>getComputedStyle(el).clipPath!==initial &&
          [...el.children].every(bar=>bar.offsetWidth===4 && bar.offsetHeight===18),initial))
          throw Error('Simran bars did not join into the play icon')
        if(await geometry()!==playingSize) throw Error('Simran button shifted on pause')
        await checkGain(()=>window.simranGain.value===0 && document.querySelector('audio').paused)
        const pausedAt=await audio.evaluate(el=>el.paused ? el.currentTime : -1)
        if(pausedAt<time || await menu.getAttribute('aria-expanded')!==expanded ||
           await control.getAttribute('aria-label')!=='Play Waheguru Simran')
          throw Error('Wave tap failed to pause in place')
        await control.click({timeout:5000})
        await scope.locator(selector+'[data-simran="playing"]').waitFor({timeout:4000})
        await checkGain(()=>window.simranGain.value>0 && window.simranGain.value<1)
        await control.locator('[data-morphs="2"]').waitFor({timeout:3000})
        if(!await icon.evaluate((el,initial)=>getComputedStyle(el).clipPath===initial &&
          [...el.children].every(bar=>bar.offsetWidth===2),initial))
          throw Error('Play icon did not return to the live wave')
        await page.waitForFunction(t=>document.querySelector('audio').currentTime>t,pausedAt,{timeout:3000})
        if(await geometry()!==playingSize) throw Error('Simran button shifted on resume')
        if(await menu.getAttribute('aria-expanded')!==expanded ||
           await control.getAttribute('aria-label')!=='Pause Waheguru Simran')
          throw Error('Wave resume disturbed Menu')
      }
      const desktop='.top > [data-simran]'
      // Start the control tests independently of history scroll restoration.
      await page.goto(origin+'/?test=1')
      await toggleAudio.click()
      await checkMorph(page,desktop)
      await page.locator('.top nav a[href="#posts"]').click()
      await page.locator('#posts a.read[href*="Post14-"]').click({timeout:8000})
      await checkMorph(reader,desktop)
      const menuPlayer='#contents [data-simran]'
      await reader.locator('#menu').click()
      await checkMorph(reader,menuPlayer)
      await reader.locator('#menu').click()
      await page.setViewportSize({width:369,height:740})
      await checkMorph(reader,'.simran-mobile')
      await reader.locator('#menu').click()
      await checkMorph(reader,menuPlayer)
      await reader.locator('#menu').click()
      await reader.locator('.back').click()
      await page.locator('#posts').waitFor()
      await checkMorph(page,'.simran-mobile')
      console.log('Desktop and mobile Simran morphs verified on main and story headers without shifting controls')
      await page.waitForFunction(()=>Number(document.querySelector('.simran-wash').style.opacity)>.25)
      await page.locator('#menu').click()
      await checkMorph(page,menuPlayer)
      await iconLight(page,'.top .ask-play')
      await page.locator('#contents [data-simran="playing"]').click()
      await page.locator('#contents [data-simran="paused"]').waitFor({timeout:5000})
      await page.waitForFunction(()=>Number(getComputedStyle(document.querySelector('.ask-play'),'::before').opacity)===0,null,{timeout:3000})
      const menuIcon=page.locator('#contents .simran-wave')
      // The Ask glow fades in 220ms. Both play icons need their full 260ms.
      await page.waitForFunction(()=>['#contents [data-simran]', '.simran-mobile'].every(selector=>{
        const button=document.querySelector(selector)
        const wave=button.querySelector('.simran-wave')
        return button.dataset.simran==='paused' && getComputedStyle(wave).clipPath.includes('88% 50%') &&
          [...wave.children].every(bar=>bar.offsetWidth===4 && bar.offsetHeight===18)
      }),null,{timeout:2000})
      await page.emulateMedia({reducedMotion:'reduce'})
      const pausedIcon=page.locator('.simran-mobile[data-simran="paused"] .simran-wave')
      if(!await menuIcon.evaluate(el=>getComputedStyle(el).transitionDuration==='0s'))
        throw Error('Menu ignored reduced motion')
      if(!await pausedIcon.evaluate(el=>getComputedStyle(el).transitionDuration==='0s' &&
          getComputedStyle(el).clipPath.includes('88% 50%') && el.firstElementChild.offsetWidth===4))
        throw Error('Reduced motion must show the play icon immediately')
      await page.emulateMedia({reducedMotion:'no-preference'})
      await page.locator('.monogram').click()
      await checkHalo(false)
      console.log('Prism light verified during playback, motion pause, reduced motion and audio pause')
      console.log('Recording-synced levels verified on desktop, in a story, on mobile and with reduced motion')
      console.log('Simran stays unloaded until Play and pauses from Menu')

      // Isolated browser only. Exercise a partial and a complete collection.
      await page.setViewportSize({width:1280,height:800})
      const player=page.locator('.top > [data-simran]')
      const sparkle=page.locator('.top .ask-play')
      const cards=page.locator('.guide-shelf .guide-tile')
      const glows=page.locator('.guide-shelf .simran-aura')
      await page.evaluate(()=>localStorage.setItem('spectrum.scenes.v1','1'))
      await sparkle.press('ArrowDown')
      await cards.first().waitFor({state:'visible'})
      if(await cards.count()!==5 || await glows.count()) throw Error('Unexpected cards or lighting before playback')
      await player.click()
      await glows.first().waitFor({state:'attached',timeout:5000})
      if(await glows.count()!==1 || await page.locator('div.guide-tile .simran-aura').count())
        throw Error('Locked cards must stay unlit')
      await page.locator('.guide-back').click()
      await page.evaluate(()=>localStorage.setItem('spectrum.scenes.v1','63'))
      await sparkle.press('ArrowDown')
      await page.waitForFunction(()=>{
        const lights=[...document.querySelectorAll('.guide-shelf .simran-aura')]
        return lights.length===6 && lights.every(el=>Number(getComputedStyle(el).opacity)>0) &&
          new Set(lights.map(el=>getComputedStyle(el).getPropertyValue('--peak'))).size===6
      },null,{timeout:6000})
      const snapshot=await glows.evaluateAll(nodes=>nodes.map(el=>el.style.getPropertyValue('--card-light')))
      await page.waitForFunction(old=>[...document.querySelectorAll('.guide-shelf .simran-aura')].every((el,i)=>
        el.style.getPropertyValue('--card-light')!==old[i] && Number(getComputedStyle(el).opacity)<=.261),snapshot,{timeout:5000})
      await cards.first().hover()
      await page.locator('.ask-symbol[data-rarity="Common"]').waitFor({state:'attached',timeout:3000})
      const dark=()=>page.waitForFunction(()=>[...document.querySelectorAll('.guide-shelf .simran-aura')]
        .every(el=>Number(getComputedStyle(el).opacity)===0),null,{timeout:3000})
      await page.emulateMedia({reducedMotion:'reduce'})
      await dark()
      await page.emulateMedia({reducedMotion:'no-preference'})
      await page.waitForFunction(()=>Number(getComputedStyle(document.querySelector('.simran-aura')).opacity)>0)
      await player.click()
      await dark()
      console.log('Recording-driven card glow, locked cards, rarity differences, hover, reduced motion and pause verified')

      // Check the canvas rather than a CSS flag. Nothing here names a scene.
      const flight=page.locator('canvas.spectrum-flight')
      const checkLight=active=>page.waitForFunction(active=>{
        const ratio=document.querySelector('canvas.spectrum-flight')?.paintRatio
        return active ? ratio>1.451 && ratio<=1.4951 : Math.abs(ratio-1.45)<.0005
      },active,{timeout:4500})
      await player.click()
      await page.locator('.top > [data-simran="playing"]').waitFor()
      for(let i=0;i<6;i++){
        if(i)await sparkle.press('ArrowDown')
        await cards.nth(i).click()
        await checkLight(true)
        await page.keyboard.press('Escape')
        await flight.waitFor({state:'detached',timeout:2000})
      }
      // Start with a fresh collection in this throwaway browser.
      await page.evaluate(()=>localStorage.removeItem('spectrum.scenes.v1'))
      await page.reload()
      await player.click()
      await page.locator('.top > [data-simran="playing"]').waitFor()
      // Start the timed discovery after the quiet intro so the animation
      // stays on screen through reduced motion and the complete pause fade.
      await page.waitForFunction(()=>document.querySelector('audio').currentTime>=5)
      await sparkle.click({clickCount:5})
      await checkLight(true)
      await page.waitForFunction(()=>Number(localStorage.getItem('spectrum.scenes.v1'))>0,null,{timeout:3000})
      const notice=page.locator('.guide-discovery button[data-rarity]')
      await notice.hover({timeout:3000})
      const readGlow=()=>notice.evaluate(el=>Number(getComputedStyle(el,'::before').opacity))
      const samples=new Set()
      const until=Date.now()+3500
      while(Date.now()<until && samples.size<3){
        const value=await readGlow()
        if(value>.221)throw Error('Discovery glow too bright')
        if(value>0)samples.add(value.toFixed(3))
        await new Promise(resolve=>setTimeout(resolve,100))
      }
      if(samples.size<3)throw Error('Discovery light did not change with Simran')
      await page.emulateMedia({reducedMotion:'reduce'})
      if(await readGlow()!==0)throw Error('Discovery light ignored reduced motion')
      await page.emulateMedia({reducedMotion:'no-preference'})
      await checkLight(true)
      await player.click()
      await checkLight(false)
      if(await readGlow()!==0)throw Error('Discovery light remained after pause')
      await notice.click({timeout:3000})
      console.log('Discovery notice glow, reduced motion, pause and opening collection verified')
      await cards.first().waitFor({state:'visible'})
      if(await cards.count()!==5 || await page.locator('button.guide-tile').count()!==1)
        throw Error('Unexpected discovery in a new collection')
      await page.emulateMedia({reducedMotion:'reduce'})
      await player.click()
      await page.locator('button.guide-tile').click()
      await page.waitForFunction(()=>Math.abs(document.querySelector('canvas.spectrum-flight')?.paintRatio-26*1.45/260)<.0001,null,{timeout:3000})
      console.log('Discovery, replay lighting, audio pause, collection privacy and reduced motion verified')
      await page.emulateMedia({reducedMotion:'no-preference'})
      console.log('Starting mobile playback')
      const loopPage=await browser.newPage({viewport:{width:375,height:760}})
      const server=await rangeServer(origin)
      try {
        const local='http://127.0.0.1:'+server.address().port
        await loopPage.route('**/*',r=>r.request().url().startsWith(local+'/') ? r.continue() : r.abort())
        loopPage.setDefaultTimeout(10000)
        await loopPage.goto(local+'/?test=1',{waitUntil:'domcontentloaded'})
        await loopPage.evaluate(observe)
        await loopPage.locator('#menu').click()
        await loopPage.locator('#contents [data-simran]').click()
        await loopPage.locator('#menu').click()
        await loopPage.evaluate(repeat)
        await loopPage.locator('.simran-mobile').click()
        await loopPage.waitForFunction(()=>document.querySelector('audio').paused)
        console.log('Two Simran audio and glow transitions passed at 375px')
      } finally { await loopPage.close();server.close();server.closeAllConnections() }
      return result
    } finally {await browser.close()}
  }
  if(!['firefox','safari'].includes(engine)) throw Error('Unknown browser '+engine)
  const {Builder}=await import('selenium-webdriver')
  const builder=new Builder().forBrowser(engine)
  if(engine==='firefox'){
    const firefox=await import('selenium-webdriver/firefox.js')
    // Headless Linux has no speakers. Route Firefox's Web Audio graph
    // to its test output device and measure samples before the destination.
    builder.setFirefoxOptions(new firefox.Options().addArguments('-headless')
      .setPreference('media.cubeb.force_mock_context', true))
  }
  const driver=await builder.build()
  try {
    const caps=await driver.getCapabilities()
    console.log(caps.getBrowserName(),caps.getBrowserVersion())
    await driver.manage().setTimeouts({script:420000,pageLoad:30000})
    await driver.get(url)
    const result=await driver.executeAsyncScript(`
      const done=arguments[arguments.length-1];
      (${scan})(arguments[0]).then(done,err=>done({failure:String(err)+' '+err.stack}))
    `,input)
    if(result.failure) throw Error(result.failure)
    const server=await rangeServer(origin)
    try {
      const local='http://127.0.0.1:'+server.address().port
      const {By}=await import('selenium-webdriver')
      const reduced=await driver.executeScript("return matchMedia('(prefers-reduced-motion: reduce)').matches")
      for(const quiet of reduced ? [true,false] : [false]){
        const path='/?test=1'+(reduced&&!quiet?'&motion=on':'')
        if(engine==='firefox'){
          await driver.manage().window().setRect({width:375,height:760})
          await driver.get(local+path)
        } else {
          await driver.switchTo().defaultContent()
          await driver.get(local+'/.github/layout/frame.html')
          await driver.executeScript("document.querySelector('iframe').style='width:375px;height:640px;border:none';document.querySelector('iframe').src=arguments[0]",path)
          await driver.switchTo().frame(0)
        }
        const click=async selector=>(await driver.findElement(By.css(selector))).click()
        await driver.wait(()=>driver.executeScript("return !!document.querySelector('.simran-mobile')"),15000)
        await driver.executeScript('('+observe+')()')
        await click('#menu')
        await click('#contents [data-simran]')
        await click('#menu')
        const failure=await driver.executeAsyncScript(`
          const done=arguments[arguments.length-1];
          (${repeat})(arguments[0]).then(()=>done(null),err=>done(String(err)))
        `,quiet)
        if(failure) throw Error(failure)
        await click('.simran-mobile')
        await driver.wait(()=>driver.executeScript("return document.querySelector('audio').paused"),5000)
        console.log(quiet?'Reduced motion suppressed glow':'Two audio and glow transitions passed',await driver.executeScript('return innerWidth'))
      }
    } finally {server.close()}
    return result
  } finally {await driver.quit()}
}

const result=await run()
const report=[engine+': '+result.count+' layout checks across '+widths.size+' widths',...result.errors].join('\n')
console.log(report)
if(process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY,'    '+report.replaceAll('\n','\n    ')+'\n')
if(result.errors.length) process.exitCode=1
