"""Verify the Pages subdirectory, game links and village conversations."""
from pathlib import Path
import shutil
from urllib.parse import unquote
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
BASE = "http://localhost/NEON-DRIVE/"


def test(browser, mobile):
    page = browser.new_page(
        viewport={"width":390, "height":844} if mobile else {"width":1360, "height":850},
        has_touch=mobile, is_mobile=mobile,
    )
    errors = []

    def serve(route):
        url = route.request.url
        path = (ROOT / (unquote(url.removeprefix(BASE)) or "index.html")).resolve()
        if not url.startswith(BASE) or ROOT not in path.parents or not path.is_file():
            errors.append(url)
            route.abort()
            return
        route.fulfill(path=path)

    page.on("pageerror", lambda e: errors.append(str(e)))
    page.route("**/*", serve)
    page.add_init_script("""
      const raf = window.requestAnimationFrame;
      window.requestAnimationFrame = fn => fn.name === 'frame' ? (window.tick = fn) : raf.call(window, fn);
    """)
    page.goto(BASE)
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    assert page.evaluate("Array.from(document.images).every(img=>img.naturalWidth>0)")
    assert page.locator(".game").count() == 2
    page.locator(".game").first.click()
    page.wait_for_url(BASE + "aurora.html")
    assert page.locator("#free").is_visible()
    page.go_back()
    page.locator(".game").last.click()
    page.wait_for_url(BASE + "Ciudad%20de%20Naruto.html")
    page.wait_for_selector("#loading", state="hidden", timeout=90000)
    page.evaluate("tick(performance.now()+120)")
    assert page.evaluate("document.querySelector('#world').getContext('webgl').getError()") == 0

    def press(selector):
        button = page.locator(selector)
        button.tap() if mobile else button.click()

    press("#fly")
    press("#speak")
    assert page.locator("#speaker").text_content() == "Noa"
    press("#ask")
    assert "Ichiraku" in page.locator("#guideText").text_content()
    press("#miniBtn")
    page.locator(".indexItem").nth(1).click()
    press("#enterMap")
    press("#speak")
    assert page.locator("#speaker").text_content() == "Kento"
    if mobile:
        page.set_viewport_size({"width":844, "height":390})
        press("#ask")
        assert page.locator("#notice").is_visible()
    else:
        page.keyboard.press("Escape")
    press("#leave")
    assert page.locator("#address").text_content() == "Ichiraku"
    assert not errors, errors
    page.close()
    print("Mobile" if mobile else "Desktop", "portal, navigation and conversations passed", flush=True)


if __name__ == "__main__":
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=shutil.which("chromium"),
                                     args=["--enable-unsafe-swiftshader", "--use-angle=swiftshader"])
        test(browser, False)
        test(browser, True)
        browser.close()
