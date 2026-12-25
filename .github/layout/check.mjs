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
const widths = new Set([240,260,278,279,280,300,320,340,348,349,350,360,369,375,393,412,419,420,421,430,480,568,640,768,800,812,1024,1119,1120,1121,1152,1280,1366,1440,1536,1920,2560,3440,3840,5120])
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
    async function bounded(promise,label){
      let timer
      try {
        return await Promise.race([promise,new Promise((_,reject)=>{
          timer=setTimeout(()=>reject(Error('Navigation stalled at '+label)),8000)
        })])
      } finally { clearTimeout(timer) }
    }
    async function load(path){
      route=path
      size(369)
      await bounded(new Promise(resolve=>{frame.onload=resolve;frame.src='/'+path+'?test=1'}),path)
      doc=frame.contentDocument
      const style=doc.createElement('style')
      style.textContent='*{transition:none!important;animation:none!important;scroll-behavior:auto!important}'
      doc.head.append(style)
      await bounded(doc.fonts.ready,path+' fonts')
      if(doc.querySelector('audio') || [...doc.querySelectorAll('link[href],script[src]')].some(n=>/\.mp3(?:\?|$)/i.test(n.href||n.src))) throw Error('Unexpected audio on '+path)
      if(!doc.body.innerText.trim()) throw Error('Empty page '+path)
    }
    async function navigate(id){
      route='#'+id
      const win=frame.contentWindow
      if(win.location.hash!==route) await bounded(new Promise(resolve=>{
        win.addEventListener('hashchange',resolve,{once:true})
        win.location.hash=id
      }),route)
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
      if(width<=720 && doc.querySelector('.top nav #menu')){
        for(const id of ['about','research']){
          const link=doc.querySelector('.top nav > a[href$="#'+id+'"]')
          if(!link?.getBoundingClientRect().width)issue('missing mobile link '+id)
        }
      }
      let right=0
      for(const n of doc.querySelectorAll('.top>.monogram,.top>nav>*')){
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

      const deferred=new Set(['/assets/guide-archive.json','/atom.js','/lesson.js','/scenes.js'])
      const requested=[]
      page.on('request',request=>{
        const path=new URL(request.url()).pathname
        if(deferred.has(path))requested.push(path)
      })
      const errors=[]
      page.on('pageerror',error=>errors.push(error.message))
      await page.goto(origin+'/?test=1')
      await page.locator('.glass').click()
      await page.locator('#dismiss').click()
      await page.locator('#stop').click()
      await page.locator('#stop').click()
      if(requested.length)throw Error('Early homepage requests '+requested)
      await page.locator('.top .ask').click()
      const chatInput=page.locator('.site-guide__form input')
      await chatInput.fill('Surprise me')
      for(const state of ['listening','answered']){
        if(state==='answered') await chatInput.press('Enter')
        await page.waitForFunction(s=>['.guide-mark','.nav-atom'].every(selector=>
          document.querySelector(selector)?.dataset.state===s),state,{timeout:4000})
      }
      if(requested.join()!=='/assets/guide-archive.json')throw Error('Unexpected Ask requests '+requested)
      await page.locator('.guide-atom').click()
      await page.waitForFunction(()=>{
        const reaction=document.querySelector('.guide-atom').dataset.reaction
        return reaction && reaction===document.querySelector('.ask-symbol').dataset.reaction
      },null,{timeout:3000})
      await page.locator('.site-guide__close').click()
      const routes=await page.locator('.view:not(#intro),.research-card').evaluateAll(nodes=>nodes.map(n=>n.id))
      for(const id of routes){
        await page.evaluate(id=>{location.hash=id},id)
        await page.locator('#'+id).waitFor({state:'visible'})
        if(id==='map'||id==='carton')await page.locator('#'+id+'[data-activity="ready"]').waitFor()
        await page.locator('.reveal-scene[aria-expanded="false"]').click()
        await page.locator('.scene-art canvas').waitFor({state:'visible'})
      }
      for(const path of deferred){
        if(requested.filter(p=>p===path).length!==1)throw Error('Expected one request for '+path)
      }
      await page.locator('.motion-key').click()
      await page.locator('.motion-key').click()
      await page.locator('.top nav a[href="#posts"]').click()
      await page.locator('#posts h2 a[href*="Post14-"]').click()
      await page.waitForURL('**/Posts/Post14-*/index.html')
      await page.locator('.reveal-scene').click()
      await page.locator('.scene-art canvas').waitFor({state:'visible'})
      await page.locator('a[href*="../Post9-"]').first().click()
      await page.waitForURL('**/Posts/Post9-*/index.html')
      await page.goBack()
      await page.waitForURL('**/Posts/Post14-*/index.html')
      await page.goForward()
      await page.waitForURL('**/Posts/Post9-*/index.html')
      await page.locator('.back').click()
      await page.locator('#posts').waitFor()
      await page.goto(origin+'/?test=1')
      // Isolated browser only. Exercise a partial and a complete collection.
      await page.setViewportSize({width:1280,height:800})
      const sparkle=page.locator('.top .ask-play')
      const cards=page.locator('.guide-shelf .guide-tile')
      await page.evaluate(()=>localStorage.setItem('spectrum.scenes.v1','1'))
      await sparkle.press('ArrowDown')
      await cards.first().waitFor({state:'visible'})
      if(await cards.count()!==5) throw Error('Unexpected card count')
      await page.locator('.guide-back').click()
      await page.evaluate(()=>localStorage.setItem('spectrum.scenes.v1','63'))
      await sparkle.press('ArrowDown')
      await cards.nth(5).waitFor({state:'visible'})
      await cards.first().hover()
      await page.locator('.ask-symbol[data-rarity="Common"]').waitFor({state:'attached',timeout:3000})
      const flight=page.locator('canvas.spectrum-flight')
      for(let i=0;i<6;i++){
        if(i)await sparkle.press('ArrowDown')
        await cards.nth(i).click()
        await flight.waitFor({state:'visible'})
        await page.keyboard.press('Escape')
        await flight.waitFor({state:'detached',timeout:2000})
      }
      // Start with a fresh collection in this throwaway browser.
      await page.evaluate(()=>localStorage.removeItem('spectrum.scenes.v1'))
      await page.reload()
      await sparkle.click({clickCount:5})
      await page.waitForFunction(()=>Number(localStorage.getItem('spectrum.scenes.v1'))>0,null,{timeout:3000})
      const notice=page.locator('.guide-discovery button[data-rarity]')
      await notice.hover({timeout:3000})
      await notice.click({timeout:3000})
      await cards.first().waitFor({state:'visible'})
      if(await cards.count()!==5 || await page.locator('button.guide-tile').count()!==1)
        throw Error('Unexpected discovery in a new collection')
      await page.emulateMedia({reducedMotion:'reduce'})
      await page.locator('button.guide-tile').click()
      await flight.waitFor({state:'visible'})
      if(errors.length)throw Error(errors.join('; '))
      return result
    } finally {await browser.close()}
  }
  if(!['firefox','safari'].includes(engine)) throw Error('Unknown browser '+engine)
  const {Builder}=await import('selenium-webdriver')
  const builder=new Builder().forBrowser(engine)
  if(engine==='firefox'){
    const firefox=await import('selenium-webdriver/firefox.js')
    builder.setFirefoxOptions(new firefox.Options().addArguments('-headless')
      .setPreference('network.proxy.type',1)
      .setPreference('network.proxy.http','127.0.0.1').setPreference('network.proxy.http_port',1)
      .setPreference('network.proxy.ssl','127.0.0.1').setPreference('network.proxy.ssl_port',1)
      .setPreference('network.proxy.no_proxies_on','localhost,127.0.0.1'))
  }
  const driver=await builder.build()
  try {
    const caps=await driver.getCapabilities()
    console.log(caps.getBrowserName(),caps.getBrowserVersion())
    await driver.manage().setTimeouts({script:engine==='firefox'?45000:420000,pageLoad:30000})
    // Bound Firefox's layout history and time each batch separately.
    // Each width still runs every route, article and diagram check.
    const totals={count:0,errors:[]}
    const batchSize=engine==='firefox'?16:input.widths.length
    for(let start=0;start<input.widths.length;start+=batchSize){
      const batch=input.widths.slice(start,start+batchSize)
      console.log('Checking widths',batch.join(', '))
      let result
      for(let attempt=1;attempt<=3;attempt++){
        await driver.get(url)
        try {
          result=await driver.executeAsyncScript(`
            const done=arguments[arguments.length-1];
            (${scan})(arguments[0]).then(done,err=>done({failure:String(err)+' '+err.stack}))
          `,{pages:input.pages,widths:batch})
          if(engine==='firefox'&&result.failure?.startsWith('Error: Navigation stalled')&&attempt<3){
            console.warn(result.failure)
            continue
          }
          break
        } catch(err) {
          if(engine!=='firefox'||err.name!=='ScriptTimeoutError'||attempt===3) throw err
          console.warn('Firefox script timed out. Reloading and repeating the entire batch.')
        }
      }
      if(result.failure) throw Error(result.failure)
      totals.count+=result.count
      totals.errors.push(...result.errors)
    }
    return totals
  } finally {await driver.quit()}
}

const result=await run()
const report=[engine+': '+result.count+' layout checks across '+widths.size+' widths',...result.errors].join('\n')
console.log(report)
if(process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY,'    '+report.replaceAll('\n','\n    ')+'\n')
if(result.errors.length) process.exitCode=1
