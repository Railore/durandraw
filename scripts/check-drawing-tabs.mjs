import assert from "node:assert/strict";

import { chromium } from "playwright";

const browser = await chromium.launch({
  executablePath: process.env.CHROME_BIN,
});
try {
  const page = await browser.newPage();
  page.on("pageerror", (e) => console.error(e.message));
  await page.goto(process.env.APP_URL || "http://localhost:3001/");
  const main = page.locator(
    ".drawing-pane > .excalidraw-app canvas.interactive",
  );
  const ready = () =>
    page.waitForFunction(
      () => window.h?.app?.canvas?.isConnected && !window.h.state.isLoading,
    );
  await ready();
  const draw = async (x) => {
    await page.keyboard.press("r");
    await page.mouse.move(x, 300);
    await page.mouse.down();
    await page.mouse.move(x + 120, 420, { steps: 6 });
    await page.mouse.up();
  };
  await main.click({ position: { x: 200, y: 200 } });
  await draw(300);
  const count = async (key, n) =>
    page.waitForFunction(
      ([k, expected]) =>
        JSON.parse(localStorage.getItem(k) || "[]").length === expected,
      [key, n],
      { timeout: 6000 },
    );
  await count("excalidraw", 1);
  await page.getByTitle("New drawing tab").click();
  await ready();
  assert.equal(await page.locator("iframe[data-drawing]").count(), 0);
  assert.equal(await main.count(), 1);
  await main.click({ position: { x: 200, y: 200 } });
  const id = await page.evaluate(
    () => JSON.parse(localStorage.getItem("excalidraw-open-drawings")).active,
  );
  await draw(550);
  await count(`excalidraw:${id}`, 1);
  const tabs = page.locator(".drawing-tab button:first-child");
  await tabs.first().click();
  await ready();
  await tabs.last().dblclick();
  const nameInput = page.getByRole("textbox", { name: "Rename drawing tab" });
  await nameInput.fill("  Second drawing  ");
  await nameInput.press("Enter");
  await page
    .getByRole("button", { name: "Second drawing", exact: true })
    .waitFor();
  await tabs.last().press("F2");
  await nameInput.fill("Discarded name");
  await nameInput.press("Escape");
  assert.equal(await tabs.last().textContent(), "Second drawing");
  await tabs.first().click();
  await ready();
  await page.keyboard.press("Control+z");
  await count("excalidraw", 0);
  await count(`excalidraw:${id}`, 1);
  await tabs.last().click();
  await ready();
  await tabs.first().click();
  await ready();
  assert.equal(
    await page.evaluate(() => window.h.history.isRedoStackEmpty),
    false,
  );
  await page.keyboard.press("Control+Shift+z");
  await count("excalidraw", 1);
  await tabs.last().click();
  await page.reload();
  await ready();
  assert.equal(await tabs.last().getAttribute("aria-current"), "true");
  assert.equal(await tabs.last().textContent(), "Second drawing");
  await count(`excalidraw:${id}`, 1);
  page.once("dialog", (dialog) => dialog.accept());
  await page.locator(".drawing-tab button:nth-child(2)").last().click();
  await main.waitFor();
  assert.equal(await tabs.count(), 1);
  process.stdout.write(
    "Independent scenes, tab rename, undo, reload and close passed\n",
  );

  await page.evaluate(() => localStorage.setItem("excalidraw-theme", "dark"));
  await page.reload();
  await page.locator(".theme--dark canvas.interactive").waitFor();
  await ready();
  await main.evaluate((canvas) => {
    const dataTransfer = new DataTransfer();
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100">
      <rect width="100" height="100" fill="#1971c2"/></svg>`;
    dataTransfer.items.add(
      new File([svg], "blue.svg", { type: "image/svg+xml" }),
    );
    canvas.dispatchEvent(
      new DragEvent("drop", {
        bubbles: true,
        clientX: 500,
        clientY: 400,
        dataTransfer,
      }),
    );
  });
  const checkBlue = () =>
    page.waitForFunction(
      () => {
        const canvas = document.querySelector("canvas.static");
        const bounds = canvas.getBoundingClientRect();
        const [r, g, b] = canvas
          .getContext("2d")
          .getImageData(500 - bounds.left, 400 - bounds.top, 1, 1).data;
        return r === 25 && g === 113 && b === 194;
      },
      null,
      { timeout: 6000 },
    );
  await checkBlue();
  await page.getByTitle("New drawing tab").click();
  await ready();
  assert.equal(await page.evaluate(() => window.h.elements.length), 0);
  await tabs.first().click();
  await ready();
  await checkBlue();
  const activeCanvas = await main.elementHandle();
  const closeInactive = page.locator(".drawing-tab button:nth-child(2)").last();
  page.once("dialog", (dialog) => dialog.dismiss());
  await closeInactive.click();
  assert.equal(await tabs.count(), 2);
  page.once("dialog", (dialog) => dialog.accept());
  await closeInactive.click();
  assert.equal(await tabs.count(), 1);
  assert.equal(
    await activeCanvas.evaluate(
      (canvas) => canvas === window.h.app.interactiveCanvas,
    ),
    true,
    "Closing an inactive tab must preserve the editor",
  );
  await checkBlue();
  process.stdout.write(
    "Imported SVG retained its exact blue on the dark canvas\n",
  );
} finally {
  await browser.close();
}
