import bin from "@sparticuz/chromium";
import { chromium } from "playwright-core";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  executablePath: await bin.executablePath(),
  args: bin.args,
});
for (const width of [1440, 390, 320]) {
  const page = await browser.newPage({ viewport: { width, height: 960 } });
  page.on("pageerror", (e) => console.error(e.message));
  for (const path of [
    "",
    "businesses",
    "advertise",
    "contact",
    "about",
    "admin",
    "terms",
    "privacy",
    "rules",
    "pay",
    ...Array.from({ length: 25 }, (_, i) => "businesses/sample" + i),
  ]) {
    const r = await page.goto(
      (process.env.TEST_ORIGIN || "http://127.0.0.1:3001") + "/" + path,
    );
    assert.equal(r.status(), 200, path);
    await page.evaluate(() => document.fonts.ready);
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      path + " @" + width,
    );
    if (!path) {
      await page.screenshot({ path: "/tmp/" + width + ".png" });
      assert.equal(await page.getByText("demo site", { exact: false }).count(), 0);
      assert.equal(await page.getByText("Fresh in the Spotlight").count(), 0);
      await page.locator("input[name=q]").fill("burger");
      await page.locator(".finder button").click();
      await page.waitForURL("**/businesses?**");
      await page.locator(".tile").first().waitFor();
      assert.equal(await page.locator(".tile").count(), 1);
    }
    if (path === "businesses") {
      assert.equal(await page.locator(".tiles .tile").count(), 30);
      await page.getByRole("button", { name: /View 30 more/ }).click();
      assert.equal(await page.locator(".tiles .tile").count(), 60);
      assert.equal(await page.getByText("Ota", { exact: true }).count(), 0);
    }
    if (path === "advertise") {
      assert.equal(await page.locator("#packages .planrow > *").count(), 3);
      assert.ok(await page.getByRole("link", { name: /Advertising Rules/ }).count());
      await page.locator("#build fieldset .actions button").click();
      assert.ok(await page.getByRole("alert").filter({ hasText: "Please" }).count());
      for (const name of ["name", "description", "location"])
        await page.locator("[name=" + name + "]").fill("Test preview");
      for (let i = 0; i < 3; i++)
        await page.locator("#build fieldset .actions button:not(.gold)").click();
      await page.locator("#preview").waitFor({ timeout: 3000 });
    }
    if (path === "about") {
      assert.equal(await page.locator(".teamgrid > *").count(), 12);
      assert.equal(await page.getByRole("button", { name: /whole team/i }).count(), 0);
      assert.equal(await page.getByText("Recently Viewed").count(), 0);
      assert.equal(await page.locator(".facts3").evaluate((e) => new Set([...e.children].map((c) => Math.round(c.getBoundingClientRect().top))).size), 1);
    }
    if (path === "businesses/sample3") {
      assert.ok(await page.getByText("Reviews and ratings").count());
      await page.getByLabel("Your name").fill("Tester");
      await page.getByRole("button", { name: /5 stars?/i }).first().click().catch(() => {});
      await page.getByPlaceholder("How was your experience?").fill("Great");
    }
    if (path === "advertise") {
      assert.equal(await page.locator(".voice").count(), 4);
      assert.ok(await page.getByRole("heading", { name: "How we review adverts" }).count());
    }
    if (path === "businesses/sample3") {
      assert.ok(await page.getByRole("heading", { name: /Opening hours/ }).count());
      assert.equal(await page.locator(".hoursbox tr").count(), 7);
    }
    if (path === "") {
      assert.equal(await page.getByText("Recently Viewed").count(), 0);
      assert.equal(await page.locator(".foot .social > *").count(), 8);
      const before = await page.evaluate(() => document.documentElement.dataset.theme || "light");
      await page.locator(".themebtn").click();
      assert.notEqual(await page.evaluate(() => document.documentElement.dataset.theme), before);
      await page.reload();
      assert.equal(await page.evaluate(() => document.documentElement.dataset.theme), "dark");
      await page.locator(".themebtn").click();
    }
    if (path === "pay") {
      await page.getByRole("link", { name: "Message our representative" }).waitFor();
      await page.getByText("Coming soon", { exact: true }).waitFor();
    }
    if (path === "contact")
      for (const el of await page.locator("summary").all()) await el.click();
  }
  console.log(width, "passed");
  await page.close();
}
await browser.close();
