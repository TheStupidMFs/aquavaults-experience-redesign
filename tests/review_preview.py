"""Smoke test the design preview only. Start preview-local.py before running."""
import os
from playwright.sync_api import sync_playwright


def check(page, root, mobile):
    def visit(path):
        page.goto(root + path)
        assert page.evaluate("!!window.AquaVaultsDesignMock"), "Expected the design preview"
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")

    visit("")
    page.wait_for_selector(".app-header[data-header-bound]")
    if mobile:
        page.press(".nav-toggle", "Enter")
        assert page.evaluate("document.activeElement.matches('.page-nav a')")
    page.press(".nav-dropdown-trigger", "ArrowDown")
    assert page.evaluate("document.activeElement.matches('.nav-dropdown-item')")
    page.keyboard.press("Escape")
    assert page.is_hidden(".nav-dropdown-menu")
    if mobile:
        page.keyboard.press("Escape")
        assert page.evaluate("document.activeElement.matches('.nav-toggle')")
    links = page.locator("[data-volume-community]")
    page.wait_for_function("document.querySelector('[data-volume-community]').href.includes('community=pond0x')")
    assert links.count() == 6
    if mobile:
        page.locator('[data-step="1"]').click()
        page.wait_for_function("document.querySelector('.bp-leaders').scrollLeft > 100")
        assert "Start" in page.locator("[data-rotate]").get_attribute("aria-label")

    visit("community-affiliates/")
    rows = page.locator("#bpCommunityRows > button")
    page.wait_for_function("document.querySelector('#bpCommunityRows button')?.dataset.communityId === 'pond0x'")
    assert rows.count() == 10
    page.get_by_role("button", name="Next page").click()
    assert page.locator(".community-rank").first.inner_text() == "11"
    for metric in ("verifiedSupporters", "monthlyLoyaltyUsers"):
        page.select_option("#bpCommunitySort", metric)
        values = [int(x.replace(",", "")) for x in page.locator(".community-data").all_text_contents()]
        assert values == sorted(values, reverse=True) and values[0] > values[-1]
        assert page.locator(".community-rank").first.inner_text() == "1"
    page.click('[data-community-view="all"]')
    assert rows.count() == 20
    assert rows.last.get_attribute("data-community-id") == "pond0x"
    for category in ("meme", "utility", "social", "gaming", "platform", "nft"):
        page.select_option("#bpCommunityFilter", category)
        assert 0 < rows.count() < 20
    page.fill("#bpCommunitySearch", "stupid")
    assert rows.count() == 1
    rows.first.click()
    assert page.locator("#bpCommunitySupport").get_attribute("href").endswith("community=stupidmfs")

    page.keyboard.press("Escape")
    assert page.evaluate("document.activeElement.matches('.community-table-row')")

    visit("account/")
    page.click('[data-my-communities-open]')
    page.wait_for_function("!document.getElementById('avCommunitiesStatus').textContent.includes('Loading')")
    page.click('#avCommunitiesBack')
    page.click('.account-profile-tabs [data-hub-jump="rewards"]')
    page.click('[data-profile-section="overview"]')
    assert page.is_visible('[data-hub-panel="overview"]')
    page.click('[data-profile-editor=edit]')
    page.click('#avProfileCancel')
    assert page.evaluate("document.activeElement.matches('[data-profile-editor=edit]')")

    visit("swapper/swap/swap-card.html")
    share = page.locator('button[onclick*="ShareModal"]:visible')
    assert share.count() == 1
    share.click()
    page.wait_for_function("document.querySelector('#sharePreviewImg')?.naturalWidth > 0")
    url = page.locator("textarea:visible").first.input_value()
    assert url.startswith(root + "swapper/swap/swap-card.html?")
    page.keyboard.press("Escape")
    assert not page.locator("textarea:visible").count()

    visit("swapper/limit-order/limit-order.html")
    tops = page.locator(".limit-flow > div").evaluate_all("nodes => nodes.map(n => n.offsetTop)")
    assert len(set(tops)) == (4 if mobile else 1)
    page.click("#advancedHeader")
    fee = page.locator("#feePercentInput")
    assert fee.is_editable() and float(fee.input_value()) == 1
    for value, expected in [("2.5", 2.5), ("0", 1), ("11", 10), ("", 1)]:
        fee.fill(value)
        fee.blur()
        assert float(fee.input_value()) == expected
        assert float(page.locator("#previewFee").text_content().rstrip("%")) == expected

    for path, logo in [("autoswap/autoswap-card", "#autoswapSupportLogo"), ("evm/swap-card", "#evmSupportLogo")]:
        visit("swapper/" + path + ".html")
        page.locator(".community-selected").first.click()
        page.locator(".community-dropdown-item").filter(has_text="Knights Demplar").first.click()
        page.wait_for_function("id => document.querySelector(id).src.includes('demplar') && document.querySelector(id).naturalWidth > 0", arg=logo)
    share.click()
    page.wait_for_function("document.querySelector('#sharePreviewImg')?.naturalWidth > 0")
    assert page.locator("textarea:visible").first.input_value().startswith(root + "swapper/evm/swap-card.html?")
    page.keyboard.press("Escape")
    parent = ".utility-rail" if mobile else ".evm-support-panel"
    assert page.is_visible(parent + " #evmSupportFee")
    assert page.locator("#evmConstraintsContainer #evmFeeInput").count() == 0
    page.locator('[aria-controls="evmSupportFee"]').first.click()
    assert page.inner_text("#evmSupportFee") == "1.1%"
    page.press("#evmSupportFee", "ArrowDown")
    assert page.inner_text("#evmSupportFee") == "1.0%"

    visit("lp/")
    page.click("#lpRoutingModeBtn")
    page.wait_for_function("document.getElementById('lpPoolCount').textContent === '3 shown'")
    page.click("#lpAllModeBtn")
    page.fill("#lpSearchInput", "SOL")
    page.press("#lpSearchInput", "Enter")
    page.wait_for_function("document.getElementById('lpPoolCount').textContent === '3 shown'")
    page.click('[data-lp-tab-btn="positions"]')
    page.select_option("#lpSupportBpsSelect", "2500")
    assert "0.875 USDC" in page.inner_text("#lpPositionsTab")
    assert page.is_disabled(".lp-claim-route-btn")

    assert page.url.endswith("#lpPositionsTab")
    page.go_back()
    page.wait_for_selector("#lpExploreTab")
    page.go_forward()
    page.wait_for_selector("#lpPositionsTab")

    visit("campaigns/")
    bonus = page.inner_text(".campaign-bonus")
    assert "+10 percentage points" in bonus and "+5 percentage points" in bonus
    visit("apply/")
    discord = page.locator('input[name="discord"]')
    discord.fill("https://discord.gg/demo")
    assert discord.evaluate("el => el.checkValidity() && new FormData(el.form).get('discord') === el.value")
    discord.fill("http://discord.gg/demo")
    assert not discord.evaluate("el => el.checkValidity()")
    discord.fill("https://discord.gg/demo")
    assert page.inner_text("#applySubmit") == "Check application fields"
    page.click("#applySubmit")
    assert "Nothing was submitted" in page.inner_text("#applyResult")

    visit("pool-preview/pools-dashboard.html")
    if mobile:
        page.click("#mobileHamburger")
        assert page.evaluate("document.activeElement.matches('.mobile-close')")
        page.keyboard.press("Escape")
        assert page.evaluate("document.activeElement.id === 'mobileHamburger'")
    else:
        page.press(".nav-dropdown-toggle", "Enter")
        assert page.is_visible("#previewPages")
        page.keyboard.press("Escape")
        assert not page.is_visible("#previewPages")
    for tab in page.locator(".tab-btn").all():
        tab.click()
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    assert page.locator(".tx-table td:last-child").evaluate_all(
        "cells => cells.length > 0 && cells.every(c => c.getBoundingClientRect().right <= innerWidth)"
    )
    visit("pond/swapper.html")
    before = page.inner_text("#affiliateIndicator")
    page.click("#affiliateToggle")
    assert page.inner_text("#affiliateIndicator") != before
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    print("PASS", page.viewport_size["width"], flush=True)


if __name__ == "__main__":
    with sync_playwright() as pw:
        engine = getattr(pw, os.getenv("BROWSER", "chromium"))
        browser = engine.launch(executable_path=os.getenv("BROWSER_PATH"))
        for width in (390, 1366):
            phone = width < 760
            tab = browser.new_page(viewport={"width": width, "height": 860}, is_mobile=phone,
                                   has_touch=phone, locale="en-US")
            check(tab, os.getenv("PREVIEW_URL", "http://127.0.0.1:8080/"), phone)
            tab.close()
        browser.close()
