(function () {
  'use strict';

  function buildStatusSection() {
    var hero = document.querySelector('.lp-hero');
    if (!hero || document.querySelector('.lp-system-status')) return;
    hero.insertAdjacentHTML('afterend', `
      <section class="lp-system-status" aria-label="Liquidity system status">
        <div><span>SYSTEM STATUS</span><strong>Active development</strong><p>Pool discovery and fee-routing tools are being completed in phases.</p></div>
        <div><span>YOUR CUSTODY</span><strong>Your position stays in your wallet</strong><p>Opening, claiming and closing always require wallet approval.</p></div>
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
