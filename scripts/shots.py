import json
from playwright.sync_api import sync_playwright

OUT = "/workspace/projects/main-hub/preview"
URL = "https://newrangx.github.io/"
res = {}
with sync_playwright() as p:
    b = p.chromium.launch()

    # mobile light: default first screen, then dialogs
    ctx = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=3,
                        is_mobile=True, has_touch=True, color_scheme="light")
    pg = ctx.new_page()
    pg.goto(URL, wait_until="networkidle")
    pg.screenshot(path=f"{OUT}/mobile-light.png", full_page=True)
    pg.screenshot(path=f"{OUT}/mobile-first-screen.png")
    pg.click("#manageBtn")
    pg.wait_for_timeout(300)
    pg.screenshot(path=f"{OUT}/mobile-manage-dialog.png")
    res["row_heights"] = pg.eval_on_selector_all(".m-row", "els => els.map(e => Math.round(e.getBoundingClientRect().height))")
    pg.keyboard.press("Escape")
    pg.wait_for_timeout(200)
    pg.click("#addBtn")
    pg.wait_for_timeout(300)
    pg.screenshot(path=f"{OUT}/mobile-add-dialog.png")
    pg.keyboard.press("Escape")
    ctx.close()

    # mobile dark first screen
    ctx = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=3,
                        is_mobile=True, has_touch=True, color_scheme="dark")
    pg = ctx.new_page()
    pg.goto(URL, wait_until="networkidle")
    pg.screenshot(path=f"{OUT}/mobile-dark.png", full_page=True)
    pg.screenshot(path=f"{OUT}/mobile-dark-first-screen.png")
    ctx.close()

    # desktop light + manage dialog
    ctx = b.new_context(viewport={"width": 1440, "height": 900}, device_scale_factor=2, color_scheme="light")
    pg = ctx.new_page()
    pg.goto(URL, wait_until="networkidle")
    pg.screenshot(path=f"{OUT}/desktop-light.png", full_page=True)
    pg.click("#manageBtn")
    pg.wait_for_timeout(300)
    pg.screenshot(path=f"{OUT}/manage-dialog.png")
    res["dialogs_overflow"] = pg.eval_on_selector("#manageDlg", "el => el.scrollWidth > el.clientWidth")
    ctx.close()

    # desktop dark
    ctx = b.new_context(viewport={"width": 1440, "height": 900}, device_scale_factor=2, color_scheme="dark")
    pg = ctx.new_page()
    pg.goto(URL, wait_until="networkidle")
    pg.screenshot(path=f"{OUT}/desktop-dark.png", full_page=True)
    ctx.close()

    b.close()
print(json.dumps(res, ensure_ascii=False))
