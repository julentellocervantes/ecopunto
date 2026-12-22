// v45: etiquetas QR rediseñadas (QR grande, logo de la organización en el centro y «EcoPunto» justo debajo)
const { test, expect } = require("@playwright/test");
const { vigilar, abrirEmpresa, sinErrores } = require("./ayuda");

/** Logo de prueba: un rectángulo rojo con texto, como PNG en base64. */
const LOGO = `(() => { const c = document.createElement("canvas"); c.width = 120; c.height = 120; const x = c.getContext("2d");
  x.fillStyle = "#C23A2C"; x.fillRect(0, 0, 120, 120); x.fillStyle = "#fff"; x.font = "bold 48px sans-serif"; x.fillText("TS", 18, 78); return c.toDataURL("image/png"); })()`;

async function imprimir(page, conLogo, nombre = "Tello SL") {
  await page.evaluate(({ logo, nombre }) => {
    window.print = () => { window.__impreso = (window.__impreso || 0) + 1; };
    const c = JSON.parse(localStorage.getItem("ep_cfg"));
    c.base = "https://ejemplo.github.io/ecopunto/";
    c.nombre = nombre;
    c.bins = [{ n: "Papelera azul", z: "Planta baja", t: "papel", l: 30, k: 0 }, { n: "Envases cocina", z: "Planta 1", t: "envases", l: 30, k: 0 }];
    if (logo) { c.logo = eval(logo); c.logoR = 1; }
    openCfg(c, false);
  }, { logo: conLogo ? LOGO : null, nombre });
  await page.click("#bprint");
  await page.click("#bpsolo"); // v48: sin organización compartida, avisa antes de imprimir
  await page.waitForFunction(() => window.__impreso === 1);
  await page.setViewportSize({ width: 794, height: 1123 }); // como una hoja A4 a 96 ppp
  await page.emulateMedia({ media: "print" });
}

async function leerQR(page, i) {
  const png = await page.locator("#printv .etq-qr").nth(i).screenshot();
  await page.addScriptTag({ path: "vendor/jsQR.js" });
  return page.evaluate(async b64 => {
    const im = new Image(); im.src = "data:image/png;base64," + b64; await im.decode();
    const c = document.createElement("canvas"); c.width = im.width; c.height = im.height; const x = c.getContext("2d"); x.drawImage(im, 0, 0);
    const r = jsQR(x.getImageData(0, 0, c.width, c.height).data, c.width, c.height); return r && r.data;
  }, png.toString("base64"));
}

test("la etiqueta lleva el QR grande, el logo en el centro y el nombre de la empresa debajo, y el QR se sigue leyendo", async ({ page }) => {
  const err = vigilar(page);
  await abrirEmpresa(page);
  await imprimir(page, true);
  const e = page.locator("#printv .etq").first();
  await expect(page.locator("#printv .etq")).toHaveCount(2);
  await expect(e.locator(".etq-cab")).toHaveText(/papel/i);
  await expect(e.locator(".etq-lg img")).toHaveCount(1);
  await expect(e.locator(".etq-nm")).toHaveText("Tello SL");
  const ep = await e.locator(".etq-ep").boundingBox(), nmb = await e.locator(".etq-nm").boundingBox();
  await expect(e.locator(".etq-ep svg")).toHaveCount(1);
  await expect(e.locator(".etq-ep")).toHaveText(/EcoPunto/i);
  expect(ep.y).toBeGreaterThanOrEqual(nmb.y + nmb.height - 1); // el logo de EcoPunto, debajo del nombre
  const qr = await e.locator(".etq-qr").boundingBox(), lg = await e.locator(".etq-lg").boundingBox(), wm = await e.locator(".etq-nm").boundingBox();
  expect(qr.width).toBeGreaterThan(300); // ~86 mm
  expect(Math.abs(lg.x + lg.width / 2 - (qr.x + qr.width / 2))).toBeLessThan(2);
  expect(Math.abs(lg.y + lg.height / 2 - (qr.y + qr.height / 2))).toBeLessThan(2);
  expect(wm.y).toBeGreaterThanOrEqual(qr.y + qr.height - 1);
  expect(wm.y - (qr.y + qr.height)).toBeLessThan(20);
  const url = await leerQR(page, 0);
  expect(url).toContain("https://ejemplo.github.io/ecopunto/?t=papel");
  await sinErrores(err);
});

test("sin logo, en el centro va el símbolo de EcoPunto y el nombre de la organización debajo del QR", async ({ page }) => {
  const err = vigilar(page);
  await abrirEmpresa(page);
  await imprimir(page, false);
  const e = page.locator("#printv .etq").first();
  await expect(e.locator(".etq-lg.ep svg")).toHaveCount(1);
  await expect(e.locator(".etq-nm")).toHaveText("Tello SL");
  expect(await leerQR(page, 1)).toContain("t=envases");
  await sinErrores(err);
});

test("sin nombre de organización, debajo del QR sale EcoPunto", async ({ page }) => {
  const err = vigilar(page);
  await abrirEmpresa(page);
  await imprimir(page, false, "");
  const e = page.locator("#printv .etq").first();
  await expect(e.locator(".etq-nm")).toHaveCount(0);
  await expect(e.locator(".etq-ep")).toHaveCount(0);
  await expect(e.locator(".etq-wm")).toHaveText(/EcoPunto/i);
  await sinErrores(err);
});
