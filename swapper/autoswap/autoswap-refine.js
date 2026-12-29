(function () {
  'use strict';
  document.addEventListener('DOMContentLoaded', () => {
    const selected = document.getElementById('communitySelected');
    const name = document.getElementById('autoswapSupportName');
    const logo = document.getElementById('autoswapSupportLogo');
    function syncSummary() {
      const source = selected.querySelector('.community-selected-logo')?.src;
      logo.hidden = !source;
      if (source && logo.src !== source) logo.src = source;
      name.textContent = selected.querySelector('.community-selected-name')?.textContent.trim() || 'Choose a community';
    }
    new MutationObserver(syncSummary).observe(selected, { childList: true, subtree: true, characterData: true, attributeFilter: ['src'] });
    syncSummary();
  });
})();
