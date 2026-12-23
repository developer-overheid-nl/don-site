// WCAG-check: draait axe-core op elke pagina uit de sitemap van de lokaal
// gebouwde site. De paden en de axe-bron zet cypress.wcag.config.ts klaar.
//
//   pnpm run wcag:check
//
// Schrijft wcag-report.txt (voor Slack) en faalt als een pagina violations
// heeft.

const pages = Cypress.expose("wcagPages") || [];
const blocks = [];

describe("WCAG", () => {
  before(() => {
    expect(pages, "pagina's in de sitemap").to.not.be.empty;
  });

  // Net als de oude Selenium-check: een scriptfout op de pagina is geen
  // WCAG-fout.
  beforeEach(() => {
    cy.on("uncaught:exception", () => false);
  });

  after(() => {
    const report = blocks.length
      ? blocks.join("\n")
      : "🎉 Geen accessibility issues gevonden op enige pagina!";
    cy.task("writeWcagReport", report);
  });

  for (const { loc, path } of pages) {
    it(path, () => {
      cy.visit(path);
      cy.window({ log: false }).then(async (win) => {
        // Wacht tot React klaar is met hydrateren: een pagina uit de cache is
        // anders al "geladen" voordat de DOM definitief is.
        await new Promise((resolve) =>
          win.requestIdleCallback(resolve, { timeout: 5000 }),
        );
        win.eval(Cypress.expose("axeSource"));
        return win.axe.run(win.document).then(({ violations }) => {
          if (violations.length > 0) {
            const block = [
              "\n========================================",
              `WCAG issues found on: ${loc}`,
              `${violations.length} violations found`,
              ...violations.flatMap((violation) => [
                `- ${violation.id}: ${violation.help}`,
                `  Impact: ${violation.impact || "unknown"}`,
                `  Help: ${violation.helpUrl}`,
                ...violation.nodes.map(
                  (node) => `  Element: ${node.target.join(" ")}`,
                ),
              ]),
              "========================================\n",
            ].join("\n");
            blocks.push(block + "\n");
          }
          expect(
            violations.map((violation) => violation.id),
            "axe violations",
          ).to.deep.equal([]);
        });
      });
    });
  }
});
