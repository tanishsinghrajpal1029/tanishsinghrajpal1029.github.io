// The poster links also work without JavaScript.
const dialog = document.querySelector('#qollab-player');
if (dialog?.showModal) {
  for (const link of document.querySelectorAll('#qollab-videos .clip')) {
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      const player = document.createElement('iframe');
      player.title = link.getAttribute('aria-label');
      player.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
      player.allowFullscreen = true;
      player.referrerPolicy = 'strict-origin-when-cross-origin';
      player.src = 'https://www.youtube-nocookie.com/embed/' + link.dataset.video + '?autoplay=1';
      dialog.classList.toggle('short', link.classList.contains('short'));
      dialog.querySelector('a').href = link.href;
      dialog.append(player);
      dialog.showModal();
    });
  }
  dialog.querySelector('button').onclick = () => dialog.close();
  dialog.addEventListener('close', () => dialog.querySelector('iframe')?.remove());
}
