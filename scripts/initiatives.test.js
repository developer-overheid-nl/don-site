const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");

const loadModule = () => import("./initiatives.mjs");

const initiativeFixture = (slug) => ({
  slug,
  source: {
    gitUrl: `https://git.example.org/${slug}.git`,
    branch: "dist-don",
    commitUrl: `https://git.example.org/${slug}/-/commit/{commit}`,
  },
});

/**
 * Bouwt een nep-build: faalt zolang een van de opgegeven slugs met zijn nieuwste
 * versie is geinstalleerd, en noemt dan het bestand zoals Docusaurus dat doet.
 */
function createBuildFake({
  breakingSlugs = [],
  breakingSnapshotSlugs = [],
  isAlwaysBroken = false,
} = {}) {
  const installed = new Map();
  const calls = [];
  return {
    calls,
    install: (slug, choice) => installed.set(slug, choice.origin),
    runBuild: async () => {
      calls.push(Object.fromEntries(installed));
      if (isAlwaysBroken) {
        return { isSuccess: false, output: "Error: src/theme/Foo.tsx" };
      }
      const broken = [
        ...breakingSlugs.filter((slug) => installed.get(slug) === "latest"),
        ...breakingSnapshotSlugs.filter(
          (slug) => installed.get(slug) === "snapshot",
        ),
      ];
      if (broken.length === 0) {
        return { isSuccess: true, output: "" };
      }
      return {
        isSuccess: false,
        output: broken
          .map(
            (slug) =>
              `Error: Markdown link couldn't be resolved in source file "initiatieven/${slug}/index.md"`,
          )
          .join("\n"),
      };
    },
  };
}

const silentLog = () => {};

test("builds with the latest version of every initiative when it builds", async () => {
  const { buildWithFallback } = await loadModule();
  const fake = createBuildFake();

  const choices = await buildWithFallback({
    initiatives: [initiativeFixture("alpha"), initiativeFixture("beta")],
    fetchLatest: async (initiative) => ({
      directory: `/tmp/${initiative.slug}`,
      commit: "a".repeat(40),
    }),
    snapshotCommit: () => "b".repeat(40),
    install: fake.install,
    runBuild: fake.runBuild,
    log: silentLog,
  });

  assert.equal(fake.calls.length, 1);
  assert.equal(choices.get("alpha").origin, "latest");
  assert.equal(choices.get("beta").origin, "latest");
});

test("reverts only the initiative the build output names", async () => {
  const { buildWithFallback } = await loadModule();
  const fake = createBuildFake({ breakingSlugs: ["beta"] });

  const choices = await buildWithFallback({
    initiatives: [initiativeFixture("alpha"), initiativeFixture("beta")],
    fetchLatest: async () => ({ directory: "/tmp/x", commit: "a".repeat(40) }),
    snapshotCommit: () => "b".repeat(40),
    install: fake.install,
    runBuild: fake.runBuild,
    log: silentLog,
  });

  assert.equal(fake.calls.length, 2);
  assert.equal(choices.get("alpha").origin, "latest");
  assert.equal(choices.get("beta").origin, "snapshot");
  assert.equal(choices.get("beta").commit, "b".repeat(40));
});

test("uses the snapshot when fetching fails", async () => {
  const { buildWithFallback } = await loadModule();
  const fake = createBuildFake();

  const choices = await buildWithFallback({
    initiatives: [initiativeFixture("alpha")],
    fetchLatest: async () => {
      throw new Error("network down");
    },
    snapshotCommit: () => "b".repeat(40),
    install: fake.install,
    runBuild: fake.runBuild,
    log: silentLog,
  });

  assert.equal(choices.get("alpha").origin, "snapshot");
});

test("fails when fetching fails and there is no snapshot", async () => {
  const { buildWithFallback } = await loadModule();
  const fake = createBuildFake();

  await assert.rejects(
    buildWithFallback({
      initiatives: [initiativeFixture("alpha")],
      fetchLatest: async () => {
        throw new Error("network down");
      },
      snapshotCommit: () => null,
      install: fake.install,
      runBuild: fake.runBuild,
      log: silentLog,
    }),
    /geen snapshot/,
  );
});

test("fails when the latest version breaks and there is no snapshot", async () => {
  const { buildWithFallback } = await loadModule();
  const fake = createBuildFake({ breakingSlugs: ["alpha"] });

  await assert.rejects(
    buildWithFallback({
      initiatives: [initiativeFixture("alpha")],
      fetchLatest: async () => ({
        directory: "/tmp/x",
        commit: "a".repeat(40),
      }),
      snapshotCommit: () => null,
      install: fake.install,
      runBuild: fake.runBuild,
      log: silentLog,
    }),
    /nieuwste versie van alpha, en daarvan is geen snapshot/,
  );
  assert.equal(fake.calls.length, 1);
});

test("does not revert other initiatives when the broken one has no snapshot", async () => {
  const { buildWithFallback } = await loadModule();
  const fake = createBuildFake({ breakingSlugs: ["beta"] });

  await assert.rejects(
    buildWithFallback({
      initiatives: [initiativeFixture("alpha"), initiativeFixture("beta")],
      fetchLatest: async () => ({
        directory: "/tmp/x",
        commit: "a".repeat(40),
      }),
      snapshotCommit: (slug) => (slug === "alpha" ? "b".repeat(40) : null),
      install: fake.install,
      runBuild: fake.runBuild,
      log: silentLog,
    }),
    /nieuwste versie van beta/,
  );
  assert.equal(fake.calls.length, 1);
});

test("reverts everything once, then fails, when the error is not in initiative content", async () => {
  const { buildWithFallback } = await loadModule();
  const fake = createBuildFake({ isAlwaysBroken: true });

  await assert.rejects(
    buildWithFallback({
      initiatives: [initiativeFixture("alpha"), initiativeFixture("beta")],
      fetchLatest: async () => ({
        directory: "/tmp/x",
        commit: "a".repeat(40),
      }),
      snapshotCommit: () => "b".repeat(40),
      install: fake.install,
      runBuild: fake.runBuild,
      log: silentLog,
    }),
    /niet op content van een initiatief/,
  );
  assert.deepEqual(fake.calls, [
    { alpha: "latest", beta: "latest" },
    { alpha: "snapshot", beta: "snapshot" },
  ]);
});

test("fails naming the initiative whose snapshot breaks, without reverting the others", async () => {
  const { buildWithFallback } = await loadModule();
  const fake = createBuildFake({ breakingSnapshotSlugs: ["alpha"] });

  await assert.rejects(
    buildWithFallback({
      initiatives: [initiativeFixture("alpha"), initiativeFixture("beta")],
      fetchLatest: async (initiative) => {
        if (initiative.slug === "alpha") {
          throw new Error("network down");
        }
        return { directory: "/tmp/x", commit: "a".repeat(40) };
      },
      snapshotCommit: () => "b".repeat(40),
      install: fake.install,
      runBuild: fake.runBuild,
      log: silentLog,
    }),
    /snapshot van alpha/,
  );
  assert.deepEqual(fake.calls, [{ alpha: "snapshot", beta: "latest" }]);
});

test("findFailingInitiatives matches relative and absolute content paths", async () => {
  const { findFailingInitiatives } = await loadModule();
  const output = [
    'Error: MDX compilation failed for file "/home/user/site/initiatieven/mijn-services/a.md"',
    "Module not found: Error: Can't resolve '@site/src/components/X' in '/home/user/site/initiatieven/other/b'",
    "  - Broken link on source page path = /initiatieven/fourth/page:",
  ].join("\n");

  assert.deepEqual(
    findFailingInitiatives(output, [
      "mijn-services",
      "other",
      "third",
      "fourth",
    ]),
    ["mijn-services", "other", "fourth"],
  );
  assert.deepEqual(findFailingInitiatives(output, ["mijn"]), []);
});

test("findFailingInitiatives matches a broken link on the root page of an initiative", async () => {
  const { findFailingInitiatives } = await loadModule();
  const output = [
    "Error: Docusaurus found broken links!",
    "  - Broken link on source page path = /initiatieven/mijn-services:",
    "     -> linking to ./missing",
  ].join("\n");

  assert.deepEqual(findFailingInitiatives(output, ["mijn", "mijn-services"]), [
    "mijn-services",
  ]);
});

test("findFailingInitiatives ignores success lines for files named after errors", async () => {
  const { findFailingInitiatives } = await loadModule();
  const output =
    "  ✓ Processed: initiatieven/mijn-services/errors.md → initiatieven/mijn-services/errors.md";

  assert.deepEqual(findFailingInitiatives(output, ["mijn-services"]), []);
});

test("findFailingInitiatives ignores initiative paths outside error lines", async () => {
  const { findFailingInitiatives } = await loadModule();
  // Echte output: de markdown-source-plugin logt elk verwerkt bestand, en een
  // broken link op een van onze eigen pagina's noemt alleen zijn doel.
  const output = [
    "  ✓ Processed: initiatieven/mijn-services/index.mdx → initiatieven/mijn-services/index.md",
    "  - Broken link on source page path = /blog/2023/09/20/waarom-zijn-api-design-rules-zo-belangrijk:",
    "     -> linking to /initiatieven/mijn-services/missing",
  ].join("\n");

  assert.deepEqual(findFailingInitiatives(output, ["mijn-services"]), []);
});

test("installBundle and writeSnapshot keep markdown and images together", async () => {
  const {
    installBundle,
    writeSnapshot,
    readSnapshotCommit,
    snapshotDirectory,
  } = await loadModule();
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "initiatives-test-"));
  const bundle = path.join(root, "bundle");
  fs.mkdirSync(path.join(bundle, "docs", "alpha"), { recursive: true });
  fs.mkdirSync(path.join(bundle, "static", "img", "alpha"), {
    recursive: true,
  });
  fs.mkdirSync(path.join(bundle, "static", "img", "intruder"), {
    recursive: true,
  });
  fs.writeFileSync(path.join(bundle, "docs", "alpha", "index.md"), "# Alpha\n");
  fs.writeFileSync(
    path.join(bundle, "static", "img", "alpha", "logo.svg"),
    "<svg/>",
  );
  fs.writeFileSync(
    path.join(bundle, "static", "img", "intruder", "x.svg"),
    "<svg/>",
  );

  try {
    const commit = "c".repeat(40);
    writeSnapshot(
      {
        initiative: initiativeFixture("alpha"),
        bundleDirectory: bundle,
        commit,
      },
      root,
    );
    assert.equal(readSnapshotCommit("alpha", root), commit);
    assert.equal(readSnapshotCommit("missing", root), null);

    installBundle(
      {
        slug: "alpha",
        bundleDirectory: snapshotDirectory("alpha", root),
        origin: "snapshot",
        commit,
        sourceCommit: "d".repeat(40),
      },
      root,
    );
    assert.ok(
      fs.existsSync(path.join(root, "initiatieven", "alpha", "index.md")),
    );
    assert.ok(
      fs.existsSync(
        path.join(root, ".initiatives", "static", "img", "alpha", "logo.svg"),
      ),
    );
    assert.ok(
      !fs.existsSync(
        path.join(root, ".initiatives", "static", "img", "intruder"),
      ),
      "an initiative only gets images under its own slug",
    );
    const provenance = JSON.parse(
      fs.readFileSync(
        path.join(root, "initiatieven", "alpha", ".provenance.json"),
        "utf8",
      ),
    );
    assert.deepEqual(provenance, {
      origin: "snapshot",
      commit,
      sourceCommit: "d".repeat(40),
    });
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test("findSourceCommit prefers source.json over the commit message", async () => {
  const { findSourceCommit } = await loadModule();
  const fromFile = "a".repeat(40);
  const fromMessage = "b".repeat(40);

  assert.equal(
    findSourceCommit({
      sourceFileContent: JSON.stringify({ commit: fromFile }),
      commitMessage: `sync: update DON delivery bundle [skip ci] ${fromMessage}`,
    }),
    fromFile,
  );
});

test("findSourceCommit falls back to a SHA in the commit message", async () => {
  const { findSourceCommit } = await loadModule();
  const sha = "0123456789abcdef0123456789abcdef01234567";

  assert.equal(
    findSourceCommit({
      sourceFileContent: null,
      commitMessage: `sync: update DON delivery bundle [skip ci] ${sha}\n`,
    }),
    sha,
  );
  assert.equal(
    findSourceCommit({ sourceFileContent: null, commitMessage: "sync" }),
    null,
  );
});

test("findSourceCommit ignores values in source.json that are not a SHA", async () => {
  const { findSourceCommit } = await loadModule();

  for (const sourceFileContent of [
    JSON.stringify({ commit: "javascript:alert(1)" }),
    JSON.stringify({ commit: "abc1234" }),
    "{not json",
  ]) {
    assert.equal(
      findSourceCommit({ sourceFileContent, commitMessage: "" }),
      null,
    );
  }
});
