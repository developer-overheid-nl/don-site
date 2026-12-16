/**
 * Register van initiatieven die developer.overheid.nl huisvest.
 *
 * De gegevens staan in initiative-registry.json, zodat de site en de build-scripts
 * (scripts/initiatives.mjs) dezelfde lijst lezen. Een nieuw initiatief is een
 * regel in dat bestand plus een rij in de tabel op /initiatieven.
 *
 * Dit is de bron voor alles wat met eigenaarschap te maken heeft: de
 * eigenaarsregel op elke pagina, de twee links onderaan een artikel, en de
 * editUrl van de docs-plugin.
 *
 * developer.overheid.nl publiceert deze documentatie en beheert de inhoud niet.
 */

import initiativesData from "./initiative-registry.json";

export type Initiative = {
  /** Slug onder /initiatieven/. Bepaalt de route en de map met de content. */
  slug: string;
  name: string;
  owner: string;
  /**
   * Waar de delivery bundle staat: een branch met docs/<slug>/ en optioneel
   * static/img/<slug>/. De build haalt bij elke run de nieuwste versie op.
   * Volledige URL's, zodat dit werkt voor elke git-host (GitHub, GitLab,
   * Forgejo) zonder kennis van hun URL-schema in de code.
   */
  source: {
    /** Clone-URL over https, bijvoorbeeld https://gitlab.com/groep/repo.git. */
    gitUrl: string;
    branch: string;
    /**
     * Link naar een commit in de bronrepo, met {commit} als plek voor de SHA.
     * GitHub: .../commit/{commit}; GitLab: .../-/commit/{commit}.
     */
    commitUrl: string;
  };
  /** Basis-URL voor "Iets aan dit artikel verbeteren?". */
  editBaseUrl: string;
  /** Waar een lezer een idee of probleem meldt. */
  issuesUrl: string;
};

/**
 * Welke versie van de content in deze build zit. scripts/initiatives.mjs
 * schrijft dit naar initiatieven/<slug>/.provenance.json; docusaurus.config.ts
 * leest het in. "snapshot" betekent dat de nieuwste versie de build brak.
 */
export type InitiativeProvenance = {
  origin: "latest" | "snapshot";
  /** Commit van de delivery bundle zelf. */
  commit: string;
  /**
   * Commit in de bronrepo waaruit de bundel is gegenereerd, of null als de
   * partner die niet meelevert. Een bundelcommit kan verdwijnen (een orphan
   * commit die bij de volgende sync wordt vervangen); deze blijft bestaan.
   */
  sourceCommit: string | null;
};

export type InitiativeWithProvenance = Initiative & {
  provenance: InitiativeProvenance | null;
};

export const initiatives: readonly Initiative[] = initiativesData;

export const INITIATIVES_BASE_PATH = "/initiatieven";

/** Zoekt het initiatief waar een pad bij hoort, of null buiten de sectie. */
export function findInitiativeForPath<T extends Initiative = Initiative>(
  path: string,
  list: readonly T[] = initiatives as readonly T[],
): T | null {
  return (
    list.find((initiative) => {
      const base = `${INITIATIVES_BASE_PATH}/${initiative.slug}`;
      return path === base || path.startsWith(`${base}/`);
    }) ?? null
  );
}
