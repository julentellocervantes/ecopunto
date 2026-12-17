// Revisión automática de accesibilidad (WCAG 2.2 A y AA) con axe-core y comprobaciones de teclado.
const { test, expect } = require("@playwright/test");
const AxeBuilder = require("@axe-core/playwright").default;
const { abrirEmpresa, abrirAjustes } = require("./ayuda");
const TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];
const graves = r => r.violations.filter(v => v.impact === "serious" || v.impact === "critical").map(v => `${v.id}: ${v.nodes.slice(0, 3).map(n => n.target.join(" ")).join(" | ")}`);

test("las secciones de la app no tienen fallos graves de accesibilidad", async ({ page }) => {
  /* contraste medido con la pantalla quieta: los iconos animados y las entradas no se cruzan con el texto a mitad de animación */
  await page.emulateMedia({ reducedMotion: "reduce" });
  await abrirEmpresa(page, { demo: true });
  const fallos = [];
  for (const [t, v] of [[0], [1], [2], [3, "res"], [3, "cla"], [3, "inf"], [3, "sed"], [3, "ges"]]) {
    await page.evaluate(([t, v]) => { tab(t); if (v) setView(v); }, [t, v]);
    await page.waitForTimeout(600);
    graves(await new AxeBuilder({ page }).withTags(TAGS).analyze()).forEach(f => fallos.push(`${t}${v ? "/" + v : ""} ${f}`));
  }
  await abrirAjustes(page); await page.waitForTimeout(400);
  graves(await new AxeBuilder({ page }).withTags(TAGS).analyze()).forEach(f => fallos.push("ajustes " + f));
  expect(fallos).toEqual([]);
});

test("la bienvenida, el panel, la web y los textos legales no tienen fallos graves", async ({ page }) => {
  const fallos = [];
  await page.goto("/index.html"); await page.evaluate(() => localStorage.clear()); await page.reload(); await page.waitForTimeout(800);
  graves(await new AxeBuilder({ page }).withTags(TAGS).analyze()).forEach(f => fallos.push("intro " + f));
  for (const u of ["/admin.html", "/web/", "/legal/privacidad.html", "/legal/encargo-tratamiento.html"]) {
    await page.goto(u); await page.waitForTimeout(600);
    for (let y = 0; y < 8; y++) { await page.mouse.wheel(0, 700); await page.waitForTimeout(120); }
    await page.waitForTimeout(900);
    graves(await new AxeBuilder({ page }).withTags(TAGS).analyze()).forEach(f => fallos.push(u + " " + f));
  }
  expect(fallos).toEqual([]);
});

test("enlace para saltar al contenido y foco visible con teclado", async ({ page }, info) => {
  test.skip(info.project.name !== "escritorio", "Teclado físico");
  await abrirEmpresa(page);
  // Es el primer elemento con foco de la página
  expect(await page.evaluate(() => document.querySelector("a[href],button,input,select,textarea,[tabindex]:not([tabindex='-1'])").id)).toBe("skipl");
  // Con foco, el enlace baja a la vista (si la app mueve el foco al arrancar, se vuelve a enfocar)
  await expect.poll(async () => { await page.focus("#skipl"); await page.waitForTimeout(250); return page.evaluate(() => document.getElementById("skipl").getBoundingClientRect().top); }).toBeGreaterThanOrEqual(0);
  await page.focus("#skipl");
  await page.keyboard.press("Enter");
  await expect(page.locator("#main")).toBeFocused();
});

test("tutorial: sale la primera vez, se recorre con el teclado y no vuelve a salir", async ({ page }) => {
  await abrirEmpresa(page, { demo: true });
  await page.evaluate(() => { localStorage.removeItem("ep_tour"); tourStart(); });
  const card = page.locator(".tour .tcard");
  await expect(card).toBeVisible();
  await expect(card.locator("h2")).toHaveText("Bienvenida a EcoPunto");
  await page.keyboard.press("ArrowRight");
  await expect(card.locator("h2")).toHaveText("Anota cada recogida");
  await page.keyboard.press("Escape");
  await expect(page.locator(".tour")).toHaveCount(0);
  expect(await page.evaluate(() => localStorage.getItem("ep_tour"))).toBe("1");
});
