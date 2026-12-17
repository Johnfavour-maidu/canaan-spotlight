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
      path,
    );
    if (!path) {
      await page.screenshot({ path: "/tmp/" + width + ".png" });
      if (width < 800) await page.getByLabel("Menu", { exact: true }).click();
      await page.locator("input[name=q]").fill("burger");
      await page.locator(".search button").click();
      await page.waitForURL("**/businesses?**");
      assert.equal(await page.locator(".card").count(), 1);
    }
    if (path === "businesses") {
      await page.locator("select").selectOption("Fashion");
      await page.locator(".search button").click();
      await page.waitForURL("**/businesses?**");
      assert.equal(await page.locator(".card").count(), 3);
    }
    if (path === "advertise") {
      await page.locator("fieldset .actions button").click();
      assert.ok(await page.getByRole("alert").filter({ hasText: "Please" }).count());
      for (const name of ["name", "description", "location"])
        await page.locator("[name=" + name + "]").fill("Test preview");
      for (let i = 0; i < 3; i++)
        await page.getByRole("button", { name: "Continue" }).click();
      await page.locator("#preview").waitFor({ timeout: 3000 });
    }
    if (path === "pay") {
      assert.equal(await page.locator("fieldset input:not([type=radio]):enabled").count(), 0);
      await page.getByRole("button", { name: "Pay" }).click();
      await page.getByText("You have not been charged").waitFor();
    }
    if (path === "contact")
      for (const el of await page.locator("summary").all()) await el.click();
  }
  console.log(width, "passed");
  await page.close();
}
await browser.close();
