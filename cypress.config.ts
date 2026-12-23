import { defineConfig } from "cypress";

// End-to-end tests (cypress/e2e). De WCAG-check heeft een eigen config:
// cypress.wcag.config.ts.
export default defineConfig({
  e2e: {
    supportFile: false,
    baseUrl: "http://localhost:3000",
  },
});
