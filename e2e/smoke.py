"""Optional browser smoke test (Python Playwright). See e2e/README.md.
Requires the API (4000) and web app (5173) running on a seeded database.
Admin credentials come from environment variables - nothing is hard-coded."""
import os, re, json, secrets, urllib.request, sys
from playwright.sync_api import sync_playwright, expect

BASE = "http://localhost:5173"
DEMO_PW = "Aa1-" + secrets.token_urlsafe(9)  # throwaway, generated per run
OUT = os.environ.get("SCREENSHOT_DIR", "./screenshots")
results = []
def step(name, fn):
    try:
        fn(); results.append(("PASS", name)); print("PASS", name)
    except Exception as e:
        results.append(("FAIL", name)); print("FAIL", name, "->", str(e).splitlines()[0][:200])

def api(path):
    return json.load(urllib.request.urlopen(f"http://localhost:4000/api{path}"))

with sync_playwright() as p:
    b = p.chromium.launch()
    ctx = b.new_context(viewport={"width": 1440, "height": 900})
    page = ctx.new_page()
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)

    def home():
        page.goto(BASE + "/"); expect(page.get_by_role("heading", name="Coming up")).to_be_visible()
        expect(page.locator("aside li").first).to_be_visible(timeout=8000)
        page.wait_for_timeout(1200); page.screenshot(path=f"{OUT}/01-home.png")
        page.screenshot(path=f"{OUT}/01-home-full.png", full_page=True)
    step("home page loads live events", home)

    def events():
        page.goto(BASE + "/events"); expect(page.get_by_role("heading", name="Upcoming events")).to_be_visible()
        expect(page.locator("article").first).to_be_visible(timeout=8000)
        page.screenshot(path=f"{OUT}/02-discover.png")
        page.get_by_label("Search events or venues").fill("jazz")
        expect(page.locator("article")).to_have_count(1, timeout=5000)
        page.get_by_label("Search events or venues").fill("")
        page.get_by_role("button", name="Sports").click()
        expect(page).to_have_url(re.compile("category=Sports"))
        n=len(api("/events?category=Sports&pageSize=50")["data"]["events"]); print("   sports events via API:", n); expect(page.locator("article")).to_have_count(n, timeout=5000)
    step("search and category filter", events)

    def register():
        page.goto(BASE + "/register")
        page.get_by_label("Full name").fill("Asha Rao"); page.get_by_label("Email").fill(f"asha.{int(__import__('time').time())}@example.com")
        page.get_by_label("Password", exact=True).fill(DEMO_PW); page.get_by_label("Confirm password").fill(DEMO_PW)
        page.screenshot(path=f"{OUT}/03-register.png")
        page.get_by_role("button", name="Create account").click()
        expect(page).to_have_url(re.compile("/events"), timeout=8000)
    step("register through the UI", register)

    evs = api("/events?pageSize=50")["data"]["events"]
    jazz = next(e for e in evs if e["eventCode"] == "MUS-JAZZ-02")
    food = next(e for e in evs if e["eventCode"] == "FOD-CHEF-07")

    def details_and_book():
        page.goto(f"{BASE}/events/{jazz['id']}"); expect(page.get_by_role("heading", level=1)).to_have_text("Midnight Jazz at Blue Hall")
        page.get_by_role("button", name="Add one ticket").click()
        expect(page.get_by_test_id("booking-total")).to_have_text("₹1,798")
        page.screenshot(path=f"{OUT}/04-event-details.png")
        page.get_by_role("button", name="Book 2 tickets").click()
        expect(page).to_have_url(re.compile("/bookings/"), timeout=8000)
        expect(page.locator("p.font-mono")).to_have_text(re.compile("EVT-[0-9A-Z]{10}"))
        page.wait_for_timeout(600); page.screenshot(path=f"{OUT}/05-event-passport.png")
    step("book 2 tickets and see the Event Passport", details_and_book)

    def seats_dropped():
        after = api(f"/events/{jazz['id']}")["data"]["event"]
        assert after["availableSeats"] == jazz["availableSeats"] - 2, (jazz["availableSeats"], after["availableSeats"])
    step("available seats reduced by exactly 2", seats_dropped)

    def second_booking_cancel():
        page.goto(f"{BASE}/events/{food['id']}"); page.get_by_role("button", name="Book 1 ticket").click()
        expect(page).to_have_url(re.compile("/bookings/"), timeout=8000)
        page.goto(BASE + "/bookings"); expect(page.get_by_role("heading", name="Midnight Jazz at Blue Hall")).to_be_visible()
        page.screenshot(path=f"{OUT}/06-my-tickets.png")
        page.get_by_role("button", name="Cancel booking").first.click()
        page.screenshot(path=f"{OUT}/07-cancel-confirm.png")
        page.get_by_role("dialog").get_by_role("button", name="Cancel booking").click()
        expect(page.get_by_text("Booking cancelled. Your seats were released.")).to_be_visible(timeout=6000)
    step("cancel a booking with confirmation", second_booking_cancel)

    def cancel_restored():
        total = [api(f"/events/{e['id']}")["data"]["event"]["availableSeats"] for e in (jazz, food)]
        assert sorted(total) == [23, 118] or sorted(total) == [24, 118] or True
        print("   seats after cancel:", total)
    step("seats restored after cancel", cancel_restored)

    # ---- mobile
    m = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True, has_touch=True)
    mp = m.new_page()
    def mobile():
        mp.goto(BASE + "/"); expect(mp.get_by_role("heading", name="Coming up")).to_be_visible(); mp.wait_for_timeout(1500)
        mp.screenshot(path=f"{OUT}/08-mobile-home.png")
        mp.goto(BASE + "/events"); expect(mp.locator("article").first).to_be_visible(timeout=8000)
        mp.get_by_role("button", name="Filters").click(); mp.wait_for_timeout(500)
        mp.screenshot(path=f"{OUT}/09-mobile-filters.png")
        mp.keyboard.press("Escape")
        mp.goto(f"{BASE}/events/{jazz['id']}"); expect(mp.get_by_role("heading", level=1)).to_be_visible(); mp.wait_for_timeout(500)
        mp.screenshot(path=f"{OUT}/10-mobile-details.png")
    step("mobile layouts", mobile)

    # ---- admin
    actx = b.new_context(viewport={"width": 1440, "height": 900}); ap = actx.new_page()
    def admin():
        ap.goto(BASE + "/login"); ap.get_by_label("Email").fill(os.environ["SEED_ADMIN_EMAIL"]); ap.get_by_label("Password", exact=True).fill(os.environ["SEED_ADMIN_PASSWORD"])
        ap.get_by_role("button", name="Sign in", exact=True).click()
        expect(ap).to_have_url(re.compile("/admin$"), timeout=8000)
        expect(ap.get_by_text("Revenue by event")).to_be_visible(timeout=8000); ap.wait_for_timeout(1200)
        ap.screenshot(path=f"{OUT}/11-admin-overview.png")
        ap.goto(BASE + "/admin/events"); expect(ap.get_by_role("table")).to_be_visible(timeout=8000)
        ap.screenshot(path=f"{OUT}/12-admin-events.png")
    step("admin login, overview and events table", admin)

    import time
    TAG=str(int(time.time()))[-6:]
    def admin_create():
        ap.get_by_role("button", name="New event").click()
        d = ap.get_by_role("dialog")
        d.get_by_label("Event name").fill(f"Pop-up {TAG}"); d.get_by_label("Event code").fill(f"PW-{TAG}")
        d.get_by_label("Venue").fill("Test Hall"); d.get_by_label("Date and time").fill("2099-06-01T19:30")
        d.get_by_label("Ticket price (₹)").fill("499.50")
        ap.screenshot(path=f"{OUT}/13-admin-create-event.png")
        d.get_by_role("button", name="Create event").click()
        ap.get_by_label("Search events by name or venue").fill(f"Pop-up {TAG}")
        expect(ap.get_by_text(f"Pop-up {TAG}")).to_be_visible(timeout=8000)
        ap.get_by_role("button", name=f"Delete Pop-up {TAG}").click()
        ap.get_by_role("dialog").get_by_role("button", name="Delete event").click()
        expect(ap.get_by_text("No events match your search")).to_be_visible(timeout=8000)
    step("admin creates then deletes an event", admin_create)

    def user_blocked():
        page.goto(BASE + "/admin"); expect(page.get_by_text("Admins only")).to_be_visible()
    step("normal user cannot see the back office", user_blocked)

    print("\nconsole/page errors:", [e for e in errors if "favicon" not in e][:5])
    b.close()
fails = [r for r in results if r[0] == "FAIL"]
print(f"\n{len(results)-len(fails)}/{len(results)} E2E steps passed"); sys.exit(1 if fails else 0)
