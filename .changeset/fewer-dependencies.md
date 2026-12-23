---
"@developer-overheid-nl/website": patch
---

Drop npm-run-all, dotenv, focus-trap-react, gray-matter, Selenium, axios and
xml2js. The mobile menu keeps focus with `inert` and now also closes when you
click the backdrop. The weekly WCAG check runs axe-core with Cypress against the
local build, and the Cypress end-to-end tests run in CI.
