import { expect, test, type Page } from "@playwright/test";

// 1x1 PNG
const PNG = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==",
  "base64",
);

const SELLER = { phone: "01655555555", password: "supersecret1" };
const BUYER = { phone: "01811000002", password: "password123" }; // seeded
const OTHER = { phone: "01911000003", password: "password123" }; // seeded

async function login(page: Page, who: { phone: string; password: string }) {
  await page.goto("/login");
  await page.waitForLoadState("networkidle");
  await page.fill("#identifier", who.phone);
  await page.fill("#password", who.password);
  await page.getByRole("button", { name: "Log in" }).click();
  await page.waitForURL("**/dashboard");
}

async function logout(page: Page) {
  await page.getByRole("button", { name: "Log out" }).click();
  await page.waitForURL("/");
}

test.describe("public browsing", () => {
  test("home lists seeded books and search/filters work", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { name: /second life/i })).toBeVisible();

    await page.goto("/books?q=clean");
    await expect(page.getByText("1 book found")).toBeVisible();

    await page.goto("/books?category=UNIVERSITY&division=Dhaka");
    await expect(page.getByText("1 book found")).toBeVisible();

    // Bangla text search, and a literal % must not act as a wildcard
    await page.goto("/books?q=" + encodeURIComponent("পথের"));
    await expect(page.getByText("1 book found")).toBeVisible();
    await page.goto("/books?q=%25");
    await expect(page.getByText("0 books found")).toBeVisible();
  });

  test("protected pages redirect to login", async ({ page }) => {
    for (const path of ["/sell", "/dashboard", "/messages"]) {
      await page.goto(path);
      await expect(page).toHaveURL(/\/login\?next=/);
    }
  });
});

test.describe.serial("seller and buyer journey", () => {
  let listingUrl = "";

  test("register, reject duplicates and bad logins", async ({ page }) => {
    await page.goto("/register");
    await page.waitForLoadState("networkidle");
    await page.fill("#name", "Test Seller");
    await page.fill("#phone", SELLER.phone);
    await page.selectOption("#division", "Sylhet");
    await page.selectOption("#district", "Sylhet");
    await page.fill("#password", SELLER.password);
    await page.getByRole("button", { name: "Create account" }).click();
    await page.waitForURL("**/dashboard");
    await logout(page);

    await page.goto("/register");
    await page.waitForLoadState("networkidle");
    await page.fill("#name", "Dup");
    await page.fill("#phone", SELLER.phone);
    await page.selectOption("#division", "Dhaka");
    await page.selectOption("#district", "Dhaka");
    await page.fill("#password", SELLER.password);
    await page.getByRole("button", { name: "Create account" }).click();
    await expect(page.getByText("already exists")).toBeVisible();

    await page.goto("/login");
    await page.waitForLoadState("networkidle");
    await page.fill("#identifier", SELLER.phone);
    await page.fill("#password", "wrong-password");
    await page.getByRole("button", { name: "Log in" }).click();
    await expect(page.getByText("Incorrect phone/email or password.")).toBeVisible();
  });

  test("create a listing with a real photo; fake images are rejected", async ({ page }) => {
    await login(page, SELLER);
    await page.goto("/sell");
    await page.waitForLoadState("networkidle");
    await page.fill("#title", "E2E Test Book");
    await page.fill("#author", "Test Author");
    await page.selectOption("#category", "FICTION");
    await page.selectOption("#condition", "GOOD");
    await page.fill("#price", "333");
    await page.fill("#description", "A book created by the end-to-end test.");

    await page.setInputFiles("#images", {
      name: "evil.png",
      mimeType: "image/png",
      buffer: Buffer.from("<script>alert(1)</script>".repeat(5)),
    });
    await page.getByRole("button", { name: "Publish listing" }).click();
    await expect(page.getByText("not a JPEG")).toBeVisible();
    // typed values survive the failed submit
    await expect(page.locator("#title")).toHaveValue("E2E Test Book");
    await expect(page.locator("#price")).toHaveValue("333");

    await page.setInputFiles("#images", { name: "cover.png", mimeType: "image/png", buffer: PNG });
    await page.getByRole("button", { name: "Publish listing" }).click();
    await page.waitForURL(/\/books\/[0-9a-f-]{36}$/);
    listingUrl = page.url();
    await expect(page.getByText("৳333")).toBeVisible();

    const src = await page.locator("main img").first().getAttribute("src");
    expect(src).toMatch(/^\/uploads\//);
    const img = await page.request.get(src!);
    expect(img.status()).toBe(200);
    expect(img.headers()["content-type"]).toBe("image/png");
    expect((await page.request.get("/uploads/..%2f.env")).status()).toBe(404);
  });

  test("anonymous visitors cannot see the seller's phone", async ({ page }) => {
    await page.goto(listingUrl);
    await expect(page.getByText("to contact the seller")).toBeVisible();
    expect(await page.content()).not.toContain(SELLER.phone);
  });

  test("buyer sees phone, messages seller and saves to wishlist", async ({ page }) => {
    await login(page, BUYER);
    await page.goto(listingUrl);
    await page.waitForLoadState("networkidle");
    await expect(page.getByText(SELLER.phone)).toBeVisible();

    await page.fill("textarea[name=body]", "Hello! Is this still available?");
    await page.getByRole("button", { name: "Send message" }).click();
    await expect(page.getByText("Message sent.")).toBeVisible();

    await page.getByRole("button", { name: /Save to wishlist/ }).click();
    await expect(page.getByText("Saved to wishlist")).toBeVisible();
    await page.goto("/dashboard");
    await expect(page.getByText("E2E Test Book")).toBeVisible();
  });

  test("seller gets unread badge, replies, and outsiders are blocked", async ({ page }) => {
    await login(page, SELLER);
    await expect(page.locator("header a[href='/messages'] span")).toHaveCount(1);

    await page.goto("/messages");
    await page.getByText("Re: E2E Test Book").click();
    await page.waitForURL(/\/messages\/.+\/.+/);
    await expect(page.getByText("Is this still available")).toBeVisible();
    const threadUrl = page.url();

    await page.waitForLoadState("networkidle");
    await page.fill("textarea[name=body]", "Yes, it is!");
    await page.getByRole("button", { name: "Send message" }).click();
    await expect(page.getByText("Message sent.")).toBeVisible();
    await page.reload();
    await expect(page.getByText("Yes, it is!")).toBeVisible();
    await expect(page.locator("header a[href='/messages'] span")).toHaveCount(0);
    await logout(page);

    await login(page, OTHER);
    expect((await page.goto(threadUrl))!.status()).toBe(404);
    expect((await page.goto(listingUrl + "/edit"))!.status()).toBe(404);
  });

  test("owner edits, marks sold (hidden from browse), then deletes", async ({ page }) => {
    await login(page, SELLER);
    await page.goto(listingUrl + "/edit");
    await page.waitForLoadState("networkidle");
    await page.fill("#price", "400");
    await page.getByRole("button", { name: "Save changes" }).click();
    await page.waitForURL(listingUrl);
    await expect(page.getByText("৳400")).toBeVisible();

    await page.getByRole("button", { name: "Mark as sold" }).click();
    await expect(page.getByRole("button", { name: "Mark as available" })).toBeVisible();
    await page.goto("/books?q=E2E");
    await expect(page.getByText("0 books found")).toBeVisible();

    await page.goto(listingUrl);
    page.once("dialog", (d) => d.accept());
    await page.getByRole("button", { name: "Delete listing" }).click();
    await page.waitForURL("**/dashboard");
    expect((await page.goto(listingUrl))!.status()).toBe(404);
  });
});

test("login is rate limited after repeated failures", async ({ page }) => {
  await page.goto("/login");
  await page.waitForLoadState("networkidle");
  for (let i = 0; i < 6; i++) {
    await page.fill("#identifier", "01888888888");
    await page.fill("#password", `bad-password-${i}`);
    await page.getByRole("button", { name: "Log in" }).click();
    await page.waitForTimeout(500);
  }
  await expect(page.getByText("Too many attempts")).toBeVisible();
});
