// Keep YouTube off the page until requested. Closing a panel stops playback.
for (const panel of document.querySelectorAll('#qollab-videos details')) {
  function syncPlayer() {
    const player = panel.querySelector('iframe');
    if (!panel.open) player?.remove();
    else if (!player) {
      const template = panel.querySelector('template');
      template.after(template.content.cloneNode(true));
    }
  }
  panel.addEventListener('toggle', syncPlayer);
  syncPlayer();
}
