(() => {
  const video = document.querySelector('video.bp-hero-video');
  const toggle = document.querySelector('.vault-playback');
  if (!video || !toggle) return;

  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const small = matchMedia('(max-width: 760px)').matches;
  const formats = [
    ...(small ? [['vault-mobile.mp4', 'video/mp4']] : []),
    ['vault.mp4', 'video/mp4'],
    ['vault.webm', 'video/webm']
  ].filter(([, type]) => video.canPlayType(type));

  let source = 0;
  let paused = motion.matches || Boolean(navigator.connection?.saveData);
  let timer;
  let attempt = 0;
  let animation;

  function state(mode) {
    const label = {play:'Play', playing:'Pause', retry:'Retry', loading:'Cancel loading'}[mode];
    toggle.hidden = false;
    toggle.classList.toggle('playing', mode === 'playing');
    toggle.classList.toggle('loading', mode === 'loading');
    toggle.title = label + (animation ? ' vault animation' : ' vault video');
    toggle.setAttribute('aria-label', toggle.title);
    toggle.firstElementChild.textContent = mode === 'loading' ? 'Loading…' : label + ' video';
  }

  function stop(mode) {
    ++attempt;
    clearTimeout(timer);
    paused = true;
    video.autoplay = false;
    video.pause();
    animation?.remove();
    animation = null;
    state(mode);
  }

  // A blocked video should leave the device's playback policy in place.
  // Load a small looping image of the vault only if native playback fails.
  function showLoop() {
    if (paused || animation || document.hidden) return;
    const id = ++attempt;
    clearTimeout(timer);
    source = 0;
    video.autoplay = false;
    video.pause();
    video.hidden = true;
    video.classList.remove('has-frame');
    video.removeAttribute('src');
    video.load();

    animation = new Image();
    animation.alt = '';
    animation.className = 'bp-hero-video vault-loop';
    animation.onload = () => {
      if (id !== attempt) return;
      clearTimeout(timer);
      video.after(animation);
      state('playing');
    };
    animation.onerror = () => { if (id === attempt) stop('retry'); };
    timer = setTimeout(() => stop('retry'), 9000);
    animation.src = 'assets/video/vault-loop.webp';
  }

  function next() {
    if (paused || animation || document.hidden) return;
    video.classList.remove('has-frame');
    if (++source < formats.length) start();
    else showLoop();
  }

  function start() {
    paused = false;
    clearTimeout(timer);
    state('loading');
    if (!formats.length) return showLoop();
    const id = ++attempt;
    video.hidden = false;
    video.muted = video.defaultMuted = video.playsInline = true;
    video.autoplay = true;
    const path = 'assets/video/' + formats[source][0];
    if (video.error || video.getAttribute('src') !== path || video.readyState === 0) {
      video.src = path;
    }
    // Handle embedded browsers that never settle play() or emit an error.
    timer = setTimeout(showLoop, 6000);
    // A manual restart also calls play synchronously within the tap event.
    const playback = video.play();
    if (playback) playback.catch(error => {
      if (id !== attempt || video.error) return;
      if (error.name === 'NotSupportedError') next();
      else showLoop();
    });
  }

  video.addEventListener('error', () => { if (video.error) next(); });
  video.addEventListener('playing', () => {
    if (paused || animation || video.paused) return;
    clearTimeout(timer);
    video.classList.add('has-frame');
    state('playing');
  });
  video.addEventListener('waiting', () => {
    if (paused || animation || video.paused) return;
    clearTimeout(timer);
    timer = setTimeout(showLoop, 6000);
  });
  video.addEventListener('pause', () => {
    if (paused || animation || !video.paused || video.error || document.hidden) return;
    if (!video.classList.contains('has-frame')) showLoop();
    else stop('play');
  });
  toggle.addEventListener('click', () => {
    if (paused) start();
    else stop('play');
  });
  const reduce = event => { if (event.matches) stop('play'); };
  if (motion.addEventListener) motion.addEventListener('change', reduce);
  else motion.addListener(reduce);
  navigator.connection?.addEventListener?.('change', () => {
    if (navigator.connection.saveData) stop('play');
  });
  document.addEventListener('visibilitychange', () => {
    if (paused || animation) return;
    if (document.hidden) {
      clearTimeout(timer);
      ++attempt;
      video.pause();
    } else if (video.paused) start();
  });
  window.addEventListener('pageshow', event => {
    if (event.persisted && !paused && !animation && video.paused) start();
  });
  if (paused || document.hidden) state('play');
  else start();
})();
