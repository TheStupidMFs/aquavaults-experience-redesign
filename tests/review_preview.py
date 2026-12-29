"""Smoke test the design preview only. Start preview-local.py before running."""
import os
from playwright.sync_api import sync_playwright


def check(page, root, mobile):
    def visit(path):
        page.goto(root + path)
        assert page.evaluate("!!window.AquaVaultsDesignMock"), "Expected the design preview"
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")

    visit("")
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

    visit("campaigns/")
    bonus = page.inner_text(".campaign-bonus")
    assert "+10 percentage points" in bonus and "+5 percentage points" in bonus
    visit("apply/")
    discord = page.locator('input[name="discord"]')
    discord.fill("https://discord.gg/demo")
    assert discord.evaluate("el => el.checkValidity() && new FormData(el.form).get('discord') === el.value")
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
