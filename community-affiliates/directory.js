(function () {
  var selectedId = '';
  var viewMode = 'leaderboard';
  var currentPage = 1;
  var pages = document.getElementById('bpCommunityPages');
  function resetPages() {
    currentPage = 1;
    renderRows();
  }
  function renderNavigation(total, start, size, count) {
    document.getElementById('bpCommunityCount').textContent = total
      ? start + 1 + '–' + Math.min(start + size, total) + ' of ' + total
      : 'No communities found';
    pages.hidden = count < 2;
    pages.replaceChildren();
    if (count < 2) return;
    function button(number, label) {
      var item = document.createElement('button');
      item.type = 'button';
      item.dataset.page = number;
      item.textContent = label || number;
      item.disabled = number < 1 || number > count;
      item.setAttribute(
        'aria-label',
        label === '‹' ? 'Previous page' : label === '›' ? 'Next page' : 'Page ' + number,
      );
      if (!label && number === currentPage) item.setAttribute('aria-current', 'page');
      pages.appendChild(item);
    }
    button(currentPage - 1, '‹');
    for (var i = 1; i <= count; i++) {
      if (count > 5 && i !== 1 && i !== count && Math.abs(i - currentPage) > 1) {
        if (i === 2 || i === currentPage + 2) pages.append('…');
        continue;
      }
      button(i);
    }
    button(currentPage + 1, '›');
  }
  pages.addEventListener('click', function (event) {
    var item = event.target.closest('button[data-page]');
    if (!item || item.disabled || Number(item.dataset.page) === currentPage) return;
    currentPage = Number(item.dataset.page);
    renderRows();
    var table = document.querySelector('.community-table-card');
    table.focus({ preventScroll: true });
    table.scrollIntoView({ block: 'start' });
  });
  var publicBadges = {};
  const metrics = Object.create(null);
  const sort = document.getElementById('bpCommunitySort');
  const filter = document.getElementById('bpCommunityFilter');
  const listingOrder = document.getElementById('bpListingOrder');
  let newestFirst = false;
  const metricLabels = {
    totalSolLamports: 'Volume',
    verifiedSupporters: 'Supporters',
    monthlyLoyaltyUsers: 'Monthly loyalty',
  };

  // Add a type here, then use its key in the community's types array.
  const types = {
    meme: 'Meme Tokens',
    utility: 'Utility Tokens',
    social: 'Community/Social Tokens',
    nft: 'NFTs',
    gaming: 'Gaming',
    platform: 'Platforms',
  };
  // Preview assignments only. Registry metadata takes precedence when available.
  const previewTypes = {
    demplar: ['gaming', 'nft'],
    randycoin: ['utility'],
    swampai: ['platform', 'utility'],
    fatmemes: ['platform', 'social'],
    pokeahoe: ['meme'],
    lazypos: ['social'],
    tazomania: ['nft'],
    derpydave: ['meme'],
    sirnasty: ['social'],
    pissin: ['utility'],
    toez: ['meme'],
    aisocket: ['utility'],
    dnc: ['utility'],
    gorba: ['gaming', 'nft'],
    shork: ['meme'],
    bawlsonu: ['social'],
    ufocoin: ['meme'],
    stupidmfs: ['nft', 'social'],
    touchgrass: ['social'],
    pond0x: ['platform'],
  };
  for (const [key, label] of Object.entries(types)) filter.add(new Option(label, key));
  function typeKeys(c) {
    if (Array.isArray(c.types)) return c.types;
    if (c.type) return [c.type];
    return window.AquaVaultsDesignMock ? previewTypes[c.id] || [] : [];
  }
  function valueFor(c, metric) {
    const value = metrics[c.id]?.[metric];
    if (value == null || value === '' || !Number.isFinite(Number(value)) || Number(value) < 0)
      return null;
    return Number(value);
  }
  function displayValue(value, metric) {
    if (value == null) return '—';
    return metric === 'totalSolLamports'
      ? (value / 1e9).toLocaleString(undefined, { maximumFractionDigits: 2 }) + ' SOL'
      : value.toLocaleString();
  }
  const favoritesKey = 'av-preview-community-favorites';
  const favoriteButton = document.getElementById('bpFavoriteBtn');
  const favoriteStatus = document.createElement('div');
  favoriteStatus.id = 'bpFavoriteStatus';
  favoriteStatus.setAttribute('role', 'status');
  document.getElementById('bpCommunityName').before(favoriteStatus);
  function loadFavorites() {
    try {
      const saved = JSON.parse(localStorage.getItem(favoritesKey) || '[]');
      return new Set(Array.isArray(saved) ? saved.filter(id => typeof id === 'string') : []);
    } catch { return new Set(); }
  }
  let favorites = loadFavorites();
  function updateFavorite(message = '') {
    const saved = favorites.has(selectedId);
    favoriteButton.textContent = saved ? '♥' : '♡';
    favoriteButton.setAttribute('aria-pressed', String(saved));
    favoriteButton.title = saved ? 'Remove from favorites' : 'Save to favorites';
    favoriteStatus.textContent = message;
  }
  function previewPath(path) {
    if (!path) return '';
    if (/^https?:\/\//i.test(path)) return path;
    return '../' + String(path).replace(/^\/+/, '');
  }
  function communities() {
    return window.CommunityRegistry
      ? window.CommunityRegistry.getAll().filter(function (c) {
          return c.id !== 'aquavaults' && !c.internalOnly;
        })
      : [];
  }
  function shareImage(c) {
    return c && c.share && c.share.image ? c.share.image : '';
  }
  function renderRows() {
    const host = document.getElementById('bpCommunityRows');
    const q = document.getElementById('bpCommunitySearch').value.trim().toLowerCase();
    const ranking = viewMode === 'leaderboard';
    const metric = ranking ? sort.value : 'totalSolLamports';
    document.getElementById('bpCommunityMetric').textContent = metricLabels[metric];
    const ordered = communities();
    if (ranking) {
      ordered.sort((a, b) => (valueFor(b, metric) ?? -1) - (valueFor(a, metric) ?? -1));
    } else {
      // The preview registry is oldest first. Use ISO listing dates when fully populated.
      if (ordered.every(c => Number.isFinite(Date.parse(c.listedAt)))) {
        ordered.sort((a, b) => Date.parse(a.listedAt) - Date.parse(b.listedAt));
      }
      if (newestFirst) ordered.reverse();
    }
    const list = ordered
      .map((community, index) => ({ community, position: index + 1 }))
      .filter(
        ({ community: c }) =>
          c.name.toLowerCase().includes(q) &&
          (ranking || filter.value === 'all' || typeKeys(c).includes(filter.value)),
      );
    var size = viewMode === 'leaderboard' ? 10 : 20;
    var count = Math.max(1, Math.ceil(list.length / size));
    currentPage = Math.min(count, currentPage);
    var start = (currentPage - 1) * size;
    renderNavigation(list.length, start, size, count);
    host.innerHTML = '';
    list.slice(start, start + size).forEach(({ community: c, position }) => {
      const row = document.createElement('button');
      row.type = 'button';
      row.className = 'community-table-row' + (c.id === selectedId ? ' selected' : '');
      row.dataset.communityId = c.id;
      const labels = (publicBadges[c.id] || []).map((b) => b?.label).filter(Boolean);
      const category = typeKeys(c)
        .map((key) => types[key])
        .filter(Boolean)
        .join(' · ');
      const context = [favorites.has(c.id) && 'Favorite', !ranking && category]
        .filter(Boolean).join(' · ') || labels[0] || (ranking ? 'View community' : 'Listed community');
      const value = valueFor(c, metric);
      row.innerHTML =
        '<span class="community-cell-identity"><img alt="" loading="lazy"><span><b></b><small></small></span></span><span class="community-data"></span>';
      if (ranking) {
        const rank = document.createElement('span');
        rank.className = 'community-rank';
        rank.textContent = value == null ? '—' : position;
        row.prepend(rank);
      }
      row.querySelector('img').src = previewPath(c.iconLogo || c.logo);
      row.querySelector('b').textContent = c.name;
      row.querySelector('small').textContent = context;
      const cell = row.querySelector('.community-data');
      cell.dataset.metric = metric === 'totalSolLamports' ? 'volume' : metric;
      cell.textContent = displayValue(value, metric);
      row.addEventListener('click', function () {
        selectCommunity(c.id);
      });
      host.appendChild(row);
    });
  }
  function selectCommunity(id) {
    const c = window.CommunityRegistry?.getAll().find(x => x.id === id && !x.internalOnly);
    if (!c) return;
    selectedId = id;
    var cover = document.getElementById('bpCommunityCover');
    var art = shareImage(c);
    cover.style.backgroundImage = art
      ? 'linear-gradient(180deg,rgba(2,12,23,.02),rgba(2,12,23,.76)),url("' + previewPath(art) + '")'
      : 'linear-gradient(180deg,rgba(2,12,23,.05),rgba(2,12,23,.82)),url("' +
        previewPath('/assets/redesign/community-environment.png') +
        '")';
    document.getElementById('bpCommunityLogo').src = previewPath(c.iconLogo || c.logo);
    document.getElementById('bpCommunityLogo').alt = c.name;
    document.getElementById('bpCommunityName').textContent = c.name;
    document.getElementById('bpCommunityDescription').textContent = c.description;
    var signals = document.getElementById('bpCommunitySignals');
    signals.innerHTML = '';
    var badges = publicBadges[c.id] || [];
    if (!badges.length) badges = [{ label: 'Listed Community' }];
    badges.forEach(function (b) {
      var span = document.createElement('span');
      span.textContent = String(b.label || 'Listed Community');
      signals.appendChild(span);
    });
    document.getElementById('bpCommunitySupport').href =
      '../swapper/swap/swap-card.html?community=' + encodeURIComponent(c.id);
    var site = document.getElementById('bpCommunityWebsite');
    site.href = c.website || c.nftUrl || '#';
    site.style.display = c.website || c.nftUrl ? 'inline-flex' : 'none';
    updateFavorite();
    var socials = document.getElementById('bpCommunitySocials');
    socials.innerHTML = '';
    [
      ['twitter', 'X / Twitter'],
      ['telegram', 'Telegram'],
      ['discord', 'Discord'],
      ['reddit', 'Reddit'],
    ].forEach(function (x) {
      if (c.socials && c.socials[x[0]]) {
        var a = document.createElement('a');
        a.href = c.socials[x[0]];
        a.target = '_blank';
        a.rel = 'noopener';
        a.textContent = x[1] + ' ↗';
        a.title = x[0];
        socials.appendChild(a);
      }
    });
    var panel = document.getElementById('bpCommunityProfile'),
      backdrop = document.getElementById('bpCommunityBackdrop');
    const opening = !panel.classList.contains('is-open');
    panel.classList.add('is-open');
    panel.setAttribute('aria-hidden', 'false');
    backdrop.classList.add('is-open');
    document.body.classList.add('community-preview-open');
    if (opening) {
      panel.scrollTop = 0;
      const closeButton = document.getElementById('bpCommunityClose');
      closeButton.focus({preventScroll:true});
    }
    renderRows();
  }
  function closeCommunity() {
    var panel = document.getElementById('bpCommunityProfile'),
      backdrop = document.getElementById('bpCommunityBackdrop');
    if (!panel.classList.contains('is-open')) return;
    panel.classList.remove('is-open');
    panel.setAttribute('aria-hidden', 'true');
    backdrop.classList.remove('is-open');
    document.body.classList.remove('community-preview-open');
    const origin = document.querySelector('#bpCommunityRows .selected') || document.getElementById('bpCommunitySearch');
    origin.focus({preventScroll:true});
  }
  document.getElementById('bpCommunityClose').addEventListener('click', closeCommunity);
  document.getElementById('bpCommunityBackdrop').addEventListener('click', closeCommunity);
  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape') closeCommunity();
    if (event.key !== 'Tab' || !document.body.classList.contains('community-preview-open')) return;
    const focusable = [...document.querySelectorAll('#bpCommunityProfile :is(a[href],button:enabled)')]
      .filter(element => element.offsetWidth);
    const first = focusable[0], last = focusable[focusable.length - 1];
    if (document.activeElement === (event.shiftKey ? first : last)) {
      event.preventDefault();
      (event.shiftKey ? last : first).focus();
    }
  });
  document.getElementById('bpCommunitySearch').addEventListener('input', resetPages);
  filter.addEventListener('change', resetPages);
  sort.addEventListener('change', resetPages);
  const orderButtons = listingOrder.querySelectorAll('button[data-order]');
  for (const button of orderButtons) {
    button.addEventListener('click', () => {
      newestFirst = button.dataset.order === 'newest';
      for (const option of orderButtons) option.setAttribute('aria-pressed', String(option === button));
      resetPages();
    });
  }
  const tabs = document.querySelectorAll('[data-community-view]');
  function setView(mode) {
    viewMode = mode;
    const ranking = mode === 'leaderboard';
    sort.hidden = !ranking;
    filter.hidden = ranking;
    listingOrder.hidden = ranking;
    document.querySelector('.community-table-card').classList.toggle('listing-view', !ranking);
    const note = document.querySelector('.community-order-note');
    const preview = Boolean(window.AquaVaultsDesignMock);
    note.querySelector('strong').textContent = ranking
      ? (preview ? 'Sample rankings' : 'Leaderboard')
      : (preview ? 'Sample categories' : 'Directory');
    note.querySelector('span').textContent = ranking
      ? 'Ranked from highest to lowest. Search by name to find a community’s rank.'
      : 'Sorted by listing date. Filter by type or search by name.';
    for (const tab of tabs) {
      const active = tab.dataset.communityView === mode;
      tab.classList.toggle('active', active);
      tab.setAttribute('aria-pressed', String(active));
    }
    resetPages();
  }
  for (const tab of tabs) tab.addEventListener('click', () => setView(tab.dataset.communityView));
  favoriteButton.addEventListener('click', function () {
    favorites = loadFavorites();
    const next = new Set(favorites);
    if (next.has(selectedId)) next.delete(selectedId);
    else if (next.size >= 10) {
      updateFavorite('Your 10 favorites are full. Remove one in My Communities first.');
      return;
    } else next.add(selectedId);
    try {
      localStorage.setItem(favoritesKey, JSON.stringify([...next]));
    } catch {
      updateFavorite('Could not save favorites. Allow storage in this browser and try again.');
      return;
    }
    favorites = next;
    updateFavorite(next.has(selectedId) ? 'Saved to My Communities on this browser.' : 'Removed from My Communities.');
    renderRows();
  });
  function syncFavorites() {
    favorites = loadFavorites();
    updateFavorite();
    renderRows();
  }
  window.addEventListener('storage', e => {
    if (e.key === favoritesKey || e.key === null) syncFavorites();
  });
  window.addEventListener('pageshow', e => { if (e.persisted) syncFavorites(); });
  window.addEventListener('DOMContentLoaded', function () {
    var requested = new URLSearchParams(location.search).get('community');
    var initial =
      communities().find(function (c) {
        return c.id === requested;
      }) || communities()[0];
    if (initial) selectedId = initial.id;
    setView(viewMode);
    if (requested) selectCommunity(requested);
    fetch('/api/volume/stats/leaderboard-sol')
      .then(function (r) {
        return r.ok ? r.json() : null;
      })
      .then(function (data) {
        if (data?.previewOnly)
          document.getElementById('bpCommunitySource').textContent =
            'Preview only · Sample rankings and community types';
        ((data && data.leaderboard) || []).forEach(function (entry) {
          metrics[entry.communityId] = entry;
        });
        renderRows();
      })
      .catch(function () {});
    fetch('/api/program/public-badges')
      .then(function (r) {
        return r.ok ? r.json() : null;
      })
      .then(function (data) {
        if (!data || !data.badges_by_community) return;
        publicBadges = data.badges_by_community;
        renderRows();
      })
      .catch(function () {});
  });
})();
