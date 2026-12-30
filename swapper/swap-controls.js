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
    if (control.matches('.community-selector')) control.setAttribute('aria-controls', panel.id);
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

  // Keep existing click handlers in charge of selecting a supported community.
  function bindCommunityKeys(control, panel) {
    if (!control || !panel) return;
    const items = () => Array.from(panel.querySelectorAll('.community-dropdown-item:not(.community-dropdown-item-disabled)'));
    function markOptions() {
      for (const item of panel.querySelectorAll('.community-dropdown-item')) {
        item.tabIndex = -1;
        item.setAttribute('role', 'button');
        item.setAttribute('aria-disabled', String(item.classList.contains('community-dropdown-item-disabled')));
      }
    }
    markOptions();
    new MutationObserver(markOptions).observe(panel,{childList:true});
    const container = control.closest('.community-selector-container');
    if (!container) return;
    container.addEventListener('keydown', event => {
      const row = event.target.closest('.community-dropdown-item');
      if (!row && event.target !== control) return;
      const open = panel.classList.contains('open');
      const key = event.key;
      if (key === 'Escape' && open) {
        event.preventDefault();
        control.click();
        control.focus({preventScroll:true});
      } else if (row && ['Enter',' '].includes(key)) {
        event.preventDefault();
        row.click();
        control.focus({preventScroll:true});
      } else if (['ArrowDown','ArrowUp','Home','End'].includes(key)) {
        event.preventDefault();
        if (!open) control.click();
        const options = items();
        if (!options.length) return;
        const start = options.indexOf(row);
        const next = key === 'Home' ? 0 : key === 'End' ? options.length - 1 :
          key === 'ArrowDown' ? (start + 1) % options.length : start <= 0 ? options.length - 1 : start - 1;
        options[next].focus({preventScroll:true});
        options[next].scrollIntoView({block:'nearest'});
      }
    });
    container.addEventListener('focusout', event => {
      if (event.relatedTarget && !container.contains(event.relatedTarget) && panel.classList.contains('open')) control.click();
    });
  }

  function bindShareKeys(dialog) {
    if (!dialog) return;
    dialog.setAttribute('role','dialog');
    dialog.setAttribute('aria-modal','true');
    dialog.setAttribute('aria-label','Share link');
    const close = dialog.querySelector('.token-picker-close');
    close?.setAttribute('aria-label','Close share link');
    let opener;
    document.addEventListener('click', event => {
      const button = event.target.closest('button[onclick*="open"][onclick*="ShareModal"]');
      if (button) opener = button;
    },true);
    new MutationObserver(() => {
      if (dialog.style.display === 'none' && opener) {
        opener.focus({preventScroll:true});
        opener = null;
      }
    }).observe(dialog, {attributes:true,attributeFilter:['style']});
    dialog.addEventListener('keydown', event => {
      if (event.key === 'Escape') close?.click();
      if (event.key !== 'Tab') return;
      const controls = [...dialog.querySelectorAll('button:enabled,textarea:enabled')].filter(el => el.offsetWidth);
      const first = controls[0], last = controls[controls.length - 1];
      if (event.target === (event.shiftKey ? first : last)) {
        event.preventDefault();
        (event.shiftKey ? last : first).focus();
      }
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    bindFeeControl();
    const settings = document.getElementById('constraintsContainer') || document.getElementById('evmConstraintsContainer');
    const selector = document.querySelector('.community-selector');
    const dropdown = document.querySelector('.community-dropdown');
    bindShareKeys(document.querySelector('#shareLinkOverlay, #evmShareLinkOverlay'));
    const header = settings.querySelector('.constraints-header,.asw-params-head');
    bindToggle(header, settings, 'expanded');
    bindToggle(selector, dropdown, 'open');
    bindCommunityKeys(selector, dropdown);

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
