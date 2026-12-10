import json, os
from playwright.sync_api import sync_playwright

OUT = "/workspace/projects/main-hub/preview"
os.makedirs(OUT, exist_ok=True)
URL = "https://newrangx.github.io/"
report = {}

with sync_playwright() as p:
    b = p.chromium.launch()

    # --- desktop light ---
    ctx = b.new_context(viewport={"width": 1440, "height": 900}, device_scale_factor=2, color_scheme="light")
    pg = ctx.new_page()
    errs = []
    pg.on("console", lambda m: errs.append("console:" + m.type + ":" + m.text) if m.type == "error" else None)
    pg.on("pageerror", lambda e: errs.append("pageerror:" + str(e)))
    pg.goto(URL, wait_until="networkidle")
    pg.screenshot(path=f"{OUT}/desktop-light.png", full_page=True)
    report["title"] = pg.title()
    report["cards"] = pg.locator("article.card").count()
    report["hrefs"] = pg.eval_on_selector_all("a.card-hit", "els => els.map(e => e.getAttribute('href'))")
    report["newtab_blank"] = pg.eval_on_selector_all("a.newtab", "els => els.every(e => e.target === '_blank')")
    # 6 cards above the fold?
    report["footer_in_view"] = pg.eval_on_selector(".foot", "el => el.getBoundingClientRect().bottom <= window.innerHeight")
    # filters
    pg.click("button[data-cat='콘텐츠']")
    report["filter_contents"] = pg.locator("article.card").count()
    pg.click("button[data-cat='전체']")
    pg.fill("#search", "루틴")
    report["search_routine"] = pg.locator("article.card").count()
    pg.fill("#search", "")
    # add a site, then manage/hide, then reset
    pg.click("#addBtn")
    pg.fill("#fName", "테스트 사이트")
    pg.fill("#fUrl", "example.com/test")
    pg.fill("#fDesc", "임시 확인용")
    pg.click("#saveBtn")
    pg.wait_for_timeout(200)
    report["after_add"] = pg.locator("article.card").count()
    report["added_href"] = pg.eval_on_selector_all("a.card-hit", "els => els.map(e => e.getAttribute('href')).filter(h => h.includes('example.com'))")
    pg.click("#manageBtn")
    pg.wait_for_timeout(150)
    row = pg.locator(".m-row", has_text="테스트 사이트")
    row.locator("button[data-act='hide']").click()
    pg.wait_for_timeout(150)
    report["after_hide"] = pg.locator("article.card").count()
    pg.screenshot(path=f"{OUT}/manage-dialog.png")
    # close manage without reset (keep local state clean for later shots = reset anyway)
    pg.click("#resetBtn")
    pg.wait_for_timeout(100)
    pg.screenshot(path=f"{OUT}/reset-confirm.png")
    pg.on("dialog", lambda d: d.accept())
    pg.wait_for_timeout(300)
    report["after_reset"] = pg.locator("article.card").count()
    pg.keyboard.press("Escape")
    report["desktop_errors"] = errs
    ctx.close()

    # --- desktop dark ---
    ctx = b.new_context(viewport={"width": 1440, "height": 900}, device_scale_factor=2, color_scheme="dark")
    pg = ctx.new_page()
    pg.goto(URL, wait_until="networkidle")
    pg.screenshot(path=f"{OUT}/desktop-dark.png", full_page=True)
    ctx.close()

    # --- mobile light ---
    ctx = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=3,
                        is_mobile=True, has_touch=True, color_scheme="light",
                        user_agent="Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124 Mobile Safari/537.36")
    pg = ctx.new_page()
    merrs = []
    pg.on("pageerror", lambda e: merrs.append(str(e)))
    pg.goto(URL, wait_until="networkidle")
    pg.screenshot(path=f"{OUT}/mobile-light.png", full_page=True)
    pg.screenshot(path=f"{OUT}/mobile-first-screen.png")
    report["mobile_card_width"] = pg.eval_on_selector(".card", "el => Math.round(el.getBoundingClientRect().width)")
    report["mobile_horizontal_overflow"] = pg.eval_on_selector("body", "el => document.documentElement.scrollWidth > window.innerWidth")
    report["mobile_errors"] = merrs
    # tap a card -> same tab navigation, then back
    pg.click("a.card-hit >> nth=0")
    pg.wait_for_load_state("domcontentloaded")
    report["navigated_url"] = pg.url
    pg.go_back(wait_until="domcontentloaded")
    pg.wait_for_timeout(500)
    report["back_url"] = pg.url
    report["back_cards"] = pg.locator("article.card").count()
    # mobile dialogs
    pg.click("#addBtn")
    pg.wait_for_timeout(200)
    pg.screenshot(path=f"{OUT}/mobile-add-dialog.png")
    report["mobile_dialog_overflow"] = pg.eval_on_selector("#editDlg", "el => el.scrollWidth > el.clientWidth")
    pg.keyboard.press("Escape")
    pg.wait_for_timeout(150)
    pg.click("#manageBtn")
    pg.wait_for_timeout(250)
    pg.screenshot(path=f"{OUT}/mobile-manage-dialog.png")
    pg.keyboard.press("Escape")
    ctx.close()

    # --- mobile dark ---
    ctx = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=3,
                        is_mobile=True, has_touch=True, color_scheme="dark")
    pg = ctx.new_page()
    pg.goto(URL, wait_until="networkidle")
    pg.screenshot(path=f"{OUT}/mobile-dark.png", full_page=True)
    ctx.close()

    b.close()

print(json.dumps(report, ensure_ascii=False, indent=2))
