// Use the same fee and settings controls in both Solana swap modes.
(function () {
  'use strict';

  function bindFeeControl() {
    var fee = document.getElementById('feeInput');
    var output = document.querySelector('.swap-support-fee-row [role=spinbutton]');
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

  function bindToggle(control, panel, openClass) {
    if (!control || !panel) return;
    control.tabIndex = 0;
    control.setAttribute('role', 'button');
    if (control.id === 'communitySelector') control.setAttribute('aria-controls', panel.id);
    function sync() {
      control.setAttribute('aria-expanded', String(panel.classList.contains(openClass)));
    }
    new MutationObserver(sync).observe(panel, { attributes: true, attributeFilter: ['class'] });
    sync();
    control.addEventListener('keydown', event => {
      if (event.target !== control || !['Enter', ' '].includes(event.key)) return;
      event.preventDefault();
      control.click();
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    bindFeeControl();
    const settings = document.getElementById('constraintsContainer');
    const header = settings.querySelector('.constraints-header,.asw-params-head');
    bindToggle(header, settings, 'expanded');
    bindToggle(document.getElementById('communitySelector'), document.getElementById('communityDropdown'), 'open');

    // Move the existing control, keeping one fee input, its listeners and the desktop order.
    const stat = document.querySelector('.swap-support-panel .swap-support-stat');
    if (stat) {
      const slot = document.createComment('desktop fee');
      stat.before(slot);
      const stacked = matchMedia('(max-width: 950px)');
      function positionFee() {
        if (stacked.matches) settings.parentNode.before(stat);
        else slot.after(stat);
      }
      stacked.addEventListener('change', positionFee);
      positionFee();
    }
  });
})();
