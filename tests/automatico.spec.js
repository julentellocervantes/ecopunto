const { test, expect } = require("@playwright/test");
const AxeBuilder = require("@axe-core/playwright").default;
const { vigilar, abrirEmpresa, sinErrores } = require("./ayuda");

test("el piloto automático prepara el informe, el reto y el pedido al gestor", async ({ page }) => {
  const err = vigilar(page);
  /* un día fijo: a menos de seis días de acabar el mes ya no se crea el reto */
  await page.clock.setFixedTime(new Date(2026, 11, 10, 10));
  await abrirEmpresa(page, { demo: true });
  /* el informe del mes pasado y el reto del mes salen solos */
  await expect.poll(() => page.evaluate(() => auLog().map(e => e.id.split(":")[0]).sort().join(","))).toContain("rep");
  expect(await page.evaluate(() => XS.retos.filter(r => r.auto).length)).toBe(1);
  await expect(page.locator("#w-auto")).toContainText("Próximo informe");

  /* el centro de reglas */
  await page.evaluate(() => auOpen());
  const dlg = page.locator(".xdlg");
  await expect(dlg).toContainText("Piloto automático");
  await expect(dlg.locator(".aurl input[type=checkbox]")).toHaveCount(6);
  const axe = await new AxeBuilder({ page }).include(".xdlg").withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze();
  expect(axe.violations.filter(v => v.impact === "serious" || v.impact === "critical").map(v => v.id + " " + v.nodes.map(n => n.target.join(" ")).join(" | "))).toEqual([]);
  await dlg.locator("#au-sem").uncheck();
  expect(await page.evaluate(() => auCfg().sem)).toBe(false);

  /* el informe se abre desde el registro */
  await dlg.locator(".aulog li", { hasText: "Informe de" }).locator("button").click();
  await expect(page.locator(".xdlg h3")).toContainText("Informe de");
  await expect(page.locator("#aurt")).toHaveValue(/kg anotados/);

  /* la campana propone pedir la recogida y el correo sale escrito */
  await page.evaluate(() => { xDlgClose(); avOpen(); });
  const ped = page.locator(".avl li", { hasText: "Pedir recogida al gestor" });
  await expect(ped).toHaveCount(1);
  await ped.locator("button").click();
  await expect(page.locator(".xdlg h3")).toHaveText("Pedir recogida al gestor");
  await expect(page.locator("#aupt")).toHaveValue(/Necesitamos una recogida/);
  await page.fill("#augn", "Gestora Sur");
  await page.locator("#augn").dispatchEvent("change");
  await expect(page.locator("#aupt")).toHaveValue(/Hola Gestora Sur/);
  await page.click("#audn");
  expect(await page.evaluate(() => avList().some(x => x.t === "Pedir recogida al gestor"))).toBe(false);
  await sinErrores(err);
});
