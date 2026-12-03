(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', function () {
    var kicker = document.querySelector('.rewards-kicker');
    var title = document.querySelector('.rewards-hero h1');
    var copy = document.querySelector('.rewards-hero > p');
    if (kicker) kicker.textContent = 'AQUAVAULTS REWARDS';
    if (title) title.textContent = 'See who’s building momentum.';
    if (copy) copy.textContent = 'Follow the active leaderboard, understand how verified participation earns points and see which communities are moving the ecosystem forward.';

    var status = document.querySelector('#rewardsGlobalStatus');
    if (status && !document.querySelector('.rewards-hero-actions')) {
      var actions = document.createElement('div');
      actions.className = 'rewards-hero-actions';
      actions.innerHTML = '<a href="../account/#rewards">View my progress</a><a href="./rules/">Read the rules</a>';
      status.parentNode.insertBefore(actions, status);
    }

    var hero = document.querySelector('.rewards-hero');
    var standingsIntro = document.querySelector('.rewards-standings-intro');
    var leaderboard = document.querySelector('.rewards-leaderboard-card');
    if (hero && leaderboard) {
      var accountNotice = document.createElement('section');
      accountNotice.className = 'rewards-account-notice';
      accountNotice.innerHTML = '<div><span>YOUR REWARDS</span><strong>Personal points and tasks now live in My Account.</strong><p>Use this page to follow the public cycle, standings and point system.</p></div><a href="../account/#rewards">Open My Account →</a>';
      hero.insertAdjacentElement('afterend', accountNotice);
      accountNotice.insertAdjacentElement('afterend', leaderboard);
      if (standingsIntro) leaderboard.insertAdjacentElement('beforebegin', standingsIntro);
    }
  });
})();
