/* Informational AutoSwap setup summary. Does not modify or submit trading instructions. */
(function(){
'use strict';
function setup(){
 const target=document.getElementById('panelAuto');if(!target||document.getElementById('avAutoGuide'))return;
 const guide=document.createElement('section');guide.id='avAutoGuide';guide.className='av-auto-guide';guide.setAttribute('aria-label','AutoSwap setup overview');
 guide.innerHTML='<details class="av-auto-review"><summary>Review my current setup <span aria-hidden="true">⌄</span></summary><div class="av-auto-review-body"><p id="avAutoReviewSummary" role="status" aria-live="polite"></p><p class="av-auto-disclaimer">This is a setup summary, not a transaction quote or confirmation. Actual execution, fees, token availability and wallet approval are governed by the existing AutoSwap controls.</p><button type="button" id="avAutoReviewSettings">Go to Swap Settings</button></div></details>';
 target.insertAdjacentElement('afterbegin',guide);
 const get=id=>document.getElementById(id);
 function update(){
  const token=id=>{const e=get(id);return e?.selectedOptions?.[0]?.textContent?.trim()||'Not selected'};
  const count=Number(get('swapCount')?.value),wait=Number(get('waitTime')?.value),amount=Number(get('pair1Amount')?.value);
  const community=get('communitySelected')?.querySelector('.community-selected-name')?.textContent.trim()||'Not selected';
  const fee=get('feeInput')?.value;
  const enabled = id => get(id).classList.contains('active');
  const useWait = enabled('randomWaitToggle');
  const useAmount = enabled('randomAmountToggle');
  const usePairs = enabled('randomPairsToggle');
  // The existing engine falls back to the field default when a zero delay or
  // zero global random bound is supplied. Show that effective value explicitly.
  const chosen = id => {
    const input = get(id);
    return input.valueAsNumber === 0 ? Number(input.defaultValue) : input.valueAsNumber;
  };
  const range = (min,max) => {
    const low=chosen(min), high=chosen(max);
    return low>=0 && high>0 && high>=low ? low+'–'+high : 'Check range';
  };
  const delay = useWait ? range('minWaitTime','maxWaitTime') : get('waitTime').value === '' || wait < 0 ? 'Not set' : String(chosen('waitTime'));
  const value = useAmount ? range('minRandomAmount','maxRandomAmount') : amount>0 ? String(amount) : 'Not set';
  const lines = ['Community: '+community,'Pair: '+token('pair1From')+' → '+token('pair1To'),
    (useAmount?'Random amount: ':'Amount per swap: ')+value,'Planned swaps: '+(count>=1?count:'Not set'),
    (useWait?'Random wait: ':'Delay after swap: ')+delay+(/^\d/.test(delay)?' sec':''),
    'Selected platform fee: '+(fee!==undefined?fee+'%':'Check settings')];
  const options = [];
  const bounds = useWait ? ['minWaitTime','maxWaitTime'] : ['waitTime'];
  if (useAmount) bounds.push('minRandomAmount','maxRandomAmount');
  if (bounds.some(id => get(id).valueAsNumber===0)) lines.push('Zero values in the wait or amount range use the defaults shown above.');
  if (get('flipFlopToggle').checked) options.push('Flip-Flop');
  if (usePairs) {
    options.push('Random pairs');
    for (const i of [2,3]) {
      const id = 'pair'+i;
      const from=get(id+'From').value, to=get(id+'To').value;
      if (!from || !to || from===to) continue;
      const amount = get(id+'Random').checked ? range(id+'Min',id+'Max') : get(id+'Amount').value;
      lines.push('Pair '+i+': '+token(id+'From')+' → '+token(id+'To')+' · '+(amount||'Not set'));
    }
  }
  if(options.length)lines.push('Enabled options: '+options.join(', '));
  const valid = Number.isInteger(count) && count>=1 && count<=Number(get('swapCount').max)
    && !lines.some(line=>/Not set|Check range/.test(line)) && get('pair1From').value!==get('pair1To').value;
  lines.push(valid?'Review all settings and wallet prompts before starting.':'Some required inputs are missing or invalid. Check the form before starting.');
  const p=get('avAutoReviewSummary');if(p)p.textContent=lines.join('\n');
 }
 guide.addEventListener('click',event=>{
  if (!event.target.closest('#avAutoReviewSettings')) return;
  const panel=get('constraintsContainer');
  const button=panel?.querySelector('.asw-params-head');
  if (!button) return;
  if (!panel.classList.contains('expanded')) button.click();
  button.focus({preventScroll:true});
  panel.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'center'});
 });
 for (const id of ['randomWaitToggle','randomAmountToggle','randomPairsToggle']) {
  const panel=get(id), button=panel.querySelector('.asw-toggle-header');
  button.tabIndex=0;
  button.setAttribute('role','switch');
  function sync(){
   button.setAttribute('aria-checked',String(panel.classList.contains('active')));
   update();
  }
  button.addEventListener('keydown',event=>{
   if (event.key==='Enter'||event.key===' ') { event.preventDefault(); button.click(); }
  });
  new MutationObserver(sync).observe(panel,{attributes:true,attributeFilter:['class']});
  sync();
 }
 guide.querySelector('details').addEventListener('toggle',update);
 document.addEventListener('input',update);
 document.addEventListener('change',update);
 const community=get('communitySelected');if(community)new MutationObserver(update).observe(community,{childList:true,subtree:true,characterData:true});
 const preview=get('feePreview');if(preview)new MutationObserver(update).observe(preview,{childList:true,subtree:true,characterData:true});
 update();
}
document.addEventListener('DOMContentLoaded',setup);
})();
