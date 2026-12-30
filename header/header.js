function log(...e){const t=new Set(["info","success","silent-success","warning","error","pending"]);let n="info";e.length>1&&typeof e[e.length-1]=="string"&&t.has(e[e.length-1])&&(n=e.pop());const r=e.map(l=>typeof l=="string"?l:JSON.stringify(l)).join(" ");window.debugLog?window.debugLog(r,n):console.log(r)}function isEvmPage(){return document.body?.dataset?.walletMode==="evm"}window.AV_PAGE_LOAD_TIME=Date.now();function _reportWalletConnect(e,t,n,r){try{fetch("/api/observe",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({type:"wallet_connect",dim1:e||"",dim2:t,dim3:n||"",dim4:r||""}),keepalive:!0}).catch(()=>{})}catch{}}let connectionInProgress=!1,connectionTimeout=null,pendingRewardsWalletDisconnect=null;const REWARDS_DISCONNECT_INTENT_TTL_MS=15e3;function currentSolanaWalletAddress(){const e=window.AquaVaultsWallet;if(!e||e.connected!==!0)return null;if(e.publicKeyString)return String(e.publicKeyString);if(typeof e.publicKey=="string")return e.publicKey;if(e.publicKey&&typeof e.publicKey.toBase58=="function")try{return e.publicKey.toBase58()}catch{}const t=WalletState.get();return t.connected&&t.address?String(t.address):null}function newRewardsDisconnectId(){if(window.crypto&&typeof window.crypto.randomUUID=="function")return window.crypto.randomUUID();if(!window.crypto||typeof window.crypto.getRandomValues!="function")return null;const e=new Uint8Array(16);window.crypto.getRandomValues(e),e[6]=e[6]&15|64,e[8]=e[8]&63|128;const t=Array.from(e,n=>n.toString(16).padStart(2,"0"));return[t.slice(0,4).join(""),t.slice(4,6).join(""),t.slice(6,8).join(""),t.slice(8,10).join(""),t.slice(10,16).join("")].join("-")}function clearPendingRewardsWalletDisconnect(){pendingRewardsWalletDisconnect=null}function markPendingRewardsWalletDisconnect(){const e=currentSolanaWalletAddress(),t=newRewardsDisconnectId();return!e||!t?(clearPendingRewardsWalletDisconnect(),!1):(pendingRewardsWalletDisconnect={wallet:e,disconnectId:t,expiresAt:Date.now()+REWARDS_DISCONNECT_INTENT_TTL_MS},!0)}function consumePendingRewardsWalletDisconnect(){const e=pendingRewardsWalletDisconnect;return clearPendingRewardsWalletDisconnect(),!e||!e.wallet||!e.disconnectId||Date.now()>e.expiresAt?null:e}function postRewardsWalletDisconnect(e,t){if(!e)return;const n=Number(t)||0;try{fetch("/api/rewards/wallet-disconnect",{method:"POST",credentials:"same-origin",keepalive:!0,headers:{"Content-Type":"application/json",Accept:"application/json"},body:JSON.stringify({wallet:e.wallet,disconnect_id:e.disconnectId})}).then(r=>{r.ok||r.status===401||n===0&&r.status>=500&&setTimeout(()=>postRewardsWalletDisconnect(e,1),500)}).catch(()=>{n===0&&setTimeout(()=>postRewardsWalletDisconnect(e,1),500)})}catch{}}let accountHeaderWallet=null,accountHeaderAuthenticated=!1,accountHeaderRequestRevision=0,accountHeaderEventsBound=!1;function currentAccountHeaderWallet(){if(isEvmPage())return null;const e=window.AquaVaultsWallet;if(!e||e.connected!==!0)return null;try{const t=e.publicKeyString||(e.publicKey&&typeof e.publicKey.toBase58=="function"?e.publicKey.toBase58():null);return typeof t=="string"&&/^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(t)?t:null}catch{return null}}function ensureAccountHeaderStatusElement(){let e=document.getElementById("headerAccountStatus");if(e)return e;const t=document.querySelector(".header-right");if(!t)return null;e=document.createElement("a"),e.id="headerAccountStatus",e.className="header-account-status",e.href=window.AquaVaultsDesignMock?.path("/account/")||"/account/";const n=document.createElement("span");return n.id="headerAccountState",n.className="header-account-state",n.textContent="Sign In",e.appendChild(n),t.insertBefore(e,t.firstChild),e}function renderAccountHeaderStatus(){const e=ensureAccountHeaderStatusElement();if(!e)return;const t=!!(accountHeaderAuthenticated&&accountHeaderWallet&&currentAccountHeaderWallet()===accountHeaderWallet),n=t?"My Account":"Sign In";e.dataset.state=t?"authenticated":"cta",e.title=t?"Open your AquaVaults Account":"Sign in to AquaVaults Account",e.setAttribute("aria-label",n);const r=document.getElementById("headerAccountState");r&&(r.textContent=n)}function invalidateAccountHeaderStatus(){accountHeaderRequestRevision+=1,accountHeaderAuthenticated=!1,accountHeaderWallet=null,renderAccountHeaderStatus()}async function refreshAccountHeaderStatus(){if(!ensureAccountHeaderStatusElement())return;const e=currentAccountHeaderWallet(),t=++accountHeaderRequestRevision;if(accountHeaderWallet=e,accountHeaderAuthenticated=!1,renderAccountHeaderStatus(),!!e)try{const n=await fetch("/api/account/session",{method:"GET",credentials:"same-origin",cache:"no-store",headers:{Accept:"application/json"}}),r=await n.json();if(t!==accountHeaderRequestRevision||e!==currentAccountHeaderWallet())return;const l=r?.session?.expiresAt;accountHeaderAuthenticated=!!(n.ok&&r?.ok===!0&&r?.authenticated===!0&&r?.account?.wallet===e&&typeof l=="string"&&Date.parse(l)>Date.now()),renderAccountHeaderStatus()}catch{if(t!==accountHeaderRequestRevision||e!==currentAccountHeaderWallet())return;accountHeaderAuthenticated=!1,renderAccountHeaderStatus()}}function initAccountHeaderStatus(){ensureAccountHeaderStatusElement()&&(renderAccountHeaderStatus(),accountHeaderEventsBound||(accountHeaderEventsBound=!0,window.addEventListener("av:wallet",e=>{e?.detail?.connected!==!0||!e?.detail?.publicKey?invalidateAccountHeaderStatus():refreshAccountHeaderStatus()}),window.addEventListener("avAccountSessionChanged",()=>{refreshAccountHeaderStatus()}),window.addEventListener("avAccountViewInvalidated",()=>{invalidateAccountHeaderStatus(),refreshAccountHeaderStatus()}),document.addEventListener("visibilitychange",()=>{document.hidden||refreshAccountHeaderStatus()}),window.addEventListener("focus",()=>{refreshAccountHeaderStatus()})),refreshAccountHeaderStatus())}document.addEventListener("click",e=>{isEvmPage()||!e.isTrusted||!(e&&e.target&&typeof e.target.closest=="function"&&e.target.closest("#av-wallet button"))||window.AquaVaultsWallet&&window.AquaVaultsWallet.connected===!0&&markPendingRewardsWalletDisconnect()},!0);const WalletState={get:()=>{const e=localStorage.getItem("aquavaults_wallet");return e?JSON.parse(e):{connected:!1,address:null}},set:e=>{localStorage.setItem("aquavaults_wallet",JSON.stringify(e)),window.dispatchEvent(new CustomEvent("walletStateChanged",{detail:e}))},clear:()=>{localStorage.removeItem("aquavaults_wallet"),window.dispatchEvent(new CustomEvent("walletStateChanged",{detail:{connected:!1,address:null}}))}};function applyMobileHeaderLayout(){}function updateHeaderDisplay(){const e=document.getElementById("headerConnectBtn"),t=document.getElementById("headerWalletInfo"),n=document.getElementById("headerWalletAddress"),r=document.getElementById("headerWalletBalance");if(!e)return;const l=WalletState.get();l.connected&&l.address?(e.textContent="Disconnect",e.classList.add("connected"),t&&(t.style.display="flex",n&&(n.textContent=`${l.address.slice(0,4)}...${l.address.slice(-4)}`)),updateHeaderBalance()):(e.textContent="Connect Wallet",e.classList.remove("connected"),t&&(t.style.display="none"))}async function updateHeaderBalance(){const e=document.getElementById("headerWalletBalance");if(!(!e||!WalletState.get().connected))try{if(window.AquaVaultsSwapper&&typeof window.AquaVaultsSwapper.getBalance=="function"){const n=await window.AquaVaultsSwapper.getBalance("SOL");e.textContent=`${n.toFixed(4)} SOL`}}catch(n){log("Error updating header balance:",n)}}window.addEventListener("av:wallet",function(e){const{connected:t,publicKey:n}=e.detail||{};if(t&&n){if(connectionInProgress=!1,pendingRewardsWalletDisconnect&&pendingRewardsWalletDisconnect.wallet!==String(n)&&clearPendingRewardsWalletDisconnect(),connectionTimeout&&(clearTimeout(connectionTimeout),connectionTimeout=null),WalletState.set({connected:!0,address:n}),window.AquaVaultsSwapper&&window.AquaVaultsSwapper.setWalletConnected(n),updateHeaderDisplay(),window.dispatchEvent(new CustomEvent("walletStateChanged",{detail:{connected:!0,address:n}})),Date.now()-window.AV_PAGE_LOAD_TIME>2e3){log("Wallet connected: "+n.slice(0,4)+"..."+n.slice(-4),"silent-success");try{const l=(location.pathname.split("/")[1]||"home").toLowerCase();_reportWalletConnect("","solana",l,localStorage.getItem("selectedCommunity")||"")}catch{}}}else{const r=WalletState.get(),l=r.connected,o=l?consumePendingRewardsWalletDisconnect():null;o&&r.address===o.wallet&&postRewardsWalletDisconnect(o,0),WalletState.clear(),window.AquaVaultsSwapper&&window.AquaVaultsSwapper.setWalletDisconnected(),updateHeaderDisplay(),window.dispatchEvent(new CustomEvent("walletStateChanged",{detail:{connected:!1,address:null}})),Date.now()-window.AV_PAGE_LOAD_TIME>2e3&&!connectionInProgress&&l&&log("Wallet disconnected","warning")}});async function autoConnectWallet(){const e=WalletState.get();e.connected&&e.address&&setTimeout(()=>{window.AquaVaultsWallet?.connected&&window.AquaVaultsWallet?.publicKeyString||(WalletState.clear(),updateHeaderDisplay())},1e3)}function initHeader(){
  // The loader can finish after DOMContentLoaded. Bind once, when the header exists.
  const current = document.querySelector('.app-header');
  if (!current || current.dataset.headerBound) return;
  current.dataset.headerBound='true';
  isEvmPage()||updateHeaderDisplay();const e=document.getElementById("headerConnectBtn");e&&!isEvmPage()&&e.addEventListener("click",async()=>{const o=()=>new Promise(a=>{window.AquaVaultsWallet?a():setTimeout(()=>o().then(a),50)});if(await o(),window.AquaVaultsWallet.connected)try{localStorage.removeItem("walletName"),localStorage.removeItem("uw-adapter");const a=document.querySelector("#av-wallet button");a?(markPendingRewardsWalletDisconnect(),a.click()):console.warn("Jupiter wallet button not found")}catch(a){log("Error disconnecting wallet: "+a.message,"error")}else try{const a=document.querySelector("#av-wallet button");a?a.click():console.warn("Jupiter wallet button not found")}catch(a){a.code===4001?log("Wallet connection cancelled","warning"):log("Error connecting wallet: "+a.message,"error")}});let t;window.addEventListener("resize",()=>{clearTimeout(t),t=setTimeout(applyMobileHeaderLayout,80)});
  function bindNavigation() {
    const header = document.querySelector('.app-header');
    const nav = header?.querySelector('.page-nav');
    const toggle = header?.querySelector('.nav-toggle');
    const tools = nav?.querySelector('.nav-dropdown');
    const trigger = tools?.querySelector('.nav-dropdown-trigger');
    const menu = tools?.querySelector('.nav-dropdown-menu');
    if (!nav || !toggle || !menu || !trigger || toggle.dataset.navToggleBound) return;
    toggle.dataset.navToggleBound = 'true';
    const links = [...menu.querySelectorAll('a[href]')];
    const compact = matchMedia('(max-width:1023px)');
    let hovering = false;
    function setTools(open) {
      hovering = false;
      tools.classList.toggle('open', open);
      trigger.setAttribute('aria-expanded', String(open));
      if (open) {
        menu.scrollTop = 0;
        if (compact.matches) requestAnimationFrame(() => {
          // On short screens reveal the tools without moving the page underneath.
          if (!tools.classList.contains('open')) return;
          const first = links[0].getBoundingClientRect();
          const viewport = nav.getBoundingClientRect();
          if (first.bottom > viewport.bottom) {
            nav.scrollTop += trigger.getBoundingClientRect().top - viewport.top - 6;
          }
        });
      }
    }
    function setPanel(open) {
      setTools(false);
      header.classList.toggle('nav-open', open);
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
      nav.scrollTop = 0;
    }
    setPanel(false);
    toggle.addEventListener('click', event => {
      const opening = !header.classList.contains('nav-open');
      setPanel(opening);
      if (opening && event.detail === 0) nav.querySelector('a[href]')?.focus({preventScroll:true});
    });
    trigger.addEventListener('click', () => setTools(hovering || !tools.classList.contains('open')));
    tools.addEventListener('pointerenter', event => {
      if (event.pointerType === 'mouse' && !compact.matches && !tools.classList.contains('open')) {
        setTools(true);
        hovering = true;
      }
    });
    tools.addEventListener('pointerleave', () => {
      if (hovering && !tools.contains(document.activeElement)) setTools(false);
    });
    tools.addEventListener('keydown', event => {
      const key = event.key;
      if (!['ArrowDown','ArrowUp','Home','End'].includes(key) || !links.length) return;
      event.preventDefault();
      if (!tools.classList.contains('open')) setTools(true);
      hovering = false;
      const index = links.indexOf(document.activeElement);
      const last = links.length - 1;
      const next = key === 'End' ? last : key === 'Home' ? 0 :
        key === 'ArrowDown' ? (index+1)%links.length : index <= 0 ? last : index-1;
      links[next].focus();
    });
    document.addEventListener('keydown', event => {
      if (event.key !== 'Escape' || event.defaultPrevented) return;
      if (tools.classList.contains('open')) {
        setTools(false);
        trigger.focus();
      } else if (header.classList.contains('nav-open')) {
        setPanel(false);
        toggle.focus({preventScroll:true});
      }
    });
    function closeOutside(event) {
      if (!header.contains(event.target)) {
        if (header.classList.contains('nav-open') || tools.classList.contains('open')) setPanel(false);
      } else if (!tools.contains(event.target) && tools.classList.contains('open')) setTools(false);
    }
    document.addEventListener('focusin', closeOutside);
    document.addEventListener('click', closeOutside);
    nav.addEventListener('click', event => {
      if (event.target.closest('a[href]')) setPanel(false);
    });
    const reset = () => setPanel(false);
    if (compact.addEventListener) compact.addEventListener('change', reset);
    else compact.addListener(reset);
    window.addEventListener('pageshow', event => { if (event.persisted) reset(); });
  }
function l(){const o=(window.location.pathname.replace(/^\/aquavaults-experience-redesign(?=\/|$)/,"").replace(/\/$/,"")||"/");document.querySelectorAll(".nav-tab, .nav-dropdown-item, .nav-dropdown, .nav-subdropdown").forEach(w=>{w.classList.remove("active"),w.removeAttribute("aria-current")});let d=new Map([["/","home"],["/index.html","home"],["/swap","swap"],["/autoswap","autoswap"],["/autoswap/estimator","autoswap-estimator"],["/limit-order","limit-order"],["/rewards","rewards"],["/rewards/rules","rewards"],["/coop-rig","coop-rig"],["/account","account"],["/lp","lp"],["/evm-swap","evm-swap"],["/campaigns","campaigns"],["/wheel","wheel"],["/wheel/","wheel"],["/communities","communities"],["/community-affiliates","communities"],["/about","learn-about"],["/graduated","graduated"],["/learn","learn"],["/learn/intro","learn-intro"],["/learn/community-driven-liquidity","learn-cdl"],["/learn/campaign-ideas","learn-campaign-ideas"],["/learn/community-campaigns","learn-campaigns"],["/learn/solana-swapper","learn-solana"],["/learn/autoswap","learn-autoswap"],["/learn/evm-swapper","learn-evm"],["/learn/limit-orders","learn-limit"],["/learn/swap-widget","learn-widget"],["/learn/coop-rig","learn-coop"],["/learn/wheel-spinner","learn-wheel"],["/learn/community-wheel","learn-community-wheel"],["/learn/for-token-communities","learn-tokens"],["/learn/for-nft-projects","learn-nfts"],["/learn/connectors","learn-connectors"],["/learn/get-listed","learn-listing"]]).get(o);if(!d){const pages={"/swapper/swap/swap-card.html":"swap","/swapper/autoswap/autoswap-card.html":"autoswap","/swapper/limit-order/limit-order.html":"limit-order","/swapper/evm/swap-card.html":"evm-swap","/community-affiliates/index.html":"communities","/lp/index.html":"lp","/campaigns/index.html":"campaigns","/rewards/index.html":"rewards","/coop-rig/index.html":"coop-rig","/account/index.html":"account","/wheel/index.html":"wheel","/learn/index.html":"learn"};d=pages[o]||null}if (o.startsWith('/learn/') || o === '/about.html' || o === '/about') d='learn';
if (/^\/(?:swapper\/)?autoswap\/(estimator|how-to)/.test(o)) d='autoswap';
if (o.startsWith('/wheel/results')) d='wheel';
if (!d) return;const i=document.querySelector(`[data-page="${d}"]`);if(!i)return;i.classList.add("active"),i.matches("a[href]")&&i.setAttribute("aria-current","page");const c=i.closest(".nav-tool-group");if(c&&d==="autoswap-estimator"){const w=c.querySelector('[data-page="autoswap"]');w&&w.classList.add("active")}const u=i.closest(".nav-dropdown");u&&u.classList.add("active")}bindNavigation(),l(),initAccountHeaderStatus(),isEvmPage()||window.addEventListener("walletStateChanged",updateHeaderDisplay),window.addEventListener("storage",o=>{if(o.key==="aquavaults_wallet"&&!isEvmPage()){log("Wallet state changed in another tab","info");const a=o.newValue?JSON.parse(o.newValue):{connected:!1,address:null};window.AquaVaultsSwapper&&(a.connected&&a.address?window.AquaVaultsSwapper.setWalletConnected(a.address):window.AquaVaultsSwapper.setWalletDisconnected&&window.AquaVaultsSwapper.setWalletDisconnected()),updateHeaderDisplay(),window.dispatchEvent(new CustomEvent("walletStateChanged",{detail:a}))}}),isEvmPage()||(setTimeout(autoConnectWallet,100),setInterval(()=>{WalletState.get().connected&&updateHeaderBalance()},1e4))}window.AquaVaultsHeader={init:initHeader,updateDisplay:updateHeaderDisplay,updateBalance:updateHeaderBalance,getWalletState:()=>window.AquaVaultsWallet?.connected&&window.AquaVaultsWallet?.publicKeyString?{connected:!0,address:window.AquaVaultsWallet.publicKeyString}:WalletState.get()},document.readyState==="loading"?document.addEventListener("DOMContentLoaded",initHeader):initHeader();
//# sourceMappingURL=header.js.map
