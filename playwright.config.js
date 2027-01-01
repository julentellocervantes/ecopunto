// Pruebas automáticas de EcoPunto. Se ejecutan en GitHub Actions antes de unir cada cambio a main.
// En local: npm install && npx playwright install chromium && npm test
const { defineConfig, devices } = require("@playwright/test");
module.exports = defineConfig({
  testDir: "tests",
  timeout: 45000,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["list"], ["github"]] : "list",
  use: { baseURL: "http://localhost:8123", trace: "off", serviceWorkers: "block", locale: "es-ES", timezoneId: "Europe/Madrid",
    // Ninguna prueba llega al Supabase de verdad: lo que no simula tests/nube.js se queda sin conexión
    launchOptions: { args: ["--host-resolver-rules=MAP *.supabase.co ~NOTFOUND"] } },
  webServer: { command: "python3 -m http.server 8123", url: "http://localhost:8123/index.html", reuseExistingServer: true },
  projects: [
    { name: "escritorio", use: { ...devices["Desktop Chrome"], viewport: { width: 1366, height: 860 } } },
    { name: "movil", use: { ...devices["Pixel 7"] } }
  ]
});
