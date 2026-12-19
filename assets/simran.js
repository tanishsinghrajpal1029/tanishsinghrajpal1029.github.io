// The track is mastered quietly so playback also starts softly on mobile Safari.
const track = new Audio()
track.preload = 'none'
track.hidden = true
document.body.append(track)
const buttons = document.querySelectorAll('[data-simran]')
let reader
let state = 'paused'
const status = document.getElementById('simran-status')

function update(next) {
  state = next
  const active = state === 'playing' || state === 'loading'
  const label = active ? 'Pause' : state === 'error' ? 'Retry' : 'Play'
  const storyButtons = reader?.contentDocument?.querySelectorAll('[data-simran]') || []
  for (const button of [...buttons, ...storyButtons]) {
    button.dataset.simran = state
    button.title = label + ' Waheguru Simran'
    button.setAttribute('aria-label', button.title)
    button.querySelector('span').textContent = button.closest('#contents')
      ? button.title : state === 'error' ? 'Retry' : 'Simran'
  }
  status.textContent = state === 'error' ? 'Audio unavailable. Please try again.' : ''
}

track.addEventListener('playing', () => update('playing'))
track.addEventListener('waiting', () => {
  if (!track.paused) update('loading')
})
track.addEventListener('pause', () => update('paused'))
track.addEventListener('ended', () => update('paused'))
track.addEventListener('error', () => update('error'))
for (const button of buttons) button.addEventListener('click', toggle)
async function toggle(event) {
  // Keep the menu open so listeners can pause without reopening it.
  event.stopPropagation()
  if (!track.paused) {
    track.pause()
    return
  }
  if (!track.src || track.error) track.src = new URL('./waheguru-simran.mp3', import.meta.url).href
  update('loading')
  try {
    await track.play()
  } catch (error) {
    if (error.name !== 'AbortError') update('error')
  }
}
window.addEventListener('pagehide', () => track.pause())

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
    style.href = new URL('./simran.css?v=3', import.meta.url).href
    doc.head.append(target, style)
    for (const button of buttons) {
      const copy = doc.importNode(button, true)
      copy.addEventListener('click', toggle)
      if (button.closest('#contents')) menu.prepend(copy)
      else doc.querySelector('.monogram').after(copy)
    }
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
