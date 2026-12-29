(function () {
  'use strict';

  function bindCommunity() {
    var selected = document.getElementById('communitySelected');
    var selector = document.getElementById('communitySelector');
    var dropdown = document.getElementById('communityDropdown');
    var journey = document.getElementById('swapCommunityJourney');
    var change = document.getElementById('swapJourneyChange');
    var logo = document.getElementById('swapSupportLogo');
    var profile = document.getElementById('swapSupportCommunityLink');
    var incoming = new URL(location.href).searchParams.get('community');
    var fromCommunity = !!incoming && window.CommunityRegistry?.has(incoming);
    if (!selected || !selector || !dropdown) return;

    // Follow this tab's actual selector, including delayed and shared-link selections.
    function showCommunity() {
      var details = selected.querySelector('.community-selected-link');
      var name = selected.querySelector('.community-selected-name')?.textContent.trim();
      var image = selected.querySelector('.community-selected-logo');
      if (!name || !details) return;
      var id = details.dataset.community || details.hash?.replace(/^#community-/, '') ||
        (details.href && new URL(details.href).searchParams.get('community'));
      if (!window.CommunityRegistry?.has(id)) return;
      var url = new URL('../../community-affiliates/', location.href);
      var internal = !!window.CommunityRegistry.get(id)?.internalOnly;
      if (!internal) {
        url.searchParams.set('community', id);
        details.href = url.href;
      }
      profile.href = url.href;
      profile.textContent = internal ? 'Browse communities →' : 'View community →';
      if (image) logo.src = image.src;
      logo.alt = name;
      document.getElementById('swapSupportName').textContent = name;
      document.getElementById('swapJourneyName').textContent = name;
      journey.hidden = !fromCommunity;
      if (fromCommunity && id !== incoming) {
        var current = new URL(location.href);
        current.searchParams.set('community', id);
        history.replaceState(history.state, '', current);
        incoming = id;
      }
    }
    new MutationObserver(showCommunity).observe(selected, { childList: true, subtree: true });
    showCommunity();
    change.setAttribute('aria-controls', dropdown.id);
    function updateExpanded() {
      change.setAttribute('aria-expanded', String(dropdown.classList.contains('open')));
    }
    new MutationObserver(updateExpanded).observe(dropdown, { attributes: true, attributeFilter: ['class'] });
    updateExpanded();
    change.addEventListener('click', function (event) {
      // The document's outside-click handler would otherwise close the menu immediately.
      event.stopPropagation();
      if (!dropdown.classList.contains('open')) selector.click();
      selector.focus({ preventScroll: true });
      selector.scrollIntoView({ behavior: 'instant', block: 'center' });
    });
  }

  function placeRewardsBelowAction() {
    var button = document.getElementById('swapBtn');
    var rewards = document.getElementById('avRewardsDiscovery');
    if (button && rewards && button.nextElementSibling !== rewards) button.insertAdjacentElement('afterend', rewards);
  }

  document.addEventListener('DOMContentLoaded', function () {
    bindCommunity();
    placeRewardsBelowAction();
    var outcome = document.querySelector('.outcome-section');
    if (outcome) new MutationObserver(placeRewardsBelowAction).observe(outcome, { childList: true });
  });
})();
