(() => {
  const video = document.querySelector('video.bp-hero-video');
  const toggle = document.querySelector('.vault-playback');
  if (!video || !toggle) return;

  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const small = matchMedia('(max-width: 760px)').matches;
  // Some embedded browsers recognize the container but reject a specific codec string.
  const formats = [
    ...(small ? [['vault-mobile.mp4', 'video/mp4']] : []),
    ['vault.mp4', 'video/mp4'],
    ['vault.webm', 'video/webm']
  ].filter(([, type]) => video.canPlayType(type));
  if (!formats.length) return;

  let source = 0;
  let paused = motion.matches || Boolean(navigator.connection?.saveData);
  let timer;
  let attempt = 0;
  function state(mode) {
    const label = {play:'Play', playing:'Pause', retry:'Retry', loading:'Cancel loading'}[mode];
    toggle.hidden = false;
    toggle.classList.toggle('playing', mode === 'playing');
    toggle.classList.toggle('loading', mode === 'loading');
    toggle.title = label + ' vault video';
    toggle.setAttribute('aria-label', toggle.title);
    toggle.firstElementChild.textContent = mode === 'loading' ? 'Loading…' : label + ' video';
  }
  function stop(mode) {
    ++attempt;
    clearTimeout(timer);
    paused = true;
    video.autoplay = false;
    video.pause();
    state(mode);
  }
  function next() {
    if (paused) return;
    clearTimeout(timer);
    video.classList.remove('has-frame');
    if (++source < formats.length) start();
    else {
      source = 0;
      stop('retry');
    }
  }
  function start() {
    const id = ++attempt;
    paused = false;
    clearTimeout(timer);
    state('loading');
    video.muted = video.defaultMuted = video.playsInline = true;
    // Enable the native muted inline path only when playback is requested.
    video.autoplay = true;
    const path = 'assets/video/' + formats[source][0];
    if (video.error || video.getAttribute('src') !== path || video.readyState === 0) {
      video.src = path;
    }
    timer = setTimeout(next, 9000);
    // Call play synchronously during a tap to retain user activation.
    const playback = video.play();
    if (playback) playback.catch(error => {
      if (id !== attempt || video.error) return;
      if (error.name === 'NotSupportedError') next();
      else stop('play');
    });
  }
  video.addEventListener('error', () => { if (video.error) next(); });
  video.addEventListener('playing', () => {
    if (paused || video.paused) return;
    clearTimeout(timer);
    video.classList.add('has-frame');
    state('playing');
  });
  video.addEventListener('waiting', () => {
    if (paused || video.paused) return;
    clearTimeout(timer);
    timer = setTimeout(next, 9000);
  });
  video.addEventListener('pause', () => {
    if (!paused && video.paused && !video.error) {
      clearTimeout(timer);
      state('play');
    }
  });
  toggle.addEventListener('click', () => {
    if (paused || video.paused) start();
    else stop('play');
  });
  const reduce = event => { if (event.matches) stop('play'); };
  if (motion.addEventListener) motion.addEventListener('change', reduce);
  else motion.addListener(reduce);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      clearTimeout(timer);
      if (!paused) { ++attempt; video.pause(); }
    } else if (!paused && video.paused) start();
  });
  window.addEventListener('pageshow', event => {
    if (event.persisted && !paused && video.paused) start();
  });
  if (paused || document.hidden) state('play');
  else start();
})();
