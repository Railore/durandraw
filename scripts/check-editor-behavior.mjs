import assert from "node:assert/strict";

import { chromium } from "playwright";

const browser = await chromium.launch({
  executablePath: process.env.CHROME_BIN,
});

try {
  const page = await browser.newPage();
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.setDefaultTimeout(6000);
  await page.goto(process.env.APP_URL || "http://localhost:3001/");

  const canvas = page.locator(
    ".drawing-pane > .excalidraw-app canvas.interactive",
  );
  await page.waitForFunction(
    () => window.h?.app?.canvas?.isConnected && !window.h.state.isLoading,
  );
  await canvas.click({ position: { x: 200, y: 200 } });

  const elements = () => page.evaluate(() => window.h.elements);
  const count = async (expected) =>
    page.waitForFunction(
      (n) => window.h.elements.filter((el) => !el.isDeleted).length === n,
      expected,
      { timeout: 6000 },
    );
  const drawRectangle = async (start, end) => {
    await page.keyboard.press("r");
    await page.mouse.move(start.x, start.y);
    await page.mouse.down();
    await page.mouse.move(end.x, end.y, { steps: 6 });
    await page.mouse.up();
  };

  // Draw, drag, and validate both geometry and undo/redo via user shortcuts.
  await drawRectangle({ x: 300, y: 300 }, { x: 420, y: 400 });
  await count(1);
  const [rectangle] = await elements();
  assert.equal(rectangle.type, "rectangle");
  assert.equal(rectangle.width, 120);
  assert.equal(rectangle.height, 100);

  await page.keyboard.press("v");
  await page.mouse.move(350, 350);
  await page.mouse.down();
  await page.mouse.move(390, 380, { steps: 4 });
  await page.mouse.up();
  const atOffset = (dx, dy) =>
    page.waitForFunction(
      ({ id, x, y }) => {
        const [shape] = window.h.elements;
        return shape?.id === id && shape.x === x && shape.y === y;
      },
      { id: rectangle.id, x: rectangle.x + dx, y: rectangle.y + dy },
    );
  await atOffset(40, 30);

  await page.keyboard.press("Control+z");
  await atOffset(0, 0);
  await page.keyboard.press("Control+Shift+z");
  await atOffset(40, 30);

  // Select with a marquee and delete using the keyboard.
  await page.keyboard.press("Escape");
  await page.mouse.move(320, 310);
  await page.mouse.down();
  await page.mouse.move(480, 450, { steps: 5 });
  await page.mouse.up();
  assert.deepEqual(
    await page.evaluate(() => Object.keys(window.h.state.selectedElementIds)),
    [rectangle.id],
  );
  await page.keyboard.press("Delete");
  await count(0);
  // Exercise the UI action panels separately from the keyboard shortcuts.
  await page.getByTestId("button-undo").click();
  await count(1);
  await atOffset(40, 30);
  await page.getByTestId("button-redo").click();
  await count(0);
  await page.getByTestId("button-undo").click();
  await count(1);
  await atOffset(40, 30);

  // Text is entered and committed through actual keyboard input.
  await page.keyboard.press("t");
  await page.mouse.click(550, 320);
  await page.keyboard.type("Regression text");
  await page.keyboard.press("Control+Enter");
  await page.waitForFunction(() => !window.h.state.editingTextElement);
  await count(2);
  const text = (await elements()).find((element) => element.type === "text");
  assert.ok(text);
  assert.equal(text.text, "Regression text");
  assert.deepEqual(errors, []);

  process.stdout.write(
    "Drawing, dragging, undo/redo, selection, deletion, and text editing passed\n",
  );
} finally {
  await browser.close();
}
