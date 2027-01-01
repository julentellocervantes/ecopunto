// v23: maquetación del PDF (títulos con su contenido, anexo al final), pasos que llevan a su sitio
// y tableros de Balance sin texto cortado.
const { test, expect } = require("@playwright/test");
const { vigilar, abrirEmpresa, sinErrores } = require("./ayuda");

/** En el móvil la lista enseña solo el siguiente paso: se despliega entera. */
async function todosLosPasos(page) {
  const m = page.locator("#arr .arrmas");
  if (await m.isVisible() && (await m.getAttribute("aria-expanded")) !== "true") await m.click();
}

/** Genera un PDF con un jsPDF espía y devuelve cada título escrito con su página y altura. */
async function titulosPDF(page, generar) {
  return page.evaluate(async (generar) => {
    await pdfLoad();
    const J = window.jspdf.jsPDF, log = [];
    const W = function (...a) {
      const d = new J(...a), t0 = d.text;
      d.text = function (t, x, y) { log.push({ t: String(Array.isArray(t) ? t[0] : t), y, p: this.getNumberOfPages() }); return t0.apply(this, arguments); };
      return d;
    };
    Object.assign(W, J); window.jspdf.jsPDF = W;
    window.saveFile = () => {};
    if (generar === "anual") anPDF(new Date().getFullYear()); else { tab(3); setView("inf"); document.getElementById("dpdf").click(); }
    await new Promise(r => setTimeout(r, 300));
    window.jspdf.jsPDF = J;
    return log;
  }, generar);
}

test("informe PDF: ningún título queda al pie y el detalle va en un anexo tras las conclusiones", async ({ page }) => {
  const err = vigilar(page);
  await page.clock.setFixedTime(new Date(2026, 11, 10, 10)); // con los últimos días del mes, la demo solo toca tres meses
  await abrirEmpresa(page, { demo: true });
  const log = await titulosPDF(page, "informe");
  const tit = log.filter(x => /^(\d\. |Referencias$|Anexo\. )/.test(x.t));
  expect(tit.length).toBeGreaterThanOrEqual(9);
  // Un título nunca empieza en los últimos 3 cm de la página
  for (const h of tit) expect(h.y, h.t).toBeLessThan(260);
  const idx = t => tit.findIndex(x => x.t.startsWith(t));
  expect(idx("8. Conclusiones")).toBeGreaterThan(idx("7. Evolución"));
  expect(idx("Referencias")).toBeGreaterThan(idx("8. Conclusiones"));
  expect(idx("Anexo. Detalle de registros")).toBeGreaterThan(idx("Referencias"));
  // La evolución no arranca con meses vacíos: con la demo son 4 meses
  expect(tit[idx("7. Evolución")].t).toContain("(últimos 4 meses)");
  await sinErrores(err);
});

test("informe anual: la fuente de cada factor sale entera", async ({ page }) => {
  const err = vigilar(page);
  await abrirEmpresa(page, { demo: true });
  // el informe es del año en curso: a principios de enero los datos de ejemplo de este año aún no tienen todos los residuos
  await page.evaluate(() => Object.keys(T).forEach((tipo, i) => recs.unshift({ id: "hoy" + i, ts: Date.now(), clase: CLASES[0], zona: ZONAS[0], tipo, kg: 2 })));
  const log = await titulosPDF(page, "anual");
  const txt = log.map(x => x.t).join(" ");
  expect(txt).toContain("latas de aluminio (10,1)");
  expect(txt).toContain("evitar metales tóxicos");
  await sinErrores(err);
});

test("los primeros pasos llevan a su sitio", async ({ page }) => {
  const err = vigilar(page);
  await abrirEmpresa(page);
  await todosLosPasos(page);
  const paso = i => page.locator("#arr .arrl li button").nth(i);
  // 4: carpeta de auditoría → su sección (v51), y el paso queda hecho al verla
  await paso(3).click();
  await expect.poll(() => page.evaluate(() => document.getElementById("p4").dataset.v)).toBe("carp");
  await expect(page.locator("#dircum [data-cp]").first()).toBeVisible();
  // 5: primer informe → Balance › Informe
  await page.evaluate(() => go(0));
  await todosLosPasos(page);
  await paso(4).click();
  await expect.poll(() => page.evaluate(() => document.getElementById("p4").dataset.v)).toBe("inf");
  // El objetivo del mes se sigue pudiendo cambiar en Balance
  await page.evaluate(() => setView("res"));
  await page.fill("#goal", "85");
  await page.locator("#goal").dispatchEvent("change");
  expect(await page.evaluate(() => sepMeta())).toBe(85);
  await page.evaluate(() => go(0));
  await expect(page.locator("#arr .arrl li").nth(3)).toHaveClass(/ok/);
  await sinErrores(err);
});

test("Balance: el formulario de entregas a gestor cabe entero en su tarjeta", async ({ page }, info) => {
  test.skip(info.project.name === "movil", "en el móvil cada tarjeta ocupa todo el ancho");
  const err = vigilar(page);
  await abrirEmpresa(page, { demo: true });
  await page.evaluate(() => { tab(3); setView("ges"); });
  await page.waitForTimeout(600);
  const fuera = await page.evaluate(() => {
    const box = document.getElementById("gform").getBoundingClientRect();
    return [...document.querySelectorAll("#gform input, #gform select")].filter(e => e.offsetParent).filter(e => e.getBoundingClientRect().right > box.right + 1).map(e => e.id);
  });
  expect(fuera).toEqual([]);
  await sinErrores(err);
});

test("el asistente de compartir se cierra con Escape y devuelve el foco", async ({ page }) => {
  const err = vigilar(page);
  await abrirEmpresa(page);
  await todosLosPasos(page);
  const compartir = page.locator("#arr .arrl li button").nth(2);
  await compartir.click();
  await expect(page.locator("#onb")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.locator("#onb")).toBeHidden();
  await expect(compartir).toBeFocused();
  await sinErrores(err);
});

test("en el móvil los primeros pasos enseñan solo el siguiente y se pueden desplegar", async ({ page }, info) => {
  test.skip(info.project.name !== "movil", "solo en el móvil");
  const err = vigilar(page);
  await abrirEmpresa(page);
  const li = page.locator("#arr .arrl li");
  await expect(li.filter({ visible: true })).toHaveCount(1);
  await page.locator("#arr .arrmas").click();
  await expect(li.filter({ visible: true })).toHaveCount(5);
  await expect(page.locator("#arr .arrmas")).toHaveAttribute("aria-expanded", "true");
  await sinErrores(err);
});

test("Balance sin registros explica qué saldrá y lleva a anotar", async ({ page }) => {
  const err = vigilar(page);
  await abrirEmpresa(page);
  await page.evaluate(() => tab(3));
  const n = page.locator("#balvac");
  await expect(n).toBeVisible();
  await n.getByRole("button", { name: "Anotar la primera" }).click();
  await expect.poll(() => page.evaluate(() => document.querySelector("#p3").classList.contains("on") || !document.querySelector("#p3").hidden)).toBe(true);
  await sinErrores(err);
});
