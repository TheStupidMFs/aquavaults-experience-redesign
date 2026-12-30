# AquaVaults 2027 frontend handoff audit

**December 29, 2026** · [Open the design preview](https://thestupidmfs.github.io/aquavaults-experience-redesign/) · [Check the preview routes](https://thestupidmfs.github.io/aquavaults-experience-redesign/design-preview/coverage.html)

**Ready for frontend handoff.** The preview uses sample accounts, balances, rankings and positions. Production approval still depends on the integrations and owner checks below. All testing used the isolated preview. No funds moved, wallets signed, applications submitted or live accounts modified.

## What was tested

| Coverage | Result |
| --- | --- |
| Chromium at 390 × 844 and 1366 × 900 | 92 pages and redirects at each width, 184 checks. All loaded without uncaught JavaScript errors, failed local requests or horizontal page overflow. |
| Smaller phone and tablet | 10 selected screens at both 320 and 820 pixels. All 20 checks passed. These included the estimator, team controls, directory and listing form. |
| Local references | 1,481 references across 92 pages and 57 stylesheets resolved under the project subdirectory. Six shared fragments and templates are counted separately. |
| Chromium and WebKit | The main review flow passed at both 390 and 1366 pixels in both engines. It covers the spotlight, leaderboard, filters, fees, community logos, LP preview, campaign bonuses and Discord input. |
| Vault media | Eight scenarios per engine, including blocked autoplay, reduced motion, a failed request and retry, WebM fallback, phone, tablet and desktop playback. Each case checks moving video plus manual pause and resume. |
| Embedded widget | All 58 built-in checks passed on both screen sizes, including comparison with the current public community registry. |

These are automated browser checks with targeted visual and interaction reviews. The full sweep used a local copy mounted at the GitHub Pages project path. It covered the main site, Learn articles, redirects, share links, older tools, the operator sign-in and Command Center. A successful page load does not certify every role, external destination or backend workflow.

## Changes and review notes

| Area | What to verify during the walkthrough |
| --- | --- |
| Home | The large card stays pinned. Change `SPOTLIGHT_ID` in [home-communities.js](home-communities.js) to choose another listing. The six smaller cards use volume order and have swipe and pause controls on mobile. The video has a poster, manual playback and recovery after a failed load. |
| Navigation and Learn | Internal links, assets, redirects and shared community links now work under the project path. The Learn drawer closes above the sticky header and supports keyboard dismissal. The missing-page screen resolves resources from nested URLs. |
| Swap and AutoSwap | The selected community carries through to its profile. AutoSwap shows the logo above the fee. Amount fields have labels. Both standalone estimator paths fit a narrow phone. |
| Limit Orders | The four steps stack vertically on mobile. The default is 1% and the allowed range is 1% to 10%. Community fee routing is unavailable. Empty demo history and unavailable live prices have explicit states. |
| EVM Swap | The selected logo and fee controls appear together on desktop. Mobile keeps the fee outside advanced settings. The adjustment controls and keyboard steps were exercised. |
| Communities | Name search, six editable types, all three ranking metrics and ten-row leaderboard pages were checked. All Communities uses listing order with 20 per page. Inactive listings stay eligible. Closing a profile returns focus and leaves no empty mobile panel. |
| Account and Command Center | Settings and Manage Identity open the editor. Wallet status, progress and favorites follow the preview state. Share is marked unavailable. Mobile team actions and long addresses fit the available space. |
| LP | Community, routing and Meteora search views use sample data. The positions view recalculates the support split. The import action remains disabled. Real claims and transfers remain blocked in the preview. |
| Rewards, campaigns and Co-Op | Campaign copy defers to each campaign’s published rules. The standard divided format adds 10 and 5 percentage points for first and second in each division. Retired Co-Op entry points redirect. Historical records and published rules are preserved. |
| Get Listed and Wheel | The Discord field is included in form data. Spacing was reviewed on mobile and desktop. The free spinner was exercised with sample names. Paid purchases and public result publication require separate testing. |

## Second interaction pass

The second sweep covered all 92 routes at 360 × 800 and 1280 × 768. All 184 checks passed after corrections, with no uncaught script errors, failed local requests or page overflow. All five standalone pool pages and the Pond swapper also fit at 320 pixels. The main navigation was exercised at 320, 390, 844, 1024 and 1366 pixels, including landscape and repeated visits. These are the fixes most likely to matter during a demonstration.

| Action | Expected result |
| --- | --- |
| Open Tools on a small screen | The first option is in view. Scrolling reaches Learn Hub. The wallet row stays clear of the links. Escape closes Tools first, then the navigation panel. |
| Share a Solana or EVM swap | Both dialogs load the selected artwork. The generated preview URL restores the community, token pair and applicable EVM chain. Check Settings and Share are available on small phones. |
| Review an AutoSwap setup | The summary follows random amounts, wait times and additional pairs. Go to Swap Settings expands the controls. Review still uses the existing engine settings. |
| Edit a profile, then cancel | Reopening the editor drops the unsaved image. Overview returns to the overview panel, and an empty favorites list finishes loading. |
| Save a community | The same 10-favorite limit applies in both views. The directory explains how to make space and reports storage failures. |
| Switch between LP pools and positions | Browser Back, Forward and reload preserve the appropriate view and community query. |
| Open Get Listed | Preview mode checks the fields without sending or saving the application. Optional web links require HTTPS. An invalid referral has a direct-application recovery link. |
| Load names into Wheel | The instructions use the button's current name. |
| Open the older pool dashboard and Pond swapper | The transaction list keeps amounts and statuses in view. The tabs and affiliate switch fit at 320 pixels. The standalone pool pages share keyboard and touch navigation. |

The original artwork remains in the repository. The 22 full-size community assets total 12,653,921 bytes. The corresponding display icons total 207,634 bytes. The header and footer use a 33,118-byte wordmark. Transfer savings vary with the selected page, visible icons and browser cache. The optional `iconLogo` field supplies a thumbnail. Listings without a thumbnail fall back to their original logo.

For maintenance, rerun the expanded [browser checks](tests/review_preview.py) after changing navigation, profile controls, generated links, LP tabs or the listing form. Before launch, confirm that the production service accepts the same application fields and validates real referrals. The design preview never verifies an applicant or processes a transaction.

## Before production

1. **Check the affected phone.** Open the preview in the browser or in-app view that originally failed, including its desktop-site setting. Verify a moving frame or poster and working Play button, then retry in power-saving mode. Emulation cannot reproduce every device policy.
2. **Confirm owner content.** Refresh Rewards and review Learn. The published Rewards v1.1 rules still describe Co-Op scoring. Reconcile that version with the retired feature before accepting enrollment. Confirm the listing categories, Terms contact destination and whether to add a completed-campaign archive.
3. **Connect production services in staging.** Replace the demo data and controls. Verify wallet sessions, account ownership, profile persistence, listing storage including Discord, admin permissions and the three live leaderboard metrics. Use production host routing for short links.
4. **Verify every transaction path in the approved test environment.** Check real quote handling, fees, community selection, approvals, order creation and cancellation, LP eligibility, claiming and routing, reward accounting and paid Wheel behavior. Keep all real credentials and funds out of this preview.

## Repeat the checks

Run `python tests/check_routes.py` from the repository. For interactive checks, start `python preview-local.py 8080` and run `python tests/review_preview.py` and `python tests/vault_mobile.py` with Python Playwright installed. Set `BROWSER=webkit` to repeat with WebKit. The [developer handoff](DEVELOPER_HANDOFF.md) lists the data contracts and integration details.
