import {createServer, get} from 'node:http'
import {createReadStream, statSync, readFileSync} from 'node:fs'

// Safari probes bytes 0-1 before requesting the recording. Python's local
// server doesn't implement ranges, so mirror Pages for the two MP3s.
export async function rangeServer(origin){
  const server=createServer((req,res)=>{
    // SafariDriver lacks media emulation. Exercise both preferences without
    // changing the runner's system settings or the published document.
    if(req.url==='/?test=1&motion=on'){
      res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'})
      return res.end(readFileSync('index.html','utf8').replace('<head>',`<head><script>
        const originalMatch=window.matchMedia.bind(window)
        window.matchMedia=q=>originalMatch(q.includes('prefers-reduced-motion')?'not all':q)
      </script>`))
    }
    if(!['/assets/waheguru-simran.mp3','/assets/simran-opening.mp3'].includes(req.url)){
      get(origin+req.url,r=>{res.writeHead(r.statusCode,r.headers);r.pipe(res)})
        .on('error',()=>res.writeHead(502).end())
      return
    }
    const file='.'+req.url, size=statSync(file).size
    const range=/^bytes=(\d+)-(\d*)$/.exec(req.headers.range||'')
    const start=range ? +range[1] : 0
    const end=range?.[2] ? Math.min(+range[2],size-1) : size-1
    if(start>end) return res.writeHead(416).end()
    const headers={'Content-Type':'audio/mpeg','Accept-Ranges':'bytes','Content-Length':end-start+1}
    if(range) headers['Content-Range']='bytes '+start+'-'+end+'/'+size
    res.writeHead(range?206:200,headers)
    const stream=createReadStream(file,{start,end})
    res.on('close',()=>stream.destroy())
    stream.pipe(res)
  })
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
  return server
}

// Install only in the test page, before the real click.
export function observe(){
  window.trace=[]
  for(const ev of ['seeked','playing','waiting','pause','canplay','seeking']){
    document.querySelector('audio').addEventListener(ev,()=>window.trace.push(ev))
  }
  const original=AudioContext.prototype.createGain
  const nodes=[]
  AudioContext.prototype.createGain=function(){
    const node=original.call(this)
    if(!nodes.length){
      window.monitor=this.createAnalyser()
      node.connect(window.monitor)
    }
    nodes.push(node)
    return node
  }
  window.channels=nodes
}
export async function repeat(quiet=false){
  const audio=document.querySelector('audio')
  const delay=()=>new Promise(resolve=>setTimeout(resolve,50))
  const describe=()=>JSON.stringify([audio.currentTime,audio.duration,audio.readyState,audio.error?.message,
    window.monitor?.context.state,document.visibilityState,document.body.className,
    matchMedia('(prefers-reduced-motion:reduce)').matches,document.querySelector('[data-simran]').dataset.simran,window.trace,
    channels.map(n=>n.gain.value),document.querySelector('.simran-wash')?.style.opacity])
  const until=performance.now()+15000
  while(!Number.isFinite(audio.duration)||audio.currentTime<2 || channels[0]?.gain.value!==1){
    if(performance.now()>until)throw Error('Playback failed '+describe())
    await delay()
  }
  if(quiet){
    if(Number(document.querySelector('.simran-wash').style.opacity)!==0) throw Error('Glow ignored reduced motion')
    return
  }
  if(!Number(document.querySelector('.simran-wash').style.opacity)) throw Error('No glow before seek '+describe())
  for(let i=0;i<2;i++){
    const count=channels.length
    audio.currentTime=audio.duration-11.3
    const deadline=performance.now()+16000
    while(channels.length===count){
      if(performance.now()>deadline) throw Error('Opening did not start '+describe())
      await delay()
    }
    const output=new Float32Array(window.monitor.fftSize)
    let crossed=false, samples=0
    while(true){
      window.monitor.getFloatTimeDomainData(output)
      if(!output.some(x=>Math.abs(x)>.000001) || audio.paused || channels[0].gain.value!==1 ||
         !(Number(document.querySelector('.simran-wash').style.opacity)>.07))
        throw Error('Audio or glow dropped '+describe())
      samples++
      if(audio.currentTime<30) crossed=true
      if(crossed && channels[1].gain.value===1 && channels[count].gain.value<.001 && audio.currentTime>15) break
      if(performance.now()>deadline) throw Error('Incomplete handoff '+describe())
      await delay()
    }
    if(samples<30 || document.querySelectorAll('audio').length!==1) throw Error('Insufficient overlap coverage '+describe())
  }
}
