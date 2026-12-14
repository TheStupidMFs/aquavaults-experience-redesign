(function () {
  'use strict';

  function bindFeeControl() {
    var fee = document.getElementById('feeInput');
    var output = document.getElementById('swapSupportFee');
    var preview = document.getElementById('feePreview');
    if (!fee || !output) return;
    function showFee() {
      output.textContent = Number.isFinite(fee.valueAsNumber) ? fee.valueAsNumber.toFixed(1) + '%' : '—';
      output.setAttribute('aria-valuenow', fee.value);
      output.setAttribute('aria-valuetext', output.textContent);
    }
    output.addEventListener('keydown', function (event) {
      if (event.key !== 'ArrowUp' && event.key !== 'ArrowDown') return;
      event.preventDefault();
      window.adjustFee(event.key === 'ArrowUp' ? 0.5 : -0.5);
    });
    // Only a deliberately focused percentage should capture the wheel.
    var lastWheel = -Infinity;
    output.addEventListener('wheel', function (event) {
      if (document.activeElement !== output || !event.deltaY || event.ctrlKey) return;
      event.preventDefault();
      if (event.timeStamp - lastWheel >= 160) window.adjustFee(event.deltaY < 0 ? 0.5 : -0.5);
      lastWheel = event.timeStamp;
    }, { passive: false });
    output.setAttribute('aria-live', 'polite');
    fee.addEventListener('input', showFee);
    fee.addEventListener('change', showFee);
    // The existing arrow and saved-setting handlers write the preview without an input event.
    if (preview) new MutationObserver(showFee).observe(preview, { childList: true, subtree: true, characterData: true });
    showFee();
  }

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
      var id = details.hash.replace(/^#community-/, '') || new URL(details.href).searchParams.get('community');
      if (!window.CommunityRegistry?.has(id)) return;
      var url = new URL('../../community-affiliates/', location.href);
      url.searchParams.set('community', id);
      details.href = profile.href = url.href;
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
    selector.tabIndex = -1;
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
    bindFeeControl();
    bindCommunity();
    placeRewardsBelowAction();
    var outcome = document.querySelector('.outcome-section');
    if (outcome) new MutationObserver(placeRewardsBelowAction).observe(outcome, { childList: true });
  });
})();
