(function () {
  'use strict';
  document.addEventListener('DOMContentLoaded', () => {
    const selected = document.getElementById('communitySelected');
    const name = document.getElementById('autoswapSupportName');
    function syncSummary() {
      name.textContent = selected.querySelector('.community-selected-name')?.textContent.trim() || 'Choose a community';
    }
    new MutationObserver(syncSummary).observe(selected, { childList: true, subtree: true, characterData: true });
    syncSummary();
  });
})();
