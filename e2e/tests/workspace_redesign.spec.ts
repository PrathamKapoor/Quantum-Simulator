import { test, expect } from "@playwright/test";
import { gotoPage } from "./helpers";

test("Bell preset, density mode and exact results", async ({ page }) => {
  await gotoPage(page, "Circuit Studio");
  await page.getByRole("button", {name:"Bell pair", exact:true}).click();
  await page.getByLabel("Simulation mode").selectOption("density_matrix");
  await page.getByRole("button", {name:"Run circuit"}).click();
  await expect(page.getByText("Exact computational-basis probabilities")).toBeVisible();
  const table = page.locator(".panel", {hasText:"Measurement distribution"}).locator("tbody tr");
  await expect(table).toHaveCount(2);
  expect((await table.locator("td:first-child").allTextContents()).sort()).toEqual(["00", "11"]);
  await page.getByLabel("Depolarizing probability").fill("0.2");
  await expect(page.getByRole("status")).toContainText("Run again");
  await page.getByRole("button", {name:"Run circuit"}).click();
  await expect(table).toHaveCount(4);
});

test("arbitrary operands, aligned operation cells and undo", async ({ page }) => {
  await gotoPage(page, "Circuit Studio");
  await page.getByRole("button", {name:"Clear all"}).click();
  await page.getByRole("button", {name:"H", exact:true}).click();
  await page.getByRole("button", {name:"place H on qubit 0"}).click();
  await page.getByRole("button", {name:"CX", exact:true}).click();
  await page.getByLabel("Second operand").selectOption("2");
  await page.getByRole("button", {name:"place CX on qubit 0"}).click();
  await expect(page.getByRole("button", {name:"Remove CX operation 4 on qubit 2"})).toBeVisible();
  await page.getByRole("button", {name:"Run circuit"}).click();
  const table = page.locator(".panel", {hasText:"Measurement distribution"}).locator("tbody tr");
  await expect(table).toHaveCount(2);
  expect((await table.locator("td:first-child").allTextContents()).sort()).toEqual(["000", "101"]);
  await page.getByRole("button", {name:"Undo last"}).click();
  await expect(page.getByRole("status")).toContainText("Run again");
});
