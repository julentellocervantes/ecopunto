// v54.4: a quien entra en el equipo lo acepta un responsable. El código está en un cartel y crear una cuenta es gratis.
const { test, expect } = require("@playwright/test");
const { nubeFalsa } = require("./nube"), { vigilar, sinErrores } = require("./ayuda");
const JEFA = { email: "marta@hotel.es", password: "clave-larga-1" }, NUEVO = { email: "leo@correo.es", password: "clave-larga-2" };
const HOTEL = (mas = {}) => ({ code: "HOTEL234", name: "Hotel Prueba", duenos: [JEFA.email], plan: "empresa", plan_status: "active", cerrado: true, ...mas });
const listo = page => page.waitForFunction(() => typeof ORG !== "undefined" && ORG && ORG.code && ORG.acc);
const prepara = page => page.addInitScript(() => { try { sessionStorage.setItem("ep_intro", "1"); localStorage.setItem("ep_tour", "1"); } catch (x) {} });
const conCodigo = async page => { await prepara(page); await page.goto("/index.html?entrar=1"); await page.fill("#cuc", "HOTEL234"); await page.press("#cuc", "Enter"); await listo(page); };
const conCuenta = async (page, q) => { await page.evaluate(() => cuEntrar({ cta: true })); await page.fill("#cue", q.email); await page.fill("#cup", q.password); await page.click("#cub"); };

test("la responsable ve quién pide entrar, y lo acepta o lo rechaza", async ({ page, context }) => {
  const err = vigilar(page), N = await nubeFalsa(context, { cuentas: [JEFA], orgs: [HOTEL({ piden: [NUEVO.email, "raro@correo.es"] })] });
  await prepara(page); await page.goto("/index.html?entrar=1"); await page.fill("#cue", JEFA.email); await page.fill("#cup", JEFA.password); await page.click("#cub"); await listo(page);
  await page.evaluate(() => { tab(0); wRender(); }); await expect(page.locator("#eqav")).toBeVisible(); await page.click("#eqavb");
  await expect(page.locator(".eqpe li")).toHaveCount(2); await expect(page.locator(".eqt")).not.toContainText(NUEVO.email);
  await page.click(`[data-si="${NUEVO.email}"]`); await expect(page.locator(".eqt")).toContainText(NUEVO.email); await expect(page.locator(".eqpe li")).toHaveCount(1);
  await page.click('[data-no="raro@correo.es"]'); await expect(page.locator(".eqpe")).toHaveCount(0); await expect(page.locator("#eqav")).toHaveCount(0);
  expect(N.orgs[0].equipo).toEqual([NUEVO.email]); await sinErrores(err);
});

test("solo con el código, el inventario pide la cuenta", async ({ page, context }) => {
  await nubeFalsa(context, { cuentas: [JEFA], orgs: [HOTEL()] }); await conCodigo(page);
  await page.evaluate(async () => { await invPull(); invRender(); });
  expect(await page.evaluate(() => INVNO === INVCTA && document.querySelector("#ivcta").textContent)).toBe("Entrar con mi cuenta");
});

test("quien espera sabe a qué espera, y ni cambia el mapa ni anota si hace falta cuenta", async ({ page, context }) => {
  await nubeFalsa(context, { cuentas: [NUEVO], orgs: [HOTEL({ piden: [NUEVO.email], perms: { anotar: "cuenta" } })] }); await conCodigo(page); await conCuenta(page, NUEVO);
  await page.waitForFunction(() => ORG && ORG.acc && ORG.acc.pendiente);
  await page.evaluate(async () => { await invPull(); invRender(); eqAjustes(); });
  expect(await page.evaluate(() => [INVNO === EQ_ESPERA, eqPuedeAnotar() === EQ_ESPERA, mpCan(), document.querySelector("#eqrol").textContent.includes("aceptarte")])).toEqual([true, true, false, true]);
});
