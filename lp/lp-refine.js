(function () {
  'use strict';

  function buildStatusSection() {
    var hero = document.querySelector('.lp-hero');
    if (!hero || document.querySelector('.lp-system-status')) return;
    if (window.AquaVaultsDesignPreview) {
      document.querySelector('#lpWalletPositionsCard .lp-card-subtitle').textContent =
        'Demo positions and sample fees. You can preview the split here. Saving settings and signing claims are disabled in this preview.';
    }
    hero.insertAdjacentHTML('afterend', `
      <section class="lp-system-status" aria-label="Liquidity system status">
        <div><span>POOL DIRECTORY</span><strong>Find a pool</strong><p>Explore Community and Routing Pools or search Meteora. Check technical support for each pool.</p></div>
        <div><span>MY POSITIONS</span><strong>Review claimable fees</strong><p>View your positions, configure community support and approve eligible fee claims in your wallet.</p></div>
        <div><span>POOL SOURCE</span><strong>Meteora DAMM v2</strong><p>AquaVaults adds community designation and support routing around Meteora.</p></div>
      </section>
      <section class="lp-meaning-strip" aria-label="Pool directory meanings">
        <div><b>Community Pools</b><span>Officially submitted by a listed community and approved for display.</span></div>
        <div><b>Routing Pools</b><span>Pools users have requested for AquaVaults community fee routing.</span></div>
        <div><b>AquaVaults Supported</b><span>Eligible positions can claim fees and route a chosen share to a community.</span></div>
      </section>`);
  }

  // The existing grid handles toggles in capture phase. Preserve the reader's
  // place when that handler moves the active card onto its own row.
  document.addEventListener('click', function (event) {
    var card = event.target.closest('.lp-grid > .lp-expandable-card');
    if (!card) return;
    var expanded = card.classList.contains('is-expanded');
    requestAnimationFrame(function () {
      if (!card.isConnected || expanded === card.classList.contains('is-expanded')) return;
      var rect = card.getBoundingClientRect();
      var header = document.querySelector('.app-header');
      var top = Math.max(16, (header ? header.getBoundingClientRect().bottom : 0) + 16);
      if (rect.top < top || rect.bottom > window.innerHeight - 24) {
        window.scrollBy({ top: rect.top - top, behavior: 'instant' });
      }
    });
  }, true);

  document.addEventListener('DOMContentLoaded', buildStatusSection);
})();
