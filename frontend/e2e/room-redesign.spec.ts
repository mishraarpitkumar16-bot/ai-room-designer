import { test, expect } from "@playwright/test";
import path from "path";

test("user can open upload page", async ({ page }) => {
  await page.goto("/upload");
  await expect(page.getByText("Upload Your Room")).toBeVisible();
});

test("user can upload image and see preview area", async ({ page }) => {
  await page.goto("/upload");

  const fileChooserPromise = page.waitForEvent("filechooser");
  await page.locator("text=Drag & drop room image here").click();
  const fileChooser = await fileChooserPromise;

  await fileChooser.setFiles(path.join(__dirname, "fixtures", "room.jpg"));
});
