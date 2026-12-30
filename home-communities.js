(() => {
  // Set this to one public CommunityRegistry ID. The large card stays pinned.
  const SPOTLIGHT_ID = 'stupidmfs';

  const registry = window.CommunityRegistry;
  if (!registry) return;
  const communities = registry.getAll().filter(c => !c.internalOnly && c.id !== 'aquavaults');
  const byId = new Map(communities.map(c => [c.id, c]));
  const path = value => value.replace(/^\/+/, '');
  const profile = c => 'community-affiliates/?community=' + encodeURIComponent(c.id);

  function setSpotlight(c) {
    if (!c) return;
    const card = document.querySelector('.bp-featured-community');
    card.querySelector('.bp-featured-title h2').textContent = c.name;
    const art = card.querySelector('.bp-featured-art img');
    const logo = card.querySelector('.bp-featured-logo img');
    art.src = path(c.share?.image || c.logo);
    logo.src = path(c.iconLogo || c.logo);
    art.alt = logo.alt = c.name;
    const [view, support] = card.querySelectorAll('.bp-featured-actions a');
    view.href = profile(c);
    support.href = 'swapper/swap/swap-card.html?community=' + encodeURIComponent(c.id);
  }
  setSpotlight(byId.get(SPOTLIGHT_ID) || communities[0]);

  const dock = document.querySelector('.bp-community-dock');
  const track = dock.querySelector('.bp-leaders');
  const controls = dock.querySelector('.bp-leader-controls');
  const toggle = controls.querySelector('[data-rotate]');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const small = matchMedia('(max-width:760px)');
  const count = dock.querySelector('.bp-dock-title small');
  let rotating = !motion.matches;
  let inView = false;
  let interval;

  function move(direction) {
    const width = track.clientWidth;
    const end = track.scrollWidth - width;
    const next = direction > 0
      ? (track.scrollLeft >= end - 2 ? 0 : track.scrollLeft + width)
      : (track.scrollLeft <= 2 ? end : track.scrollLeft - width);
    track.scrollTo({left:next, behavior:motion.matches ? 'instant' : 'smooth'});
  }
  function refreshRotation() {
    clearInterval(interval);
    controls.hidden = !small.matches || track.children.length <= 3;
    toggle.classList.toggle('is-paused', !rotating);
    toggle.setAttribute('aria-label', rotating ? 'Pause community rotation' : 'Start community rotation');
    if (!controls.hidden && rotating && inView && !document.hidden) {
      interval = setInterval(() => move(1), 5500);
    }
  }
  function pause() {
    rotating = false;
    refreshRotation();
  }
  toggle.addEventListener('click', () => { rotating = !rotating; refreshRotation(); });
  controls.querySelectorAll('[data-step]').forEach(button => {
    button.addEventListener('click', () => { pause(); move(Number(button.dataset.step)); });
  });
  for (const action of ['pointerdown','focusin','wheel']) track.addEventListener(action, pause, {passive:true});
  function listen(query, callback) {
    if (query.addEventListener) query.addEventListener('change', callback);
    else query.addListener(callback);
  }
  listen(motion, () => { rotating = !motion.matches; refreshRotation(); });
  listen(small, refreshRotation);
  document.addEventListener('visibilitychange', refreshRotation);
  if ('IntersectionObserver' in window) new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    refreshRotation();
  }).observe(track);
  else inView = true;

  function render(list, ranked) {
    const template = track.firstElementChild;
    const cards = list.slice(0,6).map(c => {
      const link = template.cloneNode(true);
      link.href = profile(c);
      link.title = c.name;
      link.querySelector('img').loading = 'eager';
      link.querySelector('img').src = path(c.iconLogo || c.logo);
      link.querySelector('span').textContent = c.name;
      return link;
    });
    if (!cards.length) return;
    track.replaceChildren(...cards);
    count.textContent = ranked ? 'Top ' + cards.length + ' by volume' : communities.length + ' listed communities';
    refreshRotation();
  }
  async function loadLeaders() {
    try {
      const response = await fetch('/api/volume/stats/leaderboard-sol');
      if (!response.ok) throw new Error('Leaderboard unavailable');
      const {leaderboard} = await response.json();
      const leaders = new Set();
      leaderboard.slice().sort((a,b) => Number(b.totalSolLamports) - Number(a.totalSolLamports))
        .forEach(row => {
          const c = byId.get(row.communityId);
          if (c) leaders.add(c);
        });
      if (leaders.size) return render([...leaders], true);
    } catch { /* The directory still works if the ranking feed is offline. */ }
    render(communities, false);
  }
  loadLeaders();
})();
