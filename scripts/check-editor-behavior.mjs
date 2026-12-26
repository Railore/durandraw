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

  await page.getByRole("button", { name: "Help", exact: true }).click();
  const help = page.getByRole("dialog").filter({
    has: page.getByRole("heading", { name: "Help", exact: true }),
  });
  await help.getByRole("heading", { name: "Keyboard shortcuts" }).waitFor();
  const zoomInShortcut = help.locator(".HelpDialog__shortcut", {
    hasText: "Zoom in",
  });
  assert.equal(await zoomInShortcut.locator("kbd").last().textContent(), "+");
  await page.keyboard.press("Escape");
  await help.waitFor({ state: "hidden" });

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

  await page.evaluate(() =>
    window.h.app.setAppState({ openDialog: { name: "imageExport" } }),
  );
  const background = page.locator("#exportBackgroundSwitch");
  await background.waitFor();
  const initialBackground = await background.isChecked();
  await background.press("Space");
  await page.waitForFunction(
    (initial) => window.h.state.exportBackground === !initial,
    initialBackground,
  );
  assert.equal(await background.isChecked(), !initialBackground);
  await page.locator('label[for="exportBackgroundSwitch"]').click();
  await page.waitForFunction(
    (initial) => window.h.state.exportBackground === initial,
    initialBackground,
  );
  assert.equal(await background.isChecked(), initialBackground);
  await page.keyboard.press("Escape");
  await background.waitFor({ state: "hidden" });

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

  // Verify the panel actions on a mixed selection, including layer order.
  await page.keyboard.press("Escape");
  await drawRectangle({ x: 810, y: 460 }, { x: 920, y: 550 });
  await count(3);
  const top = (await elements()).at(-1);
  assert.equal(top.type, "rectangle");
  await page.locator('label[title="Bold"]').click();
  await page.waitForFunction(
    (width) => window.h.elements.at(-1).strokeWidth > width,
    top.strokeWidth,
  );
  const opacity = page.getByTestId("opacity");
  await opacity.press("ArrowLeft");
  await page.waitForFunction(() => window.h.elements.at(-1).opacity === 90);
  assert.equal(await opacity.inputValue(), "90");
  await page.getByTestId("button-undo").click();
  await page.waitForFunction(() => window.h.elements.at(-1).opacity === 100);
  assert.equal(await opacity.inputValue(), "100");
  await page.getByTitle(/^Send to back/).click();
  await page.waitForFunction((id) => window.h.elements[0].id === id, top.id);
  await page.getByTitle(/^Bring to front/).click();
  await page.waitForFunction(
    (id) => window.h.elements.at(-1).id === id,
    top.id,
  );
  await page.keyboard.press("Control+a");
  await page.getByRole("button", { name: "Align left", exact: true }).click();
  await page.waitForFunction(() => {
    const shapes = window.h.elements.filter((el) => !el.isDeleted);
    return shapes.every((el) => el.x === shapes[0].x);
  });
  await page.keyboard.press("Control+z");
  await page.waitForFunction((x) => window.h.elements.at(-1).x === x, top.x);
  await page.keyboard.press("Control+a");
  await page
    .getByRole("button", { name: "Distribute horizontally", exact: true })
    .click();
  await page.waitForFunction(() => {
    const [left, middle, right] = window.h.elements
      .filter((el) => !el.isDeleted)
      .sort((a, b) => a.x - b.x);
    const firstGap = middle.x - left.x - left.width;
    const secondGap = right.x - middle.x - middle.width;
    return firstGap > 0 && Math.abs(firstGap - secondGap) < 0.01;
  });
  const clickAction = (name) =>
    page.getByRole("button", { name, exact: true }).click();
  await clickAction("Group selection");
  await page.waitForFunction(() =>
    window.h.elements.every((el) => el.groupIds.length === 1),
  );
  await clickAction("Ungroup selection");
  await page.waitForFunction(() =>
    window.h.elements.every((el) => !el.groupIds.length),
  );
  await clickAction("Duplicate");
  await count(6);
  await clickAction("Delete");
  await count(3);

  // Both arrowheads share the same picker, but update different action data.
  await page.keyboard.press("a");
  await page.mouse.move(350, 470);
  await page.mouse.down();
  await page.mouse.move(510, 470, { steps: 6 });
  await page.mouse.up();
  await count(4);
  const arrow = (await elements()).at(-1);
  assert.equal(arrow.type, "arrow");
  await page.waitForFunction(
    () => !window.h.state.newElement && !window.h.state.multiElement,
  );
  const endPicker = page.getByRole("button", { name: "arrowhead_end" });
  await endPicker.click();
  const endDialog = page.getByRole("dialog", { name: "arrowhead_end" });
  await endDialog.waitFor();
  await page.keyboard.press("e");
  await page.waitForFunction(
    () => window.h.elements.at(-1).endArrowhead === "triangle",
  );
  const triangle = endDialog.getByRole("button", {
    name: "Triangle",
    exact: true,
  });
  await page.waitForFunction(
    () => document.activeElement?.getAttribute("aria-label") === "Triangle",
  );
  assert.equal(await triangle.getAttribute("aria-pressed"), "true");
  await page.keyboard.press("Escape");
  await endDialog.waitFor({ state: "hidden" });
  await page.getByTestId("button-undo").click();
  await page.waitForFunction(
    ({ id, endArrowhead }) =>
      window.h.elements.find((el) => el.id === id)?.endArrowhead ===
      endArrowhead,
    arrow,
  );
  await clickAction("arrowhead_start");
  const startDialog = page.getByRole("dialog", { name: "arrowhead_start" });
  await startDialog.waitFor();
  await page.keyboard.press("a");
  await page.waitForFunction(
    () => window.h.elements.at(-1).startArrowhead === "circle",
  );
  await startDialog.getByRole("button", { name: "Circle (outline)" }).click();
  await page.waitForFunction(
    () => window.h.elements.at(-1).startArrowhead === "circle_outline",
  );
  await page.keyboard.press("Enter");
  await startDialog.waitFor({ state: "hidden" });

  await page.locator('[data-openpopup="elementStroke"]').click();
  await page.getByTestId("color-blue").click();
  const swatchStroke = await page.evaluate(
    () => window.h.elements.at(-1).strokeColor,
  );
  assert.notEqual(swatchStroke, arrow.strokeColor);
  const swatch = page.getByTestId("color-violet");
  const strokePicks = page
    .locator(".color-picker-container")
    .filter({ has: page.locator('[data-openpopup="elementStroke"]') })
    .locator(".top-picks-dnd");
  const pick = (index) =>
    strokePicks.locator(`[data-top-pick-index="${index}"]`);
  const dragColor = async (from, to) => {
    const source = await from.boundingBox();
    const target = await to.boundingBox();
    assert.ok(source && target);
    await page.mouse.move(
      source.x + source.width / 2,
      source.y + source.height / 2,
    );
    await page.mouse.down();
    await page.mouse.move(
      target.x + target.width / 2,
      target.y + target.height / 2,
      { steps: 8 },
    );
    await page.locator(".top-picks-dnd.is-dnd-active").waitFor();
    await page.mouse.up();
  };
  const violet = await swatch.evaluate((button) =>
    button.style.getPropertyValue("--swatch-color"),
  );
  await dragColor(swatch, pick(0));
  await page.waitForFunction(
    (color) => window.h.state.colorTopPicks.elementStroke?.[0] === color,
    violet,
  );
  const strokeBeforeInput = await page.evaluate(
    () => window.h.elements.at(-1).strokeColor,
  );
  const colorInput = page.locator(".color-picker-input");
  await colorInput.fill("notacolor");
  assert.equal(await colorInput.getAttribute("aria-invalid"), "true");
  assert.equal(
    await page.evaluate(() => window.h.elements.at(-1).strokeColor),
    strokeBeforeInput,
  );
  await colorInput.fill("12a34b");
  await page.waitForFunction(
    () => window.h.elements.at(-1).strokeColor === "#12a34b",
  );
  assert.equal(await colorInput.getAttribute("aria-invalid"), "false");
  await page.locator('[data-openpopup="elementStroke"]').click();
  await colorInput.waitFor({ state: "hidden" });
  await dragColor(pick(0), pick(2));
  await page.waitForFunction(
    (color) => window.h.state.colorTopPicks.elementStroke?.[2] === color,
    violet,
  );

  // The drag controller suppresses clicks for 100 ms after a drop.
  await page.waitForTimeout(110);
  await page.keyboard.press("Escape");
  await page.keyboard.press("t");
  await page.getByTestId("font-family-show-fonts").click();
  await page.waitForFunction(() => window.h.state.openPopup === "fontFamily");
  const font = page.locator('.dropdown-menu.fonts button[title="Nunito"]');
  await font.waitFor();
  const family = await font.getAttribute("value");
  assert.ok(family);
  await font.click();
  await page.waitForFunction(
    (value) => String(window.h.state.currentItemFontFamily) === value,
    family,
  );
  assert.deepEqual(errors, []);

  process.stdout.write(
    "Drawing, history, text editing, arrangement, styles, arrowheads, colors, fonts and shortcut help passed\n",
  );
} finally {
  await browser.close();
}
