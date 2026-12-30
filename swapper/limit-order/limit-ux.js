/* Presentation-only enhancements; trading and wallet logic remain in the original bundle. */
(function(){
 function ready(){
  const advanced=document.getElementById('advancedHeader');
  if(advanced){
   const panel = advanced.closest('.advanced-section');
   const sync = () => advanced.setAttribute('aria-expanded', String(panel.classList.contains('expanded')));
   if (panel) {
     new MutationObserver(sync).observe(panel, {attributes:true, attributeFilter:['class']});
     sync();
   }
   advanced.addEventListener('keydown',function(event){
    if(event.key==='Enter'||event.key===' '){event.preventDefault();advanced.click();}
   });
  }
  const active=document.getElementById('activeTab');
  const history=document.getElementById('historyTab');
  function syncTabs(){
   if(active)active.setAttribute('aria-pressed',String(active.classList.contains('active')));
   if(history)history.setAttribute('aria-pressed',String(history.classList.contains('active')));
  }
  if(active)active.addEventListener('click',syncTabs);
  if(history)history.addEventListener('click',syncTabs);
  syncTabs();
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',ready);
 else ready();
})();
document.addEventListener('DOMContentLoaded', () => {
  const heading = document.querySelector('.tool-experience-heading');
  if (heading && !document.querySelector('.limit-flow')) {
    const description = heading.querySelector('p');
    if (description) description.textContent = 'Set a target price on Solana and let the order remain active until it fills, expires, or you cancel it.';
    heading.insertAdjacentHTML('afterend', `<section class="limit-flow" aria-label="How limit orders work"><div><b>01</b><strong>Choose Tokens</strong><span>Select what to sell and receive.</span></div><div><b>02</b><strong>Set Your Price</strong><span>Define the rate that triggers the order.</span></div><div><b>03</b><strong>Review Order</strong><span>Check amounts and your platform fee.</span></div><div><b>04</b><strong>Track or Cancel</strong><span>Manage it from Active and History.</span></div></section><aside class="limit-platform-note"><span>LIMIT ORDER FEE ROUTING</span><strong>The platform fee defaults to 1%.</strong><p>Adjust it from 1% to 10% in Advanced Settings. Limit Orders do not currently support community fee routing. Community support remains available through Swap, AutoSwap, and EVM Swap.</p></aside>`);
  }

  const feeInput = document.querySelector('#feePercentInput');
  // Validate before the bundle reads the fee for its preview and order estimate.
  if (!feeInput) return;
  feeInput.addEventListener('input', event => {
    if (feeInput.value === '') {
      // Allow clearing while typing. The bundle otherwise writes 0 back immediately.
      event.stopImmediatePropagation();
      return;
    }
    if (feeInput.validity.rangeUnderflow) feeInput.value = feeInput.min;
    if (feeInput.validity.rangeOverflow) feeInput.value = feeInput.max;
  }, true);
  feeInput.addEventListener('blur', () => {
    if (!feeInput.value) {
      feeInput.value = feeInput.defaultValue;
      feeInput.dispatchEvent(new Event('input', { bubbles: true }));
    }
  });
});
