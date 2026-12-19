// The track is mastered quietly so playback also starts softly on mobile Safari.
const track = new Audio()
track.preload = 'none'
const buttons = document.querySelectorAll('[data-simran]')
const status = document.getElementById('simran-status')

function update(state) {
  const active = state === 'playing' || state === 'loading'
  const label = active ? 'Pause' : state === 'error' ? 'Retry' : 'Play'
  for (const button of buttons) {
    button.dataset.simran = state
    button.title = label + ' Waheguru Simran'
    button.setAttribute('aria-label', button.title)
    button.querySelector('span').textContent = button.closest('#contents')
      ? button.title : state === 'error' ? 'Retry' : 'Simran'
  }
  status.textContent = state === 'error' ? 'Audio unavailable. Please try again.' : ''
}

track.addEventListener('playing', () => update('playing'))
track.addEventListener('pause', () => update('paused'))
track.addEventListener('ended', () => update('paused'))
track.addEventListener('error', () => update('error'))
for (const button of buttons) {
  button.addEventListener('click', async event => {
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
  })
}
window.addEventListener('pagehide', () => track.pause())
