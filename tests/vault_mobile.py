"""Start preview-local.py first. Run with Python Playwright and the desired browser installed."""
import os
from playwright.sync_api import sync_playwright

def check(browser, case, width):
    page = browser.new_page(is_mobile=width < 1000, has_touch=True,
        viewport={"width": width, "height": 844},
        reduced_motion="reduce" if case == "reduce" else "no-preference")
    page.set_default_timeout(12000)
    requests = []
    offline = case == "retry"

    def media(route):
        path = route.request.url.split("/")[-1]
        requests.append(path)
        if offline or (case == "fallback" and path.endswith(".mp4")):
            route.abort()
        else:
            route.continue_()

    page.route("**/assets/video/*.{mp4,webm}", media)
    if case == "block":
        page.add_init_script("""
          const play = HTMLMediaElement.prototype.play;
          HTMLMediaElement.prototype.play = function () {
            HTMLMediaElement.prototype.play = play;
            return Promise.reject(new DOMException('blocked', 'NotAllowedError'));
          }
        """)
    try:
        page.goto(os.environ.get("PREVIEW_URL", "http://127.0.0.1:8080/"))
        button = page.locator(".vault-playback")
        if case in ("reduce", "block", "retry"):
            if case == "reduce":
                assert not requests
            label = "Retry" if offline else "Play"
            page.wait_for_selector(f'[aria-label="{label} vault video"]')
            assert page.locator(".vault-still").evaluate("e => e.naturalWidth > 0 && e.offsetWidth > 0")
            offline = False
            button.tap()
        page.wait_for_function("document.querySelector('video.has-frame')?.currentTime > 0.12")
        if case == "fallback":
            assert requests[-1].endswith(".webm")
        button.tap()
        page.wait_for_function("document.querySelector('video').paused")
        button.tap()
        page.wait_for_selector(".vault-playback.playing")
        print(case, width, requests, flush=True)
    finally:
        page.close()

if __name__ == "__main__":
    with sync_playwright() as pw:
        engine = getattr(pw, os.environ.get("BROWSER", "chromium"))
        browser = engine.launch(executable_path=os.environ.get("BROWSER_PATH"))
        for scenario, width in [("normal",390), ("block",320), ("reduce",430),
                                ("retry",375), ("fallback",360), ("normal",768), ("normal",1440)]:
            check(browser, scenario, width)
        browser.close()
