import { test, expect } from "@playwright/test";
import { ErrorMonitor } from "./helpers";

test("keyboard-first workspace search and escape", async ({ page }) => {
  const monitor = ErrorMonitor.attach(page);
  await page.goto("/");
  await page.keyboard.press("Control+k");
  const dialog = page.getByRole("dialog", { name: "Find a workspace" });
  await expect(dialog).toBeVisible();
  const search = dialog.getByRole("textbox");
  await expect(search).toBeFocused();
  await search.fill("no-such-workspace");
  await expect(dialog.getByText("No matching workspaces.")).toBeVisible();
  await search.fill("network");
  await expect(dialog.getByRole("button", { name: /Network Studio/ })).toBeVisible();
  await search.press("Enter");
  await expect(page.locator("h1.page-title")).toHaveText("Network Studio");
  await page.getByRole("button", {name: "Search workspaces"}).click();
  await expect(dialog).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(dialog).not.toBeVisible();
  await expect(page.getByRole("button", {name: "Search workspaces"})).toBeFocused();
  monitor.assertClean();
});

test("dashboard Bell hero executes real simulation", async ({ page }) => {
  const monitor = ErrorMonitor.attach(page);
  await page.goto("/");
  await expect(page.getByRole("img", {name: /Hadamard on qubit/})).toBeVisible();
  await page.screenshot({path:"screenshots/reference-dashboard.png"});
  await page.getByRole("button", {name:"Run Bell demo"}).click();
  await expect(page.getByText("Latest demo output")).toBeVisible();
  await expect(page.locator("pre").last()).toContainText('"counts"');
  monitor.assertClean();
});

test("mobile dashboard and reduced motion", async ({ page }) => {
  await page.setViewportSize({width:390,height:844});
  await page.emulateMedia({reducedMotion:"reduce"});
  await page.goto("/");
  await expect(page.getByRole("heading", {name:"QuantumLab"})).toBeVisible();
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow).toBeLessThanOrEqual(2);
  const motion = await page.locator(".bell-line").first().evaluate(el => getComputedStyle(el, "::after").animationName);
  expect(motion).toBe("none");
  await page.screenshot({path:"screenshots/reference-mobile.png",fullPage:true});
  await page.getByRole("button", {name:"Search workspaces"}).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.getByRole("textbox").fill("Circuit");
  await page.getByRole("button", {name:/Circuit Studio/}).click();
  await expect(page.locator("h1.page-title")).toHaveText("Circuit Studio");
});
