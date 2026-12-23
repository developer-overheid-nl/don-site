import { defineConfig } from "cypress";
import { readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);

// WCAG-check (cypress/wcag): elke pagina uit de sitemap wordt een eigen test.
//
//   pnpm run wcag:check
//   pnpm run wcag:check --config baseUrl=https://acceptatie.example.nl
export default defineConfig({
  e2e: {
    supportFile: false,
    baseUrl: "http://localhost:3000",
    specPattern: "cypress/wcag/*.cy.js",
    // Zelfde venster als headless Chrome in de oude Selenium-check. Breder
    // wordt de inhoudsopgave zichtbaar en meldt axe die als "region".
    viewportWidth: 800,
    viewportHeight: 600,
    // Honderden pagina's: bewaar geen snapshots van geslaagde tests.
    numTestsKeptInMemory: 0,
    video: false,
    async setupNodeEvents(on, config) {
      on("task", {
        writeWcagReport(report: string) {
          writeFileSync("wcag-report.txt", report);
          return null;
        },
      });

      config.expose ??= {};
      const response = await fetch(new URL("/sitemap.xml", config.baseUrl));
      if (!response.ok) {
        throw new Error(`sitemap.xml: HTTP ${response.status}`);
      }
      const sitemap = await response.text();
      // loc is de publieke URL; getest wordt hetzelfde pad op baseUrl.
      config.expose.wcagPages = [
        ...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g),
      ].map(([, loc]) => {
        const url = new URL(loc.trim());
        return { loc: url.href, path: url.pathname + url.search };
      });
      config.expose.axeSource = readFileSync(
        require.resolve("axe-core/axe.min.js"),
        "utf-8",
      );
      return config;
    },
  },
});
