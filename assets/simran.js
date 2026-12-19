// The track is mastered quietly so playback also starts softly on mobile Safari.
const track = new Audio()
track.loop = true // Native fallback if Web Audio is unavailable.
track.preload = 'none'
track.hidden = true
document.body.append(track)
const buttons = document.querySelectorAll('[data-simran]')
let started = false
let reader
let state = 'paused'
const status = document.getElementById('simran-status')

// Five frequency levels per 100 ms of the mastered track. Follow the media
// clock, so buffering, background tabs and story navigation cannot cause drift.
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)')
let levels, loadingLevels, waveTimer
// Expand the middle of each band's range (12th–90th percentiles of this
// recording). Keep a little of the original signal for softer passages.
const floors = [110,173,208,171,182]
const peaks = [231,221,237,218,226]
function shapeSample(value, index) {
  const i = index % 5
  const level = Math.max(0, Math.min(1, (value-floors[i])/(peaks[i]-floors[i])))
  return Math.round(.1*value + .9*255*level)
}

// Keep Menu and playback separate. Use the same track in the story frame.
function prepareHeader(doc) {
  const header = doc.querySelector('.top')
  const menu = header?.querySelector('#menu')
  if (!menu || header.querySelector('.simran-mobile')) return
  const control = header.querySelector('[data-simran]').cloneNode(true)
  control.className = 'simran-mobile'
  control.hidden = !started
  control.addEventListener('click', toggle)
  menu.after(control)
  const wash = doc.createElement('i')
  wash.className = 'simran-wash'
  wash.setAttribute('aria-hidden', 'true')
  header.append(wash)
}
prepareHeader(document)
// Soft low notes through bright overtones, with a little of the shared
// vocal envelope to keep the cards in time with the rest of the site.
const cardBands = ['Common','Uncommon','Rare','Epic','Mythic']
function rarityLevel(rarity, bands, voice) {
  const index = cardBands.indexOf(rarity)
  return index < 0 ? voice : .7*bands[index]/255 + .3*voice
}
function lightCollection(doc, bands, voice) {
  // A discovery can appear before the collection opens. Only light the
  // existing notice, without creating one or touching its dismissal timer.
  const notice = doc?.querySelector('.guide-discovery button[data-rarity]')
  if (notice) {
    if (bands) {
      const level = rarityLevel(notice.dataset.rarity, bands, voice)
      notice.style.setProperty('--notice-light', (.22*level).toFixed(3))
    } else notice.style.removeProperty('--notice-light')
  }
  const album = doc?.getElementById('guide-collection')
  if (!album || album.hidden || album.inert) return
  for (const card of album.querySelectorAll('button.guide-tile[data-rarity]')) {
    let halo = card.querySelector('.simran-aura')
    if (!bands) {
      halo?.style.removeProperty('--card-light')
      continue
    }
    if (!halo) {
      halo = doc.createElement('span')
      halo.className = 'simran-aura'
      halo.setAttribute('aria-hidden', 'true')
      card.prepend(halo)
    }
    const level = rarityLevel(card.dataset.rarity, bands, voice)
    halo.style.setProperty('--card-light',level.toFixed(3))
  }
}

// Send each sample only to the visible scene. The same player owns the
// clock even when a story is displayed in its own document.
function sendLevels(detail, volume = 0) {
  const target = reader ? reader.contentWindow : window
  if (!target) return
  // Let the vocal range lead both small halos. Keep the existing SVG
  // animations and the Star Collection's rarity colors independent.
  const doc = reader ? reader.contentDocument : document
  const light = detail ? (detail[0]+2*detail[1]+3*detail[2]+2*detail[3]+detail[4])/(9*255) : 0
  for (const icon of doc?.querySelectorAll('.top .ask-play, .site-guide .guide-atom') || []) {
    if (light) icon.style.setProperty('--simran-light', (light*.24).toFixed(3))
    else icon.style.removeProperty('--simran-light')
  }
  const wash = doc?.querySelector('.simran-wash')
  if (wash) wash.style.opacity = detail ? (.08*volume+.7*light).toFixed(3) : '0'
  lightCollection(doc, detail, light)
  const prism = !reader && document.body.classList.contains('landing')
  target.dispatchEvent(new CustomEvent(prism ? 'simranlevels' : 'scenelevels', {detail}))
}
function syncWave() {
  clearTimeout(waveTimer)
  if ((state !== 'playing' && !pauseTimer) || track.paused || document.hidden || reducedMotion.matches) return sendLevels(null)
  if (!levels) {
    if (loadingLevels) return
    loadingLevels = true
    fetch(new URL('./simran-levels.bin', import.meta.url))
      .then(response => {
        if (!response.ok) throw Error('Missing levels')
        return response.arrayBuffer()
      })
      .then(data => {
        if (!data.byteLength || data.byteLength % 5) return
        if (Number.isFinite(track.duration) && Math.abs(data.byteLength/50-track.duration)>1) return
        levels = new Uint8Array(data).map(shapeSample)
        syncWave()
      })
      .catch(() => {}) // The static indicator and audio work independently.
      .finally(() => { loadingLevels = false })
    return
  }
  const doc = reader?.contentDocument || document
  if (doc.body?.classList.contains('quiet')) return sendLevels(null)
  if (doc.body) {
    const offset = Math.min(levels.length-5, 5*Math.floor(track.currentTime*10))
    // Read the audio ramp directly, including when a tap reverses it.
    // Keep the recording samples intact for subsequent plays.
    const volume = gain?.value ?? 1
    let sample = levels.subarray(offset, offset+5)
    if (bridge) {
      // Equal-power gains squared give complementary weights for the glow.
      const old = Math.min(levels.length-5, 5*Math.floor((introStart + context.currentTime - bridge.start)*10) % levels.length)
      const weight = bridge.mix.gain.value ** 2
      sample = Float32Array.from(sample, (v,i) => v + weight*(levels[old+i]-v))
    }
    const bands = volume === 1 ? sample : Float32Array.from(sample, value => value*volume)
    sendLevels(bands, volume)
    for (const wave of doc.querySelectorAll('.simran-wave')) {
      if (!wave.getClientRects().length) continue
      Array.from(wave.children).forEach((bar, i) => {
        const scale = .16 + 1.04*bands[i]/255
        bar.style.setProperty('--simran-scale', scale.toFixed(3))
      })
    }
  }
  waveTimer = setTimeout(syncWave, pauseTimer || (gain && gain.value < 1) ? 32 : 100)
}
function watchMotion(doc) {
  new MutationObserver(syncWave).observe(doc.body, {attributes:true, attributeFilter:['class']})
}
watchMotion(document)
document.addEventListener('visibilitychange', syncWave)
reducedMotion.addEventListener('change', syncWave)


function update(next) {
  state = next
  const active = state === 'playing' || state === 'loading'
  const label = active ? 'Pause' : state === 'error' ? 'Retry' : 'Play'
  if (state === 'playing') started = true
  const controls = document.querySelectorAll('[data-simran]')
  const storyButtons = reader?.contentDocument?.querySelectorAll('[data-simran]') || []
  for (const button of [...controls, ...storyButtons]) {
    if (button.classList.contains('simran-mobile')) button.hidden = !started
    button.dataset.simran = state
    button.title = label + ' Waheguru Simran'
    button.setAttribute('aria-label', button.title)
    button.querySelector('span').textContent = button.closest('#contents')
      ? button.title : state === 'error' ? 'Retry' : 'Simran'
  }
  syncWave()
  status.textContent = state === 'error' ? 'Audio unavailable. Please try again.' : ''
}

// One gain stage follows the persistent player through stories. Create it
// inside the first tap so visiting a page never starts an audio context.
let context, gain, pauseTimer, requested = false
const fadeOut = .42
function enableGain() {
  if (!context && window.AudioContext) {
    let ctx
    try {
      ctx = new AudioContext()
      const node = ctx.createGain()
      node.gain.value = 0
      node.connect(ctx.destination)
      const stream = ctx.createGain()
      stream.connect(node)
      ctx.createMediaElementSource(track).connect(stream)
      streamGain = stream.gain
      master = node
      context = ctx
      gain = node.gain
    } catch {
      ctx?.close().catch(() => {})
      // Leave the native player available where Web Audio is unavailable.
      return
    }
  }
  if (context && context.state !== 'running') {
    context.resume().catch(() => {
      if (requested) {
        track.pause()
        resetPlayback('error')
      }
    })
  }
}

function ramp(target, seconds) {
  if (!gain) return
  // A second tap during a fade reverses from the current level.
  const now = context.currentTime
  const current = gain.value
  gain.cancelScheduledValues(now)
  gain.setValueAtTime(current, now)
  if (seconds) gain.linearRampToValueAtTime(target, now + seconds)
  else gain.setValueAtTime(target, now)
}

function resetPlayback(next = 'paused') {
  finishMix()
  requested = false
  clearTimeout(pauseTimer)
  pauseTimer = null
  ramp(0, 0)
  if (context?.state === 'running') context.suspend().catch(() => {})
  update(next)
}

function playing() {
  if (!requested || track.paused || state === 'playing') return
  // Allow for the quiet lead-in at the start of the recording.
  ramp(1, track.currentTime < .1 ? 1.6 : .75)
  update('playing')
  loopStep()
}

// One gesture-authorized media element, even on phones. A 25.2s copy of
// the opening (700 MP3 frames) covers the seek without a second play().
let master, streamGain, intro, preparing, bridge
const introStart = 3.8
const rise = Float32Array.from({length:65}, (_,i)=>Math.sin(Math.PI*i/128))
const fall = rise.slice().reverse()
async function prepareIntro() {
  if (!context || preparing || intro) return
  preparing = true
  try {
    const response = await fetch(new URL('./simran-opening.mp3', import.meta.url))
    if (response.ok) intro = await context.decodeAudioData(await response.arrayBuffer())
  } catch { /* Native repeat remains available offline. */ }
  finally { preparing = false }
}
function finishMix() {
  if (!bridge) return
  clearTimeout(bridge.timer)
  bridge.source.stop()
  bridge.source.disconnect()
  bridge.mix.disconnect()
  streamGain.cancelScheduledValues(0)
  streamGain.setValueAtTime(1, context.currentTime)
  bridge = null
}
function loopStep() {
  if (!requested || track.paused || !context || !Number.isFinite(track.duration)) return
  const now = context.currentTime
  if (!bridge) {
    if (track.duration-track.currentTime > 11 || !intro || track.seeking) return
    const source = context.createBufferSource()
    source.buffer = intro
    source.loop = true
    source.loopStart = introStart
    source.loopEnd = intro.duration
    const mix = context.createGain()
    source.connect(mix).connect(master)
    const duration = Math.min(4, Math.max(.1, track.duration-track.currentTime-.2))
    mix.gain.setValueCurveAtTime(rise, now, duration)
    streamGain.setValueCurveAtTime(fall, now, duration)
    source.start(now, introStart)
    bridge = {source, mix, start:now, seekAt:now+duration}
  }
  clearTimeout(bridge.timer)
  if (bridge.end) {
    if (now >= bridge.end) return finishMix()
  } else if (now >= bridge.seekAt) {
    if (!bridge.seeking) {
      bridge.seeking = true
      // Blend back one musical phrase ahead, avoiding doubled identical audio.
      track.currentTime = introStart + 8
    } else if (!track.seeking && track.readyState >= 3 && track.currentTime < 60) {
      bridge.mix.gain.setValueCurveAtTime(fall, now, 3)
      streamGain.setValueCurveAtTime(rise, now, 3)
      bridge.end = now + 3
    }
  }
  bridge.timer = setTimeout(loopStep, 80)
}
track.addEventListener('timeupdate', loopStep)
track.addEventListener('seeked', () => {
  if (track.readyState >= 3) playing()
  syncWave()
})
track.addEventListener('playing', playing)
track.addEventListener('waiting', () => {
  if (requested && !track.paused && !track.seeking && !bridge) update('loading')
})
track.addEventListener('pause', () => {
  if (track.paused && state !== 'error') resetPlayback()
})
track.addEventListener('ended', () => resetPlayback())
track.addEventListener('error', () => resetPlayback('error'))
for (const button of buttons) button.addEventListener('click', toggle)
async function toggle(event) {
  // Change the icon immediately, but let the last note settle before pausing.
  event.stopPropagation()
  clearTimeout(pauseTimer)
  pauseTimer = null
  if (requested) {
    requested = false
    const audible = context?.state === 'running' && !track.paused && gain.value > 0
    if (audible) {
      ramp(0, fadeOut)
      pauseTimer = setTimeout(() => {
        if (!requested) track.pause()
      }, fadeOut*1000 + 20)
    } else {
      track.pause()
      ramp(0, 0)
    }
    update('paused')
    return
  }
  requested = true
  enableGain()
  prepareIntro()
  if (!track.src || track.error) track.src = new URL('./waheguru-simran.mp3', import.meta.url).href
  if (!track.paused && track.readyState >= 3) playing()
  else update('loading')
  try {
    await track.play()
    // Resuming mid-fade may not emit another playing event.
    playing()
  } catch (error) {
    if (requested && error.name !== 'AbortError') resetPlayback('error')
  }
}
window.addEventListener('pagehide', () => {
  track.pause()
  resetPlayback()
})

// Only listeners need the persistent player. Keep the original site document
// alive and give each story its own full page (including its gallery and Ask).
const storyPath = /^\/Posts\/Post\d+-[\w-]+\/(?:index\.html)?$/
const home = new URL(location.href)
home.hash = ''
const base = document.createElement('base')
base.href = home.href
const dialog = document.createElement('dialog')
dialog.className = 'simran-reader'
dialog.setAttribute('aria-label', 'Story')
let opener, previousTitle, timer

function openStory(url) {
  sendLevels(null)
  if (!reader) {
    previousTitle = document.title
    opener = document.activeElement
    document.head.prepend(base)
    document.body.append(dialog)
    dialog.showModal()
    dispatchEvent(new Event('storyopen'))
  }
  clearTimeout(timer)
  const frame = document.createElement('iframe')
  reader = frame
  frame.title = 'Story'
  frame.src = url.href
  // If navigation is blocked, preserve a working direct link.
  const fallback = () => {
    if (reader === frame) location.replace(url.href)
  }
  timer = setTimeout(fallback, 20000)
  frame.onload = () => {
    if (reader !== frame) return
    clearTimeout(timer)
    const doc = frame.contentDocument
    const menu = doc?.querySelector('#contents')
    if (!menu || !doc.querySelector('.article-main')) return fallback()
    document.title = frame.title = doc.title
    const target = doc.createElement('base')
    target.target = '_top'
    const style = doc.createElement('link')
    style.rel = 'stylesheet'
    style.href = new URL('./simran.css?v=12', import.meta.url).href
    doc.head.append(target, style)
    for (const button of buttons) {
      const copy = doc.importNode(button, true)
      copy.addEventListener('click', toggle)
      if (button.closest('#contents')) menu.prepend(copy)
      else doc.querySelector('.monogram').after(copy)
    }
    prepareHeader(doc)
    watchMotion(doc)
    update(state)
    doc.addEventListener('click', follow)
    frame.focus()
  }
  dialog.replaceChildren(frame)
}

function leaveStory() {
  clearTimeout(timer)
  reader = null
  dialog.close()
  dialog.replaceChildren()
  dialog.remove()
  base.remove()
  syncWave()
  document.title = previousTitle
  if (opener?.isConnected) opener.focus({preventScroll:true})
  dispatchEvent(new HashChangeEvent('hashchange'))
}

function follow(event) {
  if (!track.src || state === 'error' || track.ended || event.defaultPrevented || event.button || event.metaKey ||
      event.ctrlKey || event.altKey || event.shiftKey) return
  const link = event.target.closest('a[href]')
  if (!link || link.hasAttribute('download') || (link.target && link.target !== '_self')) return
  const url = new URL(link.href)
  if (url.origin !== location.origin) return
  if (storyPath.test(url.pathname)) {
    event.preventDefault()
    history.pushState({simranStory:true}, '', url.href)
    openStory(url)
  } else if (reader && ['/', '/index.html'].includes(url.pathname)) {
    event.preventDefault()
    const back = new URL(home)
    back.hash = url.hash || '#intro'
    history.pushState(null, '', back)
    leaveStory()
  }
}
document.addEventListener('click', follow)
dialog.addEventListener('cancel', event => {
  event.preventDefault()
  history.back()
})
window.addEventListener('popstate', event => {
  if (event.state?.simranStory) openStory(new URL(location.href))
  else if (reader) leaveStory()
})
// A history traversal between two paths can also fire hashchange. Only the
// main page's section changes should reach its hash router and view counter.
window.addEventListener('hashchange', event => {
  if (event.oldURL && (reader || storyPath.test(new URL(event.oldURL).pathname)))
    event.stopImmediatePropagation()
}, true)
