"""Play five rounds at desktop and phone widths using the bundled practice map."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from shutil import which
from threading import Thread

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]


def check_game(browser, origin, width, height):
    page = browser.new_page(viewport={"width": width, "height": height}, has_touch=width < 500)
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.goto(origin)
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    page.locator("#help").click()
    assert page.locator("#rules").is_visible()
    page.get_by_role("button", name="Got it").click()
    page.locator("#action").click()
    sketch = page.locator("#sketch")
    locations = page.evaluate("async () => (await import('./locations.js')).landmarks")
    for index, location in enumerate(locations):
        assert page.locator("#target").inner_text() == location["name"]
        a, b, c, d = location["sketch"]
        hit = index % 2 == 0
        x, y = ((a + c) / 2, (b + d) / 2) if hit else (10, 10)
        box = sketch.bounding_box()
        position = {"x": x * box["width"] / 800, "y": y * box["height"] / 560}
        sketch.click(position=position)
        assert page.locator("#ink rect").count() == index
        if width < 500:
            page.touchscreen.tap(box["x"] + position["x"], box["y"] + position["y"])
            page.touchscreen.tap(box["x"] + position["x"], box["y"] + position["y"])
        else:
            sketch.dblclick(position=position)
        assert page.locator("#ink rect").count() == index + 1
        sketch.dblclick(position=position)
        assert page.locator("#ink rect").count() == index + 1
        assert page.locator("#ink rect").last.get_attribute("stroke") == ("#18714f" if hit else "#ab354c")
        if index < len(locations) - 1:
            page.locator("#action").click()

    assert page.locator("#target").inner_text() == "3 of 5 correct"
    assert page.locator("#log .hit").count() == 3
    assert page.locator("#log .miss").count() == 2
    page.locator("#action").click()
    assert page.locator("#ink rect").count() == 0
    assert page.locator("#time").inner_text() == "0:00"
    page.locator("#map-frame").press("ArrowRight")
    page.locator("#map-frame").press("Enter")
    assert page.locator("#ink rect").count() == 1
    page.reload()
    page.wait_for_function("document.querySelector('#best').textContent.startsWith('3/5')")
    assert not errors, errors
    page.close()


if __name__ == "__main__":
    handler = partial(SimpleHTTPRequestHandler, directory=ROOT)
    with ThreadingHTTPServer(("127.0.0.1", 0), handler) as server, sync_playwright() as p:
        Thread(target=server.serve_forever, daemon=True).start()
        browser = p.chromium.launch(executable_path=which("google-chrome"), args=["--no-sandbox"])
        for width, height in [(1400, 920), (390, 844)]:
            check_game(browser, f"http://127.0.0.1:{server.server_port}/", width, height)
            print(f"Passed at {width}px")
        browser.close()
        server.shutdown()
