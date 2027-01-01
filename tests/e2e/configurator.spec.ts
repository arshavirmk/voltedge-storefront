import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Locator, type Page } from "@playwright/test";

const WORKBENCH_LABEL = "Interactive 3D preview of a 12-way demonstration distribution board";
const BAYS_LABEL = "Panel bays";

interface ErrorTracker {
  consoleErrors: string[];
  pageErrors: string[];
}

function trackErrors(page: Page): ErrorTracker {
  const tracker: ErrorTracker = { consoleErrors: [], pageErrors: [] };
  page.on("console", (message) => {
    if (message.type() === "error") tracker.consoleErrors.push(message.text());
  });
  page.on("pageerror", (error) => tracker.pageErrors.push(error.message));
  return tracker;
}

function expectNoErrors(tracker: ErrorTracker) {
  expect(tracker.pageErrors, "Uncaught page errors").toEqual([]);
  expect(tracker.consoleErrors, "Browser console errors").toEqual([]);
}

async function blockWebGL(page: Page) {
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (
      this: HTMLCanvasElement,
      contextId: string,
      ...args: unknown[]
    ) {
      if (contextId === "webgl" || contextId === "webgl2" || contextId === "experimental-webgl") {
        return null;
      }
      return (original as (...params: unknown[]) => unknown).apply(this, [contextId, ...args]);
    } as unknown as typeof HTMLCanvasElement.prototype.getContext;
  });
}

async function openConfigurator(page: Page) {
  const section = page.locator("#configurator");
  await page.goto("/");
  await section.scrollIntoViewIfNeeded();
  await expect(section.getByRole("button", { name: "Add 20A MCB to next free bay" })).toBeVisible();
  await expect(section.getByRole("status")).toContainText("Starter layout loaded");
  return section;
}

function summaryValue(section: Locator, label: string) {
  return section
    .locator("aside")
    .getByText(label, { exact: true })
    .locator("xpath=following-sibling::p");
}

async function expectConfiguratorA11y(page: Page) {
  const results = await new AxeBuilder({ page })
    .include("#configurator")
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22a", "wcag22aa"])
    .analyze();
  const summary = results.violations
    .map((violation) => {
      const targets = violation.nodes
        .slice(0, 6)
        .map((node) => node.target.join(" "))
        .join(" | ");
      return `- ${violation.id} [${violation.impact ?? "unknown"}] ${violation.help} -> ${targets}`;
    })
    .join("\n");
  expect(results.violations, `Configurator accessibility violations:\n${summary}`).toEqual([]);
}

async function expectCanvasReady(section: Locator) {
  const preview = section.getByRole("img", { name: WORKBENCH_LABEL });
  await expect(preview).toBeVisible();
  await expect
    .poll(() =>
      preview.locator("canvas").evaluate((canvas) => {
        const element = canvas as HTMLCanvasElement;
        return Boolean(element.getContext("webgl2") ?? element.getContext("webgl"));
      }),
    )
    .toBe(true);
  return preview;
}

test.describe("Configurator 3D workbench", () => {
  test("renders the 3D canvas and supports tray, finish, cover, zoom and keyboard view controls", async ({
    page,
  }) => {
    const errors = trackErrors(page);
    const section = await openConfigurator(page);
    const preview = await expectCanvasReady(section);
    const tab3d = section.getByRole("button", { name: "3D workbench" });
    const tabSchematic = section.getByRole("button", { name: "Schematic", exact: true });

    await expect(tab3d).toBeEnabled();
    await expect(tab3d).toHaveAttribute("aria-pressed", "true");

    await section.getByRole("button", { name: "Zoom in" }).click();
    await section.getByRole("button", { name: "Zoom out" }).click();
    await section.getByRole("button", { name: "Reset 3D view" }).click();
    await expect(section.getByRole("status")).toHaveText("3D camera reset.");

    const cobalt = section.getByRole("button", { name: "Cobalt enclosure finish" });
    await cobalt.click();
    await expect(cobalt).toHaveAttribute("aria-pressed", "true");

    const cover = section.getByRole("button", { name: "Cover closed" });
    await expect(cover).toHaveAttribute("aria-pressed", "false");
    await cover.click();
    await expect(section.getByRole("button", { name: "Cover lifted" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );

    await section.getByRole("button", { name: "Add 20A MCB to next free bay" }).click();
    await expect(section.getByRole("status")).toHaveText("20A MCB placed in bay 10.");
    await expect(summaryValue(section, "Ways used")).toHaveText("10/12");
    await expect(summaryValue(section, "Devices")).toHaveText("08");

    await tab3d.focus();
    await page.keyboard.press("ArrowRight");
    await expect(tabSchematic).toBeFocused();
    await expect(tabSchematic).toHaveAttribute("aria-pressed", "true");
    await expect(section.getByRole("list", { name: BAYS_LABEL })).toBeVisible();
    await expect(preview).toHaveCount(0);

    await page.keyboard.press("ArrowLeft");
    await expect(tab3d).toBeFocused();
    await expect(tab3d).toHaveAttribute("aria-pressed", "true");
    await expect(section.getByRole("img", { name: WORKBENCH_LABEL })).toBeVisible();

    expectNoErrors(errors);
  });

  test("falls back to the schematic when the WebGL context is lost", async ({ page }) => {
    const errors = trackErrors(page);
    const section = await openConfigurator(page);
    const preview = await expectCanvasReady(section);

    await preview.locator("canvas").evaluate((canvas) => {
      canvas.dispatchEvent(new Event("webglcontextlost", { cancelable: true }));
    });

    await expect(section.getByRole("button", { name: "Schematic", exact: true })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await expect(section.getByRole("button", { name: "3D workbench" })).toBeDisabled();
    await expect(section.getByRole("list", { name: BAYS_LABEL })).toBeVisible();
    await expect(section.getByRole("status")).toHaveText(
      "3D preview was interrupted — switched to the schematic.",
    );
    await expect(section.getByRole("img", { name: WORKBENCH_LABEL })).toHaveCount(0);

    expect(errors.pageErrors).toEqual([]);
  });

  test("contains a Canvas initialization failure and switches to the schematic", async ({ page }) => {
    await page.addInitScript(() => {
      const original = HTMLCanvasElement.prototype.getContext;
      let webglCalls = 0;
      HTMLCanvasElement.prototype.getContext = function (
        this: HTMLCanvasElement,
        contextId: string,
        ...args: unknown[]
      ) {
        if (contextId === "webgl" || contextId === "webgl2" || contextId === "experimental-webgl") {
          webglCalls += 1;
          if (webglCalls === 1) return {} as WebGLRenderingContext;
          return null;
        }
        return (original as (...params: unknown[]) => unknown).apply(this, [contextId, ...args]);
      } as unknown as typeof HTMLCanvasElement.prototype.getContext;
    });

    const errors = trackErrors(page);
    await page.goto("/");
    const section = page.locator("#configurator");
    await section.scrollIntoViewIfNeeded();
    await expect(section.getByRole("button", { name: "Add 20A MCB to next free bay" })).toBeVisible();
    await expect(section.getByRole("status")).toHaveText(
      "3D preview couldn’t start — switched to the schematic.",
    );
    await expect(section.getByRole("button", { name: "Schematic", exact: true })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await expect(section.getByRole("button", { name: "3D workbench" })).toBeDisabled();
    await expect(section.getByRole("list", { name: BAYS_LABEL })).toBeVisible();
    await expect(section.getByRole("img", { name: WORKBENCH_LABEL })).toHaveCount(0);
    await expect(section.getByRole("status")).toBeVisible();

    expect(errors.pageErrors).toEqual([]);
  });
});

test.describe("Configurator schematic fallback", () => {
  test.beforeEach(async ({ page }) => {
    await blockWebGL(page);
  });

  test("starts without WebGL, edits the layout, handles overflow, and restores the starter layout", async ({
    page,
  }) => {
    const errors = trackErrors(page);
    const section = await openConfigurator(page);
    const tab3d = section.getByRole("button", { name: "3D workbench" });
    const tabSchematic = section.getByRole("button", { name: "Schematic", exact: true });
    const bays = section.getByRole("list", { name: BAYS_LABEL });

    await expect(tab3d).toBeDisabled();
    await expect(tabSchematic).toHaveAttribute("aria-pressed", "true");
    await expect(section.getByText("3D unavailable — using schematic")).toBeVisible();
    await expect(section.getByRole("img", { name: WORKBENCH_LABEL })).toHaveCount(0);
    await expect(bays.locator(":scope > li")).toHaveCount(10);
    await expect(bays.getByRole("button")).toHaveCount(10);
    await expect(bays.getByRole("button", { name: "Empty bay 10", exact: true })).toBeDisabled();

    const rcd = bays.getByRole("button", { name: "BP-RCD63 63A RCD, bays 03 to 04", exact: true });
    await rcd.click();
    await expect(rcd).toHaveAttribute("aria-pressed", "true");
    await expect(section.getByRole("status")).toHaveText("63A RCD selected in bay 03.");

    await section.getByRole("button", { name: "Pick a specific bay for Type 2 SPD" }).click();
    await expect(section.getByRole("status")).toContainText("Type 2 SPD selected");
    const placeAtBay11 = bays.getByRole("button", {
      name: "Place Type 2 SPD starting at bay 11",
      exact: true,
    });
    await expect(bays.getByRole("button", { name: "Place Type 2 SPD starting at bay 10" })).toBeEnabled();
    await expect(placeAtBay11).toBeEnabled();
    await expect(
      bays.getByRole("button", { name: "Bay 12 cannot fit Type 2 SPD", exact: true }),
    ).toBeDisabled();
    await expectConfiguratorA11y(page);

    await placeAtBay11.click();
    await expect(section.getByRole("status")).toHaveText("Type 2 SPD placed in bays 11–12.");
    await expect(
      bays.getByRole("button", { name: "BP-SPD2 Type 2 SPD, bays 11 to 12", exact: true }),
    ).toHaveAttribute("aria-pressed", "true");
    await expect(summaryValue(section, "Ways used")).toHaveText("11/12");
    await expect(summaryValue(section, "Free bays")).toHaveText("01");
    await expect(summaryValue(section, "Devices")).toHaveText("08");

    await section.getByRole("button", { name: "Add 20A MCB to next free bay" }).click();
    await expect(section.getByRole("status")).toContainText("20A MCB placed in bay 10.");
    await expect(
      bays.getByRole("button", { name: "BP-1P20 20A MCB, bays 10 to 10", exact: true }),
    ).toHaveAttribute("aria-pressed", "true");
    await expect(summaryValue(section, "Ways used")).toHaveText("12/12");
    await expect(summaryValue(section, "Free bays")).toHaveText("00");
    await expect(summaryValue(section, "Devices")).toHaveText("09");

    await section.getByRole("button", { name: "Add 20A MCB to next free bay" }).click();
    await expect(section.getByRole("status")).toHaveText(
      "No contiguous 1-bay space left for the 20A MCB. Remove a module or clear the panel.",
    );

    await section.getByRole("button", { name: /^Remove 63A RCD from bay 03/ }).click();
    await expect(section.getByRole("status")).toHaveText("63A RCD removed from the panel.");
    await expect(bays.getByRole("button", { name: "Empty bay 03", exact: true })).toBeVisible();
    await expect(bays.getByRole("button", { name: "Empty bay 04", exact: true })).toBeVisible();
    await expect(summaryValue(section, "Ways used")).toHaveText("10/12");

    await section.getByRole("button", { name: "Pick a specific bay for 63A RCD" }).click();
    await expect(
      bays.getByRole("button", { name: "Place 63A RCD starting at bay 03", exact: true }),
    ).toBeEnabled();
    await expect(
      bays.getByRole("button", { name: "Bay 04 cannot fit 63A RCD", exact: true }),
    ).toBeDisabled();
    await bays.getByRole("button", { name: "Place 63A RCD starting at bay 03", exact: true }).click();
    await expect(section.getByRole("status")).toHaveText("63A RCD placed in bays 03–04.");

    await section.getByRole("button", { name: "Reset", exact: true }).click();
    await expect(section.getByRole("status")).toHaveText("Starter layout restored.");
    await expect(summaryValue(section, "Ways used")).toHaveText("9/12");
    await expect(summaryValue(section, "Free bays")).toHaveText("03");
    await expect(
      bays.getByRole("button", { name: "BP-RCD63 63A RCD, bays 03 to 04", exact: true }),
    ).toBeVisible();

    await section.getByRole("button", { name: "Clear panel" }).click();
    await expect(section.getByRole("status")).toHaveText("Panel cleared — add modules from the tray.");
    await expect(section.getByText("The panel is empty.")).toBeVisible();
    await expect(summaryValue(section, "Ways used")).toHaveText("0/12");
    await expect(summaryValue(section, "Free bays")).toHaveText("12");
    await expect(summaryValue(section, "Devices")).toHaveText("00");
    await expect(section.getByRole("button", { name: "Clear panel" })).toBeDisabled();
    await expect(bays.getByRole("button", { name: "Empty bay 01", exact: true })).toBeDisabled();
    await expect(bays.getByRole("button", { name: "Empty bay 12", exact: true })).toBeDisabled();

    await section.getByRole("button", { name: "Reset", exact: true }).click();
    await expect(section.getByRole("status")).toHaveText("Starter layout restored.");
    await expect(summaryValue(section, "Ways used")).toHaveText("9/12");
    expectNoErrors(errors);
  });

  test("Escape and the inline Cancel action disarm bay placement", async ({ page }) => {
    const section = await openConfigurator(page);
    const bays = section.getByRole("list", { name: BAYS_LABEL });

    const pickMcb = section.getByRole("button", { name: "Pick a specific bay for 20A MCB" });
    await pickMcb.click();
    const cancelMcb = section.getByRole("button", { name: "Cancel placing 20A MCB" });
    await expect(cancelMcb).toHaveAttribute("aria-pressed", "true");
    await expect(
      bays.getByRole("button", { name: "Place 20A MCB starting at bay 10", exact: true }),
    ).toBeEnabled();

    await page.keyboard.press("Escape");
    await expect(section.getByRole("status")).toHaveText("Bay placement cancelled.");
    await expect(pickMcb).toHaveAttribute("aria-pressed", "false");
    await expect(bays.getByRole("button", { name: "Empty bay 10", exact: true })).toBeDisabled();

    await section.getByRole("button", { name: "Pick a specific bay for Type 2 SPD" }).click();
    await expect(section.getByRole("status")).toContainText("Type 2 SPD selected");
    await expect(section.getByText("Placing Type 2 SPD.", { exact: false })).toBeVisible();
    await section.getByRole("button", { name: "Cancel", exact: true }).click();
    await expect(section.getByRole("status")).toHaveText("Bay placement cancelled.");
    await expect(
      section.getByRole("button", { name: "Pick a specific bay for Type 2 SPD" }),
    ).toHaveAttribute("aria-pressed", "false");
    await expect(bays.getByRole("button", { name: "Empty bay 10", exact: true })).toBeDisabled();
  });
});

test.describe("Configurator mobile schematic", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test.beforeEach(async ({ page }) => {
    await blockWebGL(page);
  });

  test("keeps bay targets at least 24px, scrolls inside the panel, and avoids page overflow", async ({
    page,
  }) => {
    const errors = trackErrors(page);
    const section = await openConfigurator(page);
    const region = section.getByRole("region", { name: "Scrollable schematic panel" });
    const bays = section.getByRole("list", { name: BAYS_LABEL });

    await expect(region).toBeVisible();
    const metrics = await region.evaluate((element) => ({
      tabIndex: (element as HTMLElement).tabIndex,
      clientWidth: element.clientWidth,
      scrollWidth: element.scrollWidth,
    }));
    expect(metrics.tabIndex).toBe(0);
    expect(metrics.scrollWidth).toBeGreaterThan(metrics.clientWidth);

    const overflow = await page.evaluate(() => ({
      documentScrollWidth: document.documentElement.scrollWidth,
      documentClientWidth: document.documentElement.clientWidth,
      bodyScrollWidth: document.body.scrollWidth,
    }));
    expect(overflow.documentScrollWidth).toBeLessThanOrEqual(overflow.documentClientWidth);
    expect(overflow.bodyScrollWidth).toBeLessThanOrEqual(overflow.documentClientWidth);

    const buttons = bays.getByRole("button");
    await expect(buttons).toHaveCount(10);
    for (let index = 0; index < 10; index += 1) {
      const box = await buttons.nth(index).boundingBox();
      expect(box, `bay control ${index + 1} should have a bounding box`).not.toBeNull();
      if (!box) continue;
      expect(box.width, `bay control ${index + 1} width`).toBeGreaterThanOrEqual(24);
      expect(box.height, `bay control ${index + 1} height`).toBeGreaterThanOrEqual(24);
    }

    await region.evaluate((element) => {
      element.scrollLeft = element.scrollWidth;
    });
    await expect(bays.getByRole("button", { name: "Empty bay 12", exact: true })).toBeInViewport();
    await expectConfiguratorA11y(page);
    expectNoErrors(errors);
  });
});

test.describe("Configurator reduced motion", () => {
  test.use({ reducedMotion: "reduce" });

  test("honors reduced motion while keeping the board usable", async ({ page }) => {
    const errors = trackErrors(page);
    const section = await openConfigurator(page);
    await expectCanvasReady(section);

    const cover = section.getByRole("button", { name: "Cover closed" });
    const transitionDuration = await cover.evaluate((element) =>
      Math.max(
        ...getComputedStyle(element)
          .transitionDuration.split(",")
          .map((value) => Number.parseFloat(value)),
      ),
    );
    expect(transitionDuration).toBeLessThan(0.001);
    await cover.click();
    await expect(section.getByRole("button", { name: "Cover lifted" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );

    await section.getByRole("button", { name: "Schematic", exact: true }).click();
    await expect(section.getByRole("list", { name: BAYS_LABEL })).toBeVisible();
    expectNoErrors(errors);
  });
});
