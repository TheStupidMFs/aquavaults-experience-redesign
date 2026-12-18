(() => {
  const video = document.querySelector('video.bp-hero-video');
  const toggle = document.querySelector('.vault-playback');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const formats = [
    ['assets/video/vault.mp4', 'video/mp4; codecs="avc1.4D401F"'],
    ['assets/video/vault.webm', 'video/webm; codecs="vp9"']
  ].filter(([, codec]) => video.canPlayType(codec));
  if (!formats.length) return;

  let source = 0;
  let manualPause = motion.matches;
  function update() {
    // A queued pause event may fire after the final failed source.
    if (source >= formats.length) return;
    const label = video.paused ? 'Play vault video' : 'Pause vault video';
    toggle.setAttribute('aria-label', label);
    toggle.title = label;
    toggle.classList.toggle('playing', !video.paused);
    toggle.hidden = false;
  }
  function play() {
    video.muted = true;
    video.play().catch(() => {
      // Autoplay restrictions need a real tap. Decode errors use the next source.
      if (!video.error) update();
    });
  }
  function load() {
    video.classList.remove('has-frame');
    if (source >= formats.length) {
      toggle.hidden = true;
      return;
    }
    video.src = formats[source][0];
    if (manualPause) update();
    else play();
  }
  video.addEventListener('playing', () => {
    video.classList.add('has-frame');
    update();
  });
  video.addEventListener('pause', update);
  video.addEventListener('error', () => {
    source++;
    load();
  });
  toggle.addEventListener('click', () => {
    manualPause = !video.paused;
    if (manualPause) video.pause();
    else play();
  });
  motion.addEventListener('change', event => {
    if (event.matches) {
      manualPause = true;
      video.pause();
    }
  });
  window.addEventListener('pageshow', event => {
    if (event.persisted && !manualPause && source < formats.length) play();
  });
  load();
})();
