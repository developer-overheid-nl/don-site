import useDocusaurusContext from "@docusaurus/useDocusaurusContext";
import { useLocation } from "@docusaurus/router";
import {
  findInitiativeForPath,
  type InitiativeWithProvenance,
} from "@site/src/data/initiatives";

/**
 * Vermeldt op elke pagina van een gehost initiative wie de inhoud beheert.
 *
 * Bewust zonder ontkenning erachter: zodra de beherende organisatie er staat,
 * weet de lezer al bij wie hij moet zijn. De sectiedisclaimer op /initiatieven
 * en de meldpuntlinks onderaan elke pagina zeggen het bovendien al.
 *
 * Staat in de breadcrumb-laag en niet als losse strook onder de navbar. Twee
 * redenen: een strook die direct tegen een sticky navbar aansluit met dezelfde
 * achtergrond wordt bij het scrollen zichtbaar afgeknipt, en visueel hoorde hij
 * daardoor bij de navigatie terwijl hij inhoudelijk bij de pagina hoort.
 *
 * DocBreadcrumbs wordt gedeeld door DocItem en ApiItem, dus dit werkt ook op de
 * OpenAPI-referentiepagina's.
 *
 * Daarnaast de commit waaruit deze versie komt, zodat lezer en partner kunnen
 * nagaan wat er live staat. Staat er een snapshot, dan zeggen we dat erbij: de
 * nieuwste versie van de partner brak dan de build.
 */
export default function InitiativeProvenance(): React.ReactNode {
  const { siteConfig } = useDocusaurusContext();
  const { pathname } = useLocation();

  const initiative = findInitiativeForPath(
    pathname,
    (siteConfig.customFields.initiatives ?? []) as InitiativeWithProvenance[],
  );
  if (!initiative) {
    return null;
  }

  const { provenance, source } = initiative;

  return (
    <div className="initiative-provenance">
      <span className="initiative-provenance__name">{initiative.name}</span>{" "}
      <span>wordt beheerd door {initiative.owner}.</span>
      {provenance && (
        <>
          {" "}
          <span>
            Versie{" "}
            <a
              href={`https://github.com/${source.repository}/tree/${provenance.commit}`}
            >
              <code>{provenance.commit.slice(0, 7)}</code>
            </a>
            {provenance.origin === "snapshot"
              ? ", een eerdere versie: de nieuwste kon niet worden gepubliceerd."
              : "."}
          </span>
        </>
      )}
    </div>
  );
}
