import React from 'react';
import useBaseUrl from '@docusaurus/useBaseUrl';

export type Annotatie = {
  id: string;
  element: string;
  interactie: string;
  api?: string;
  resultaat: React.ReactNode;
  /** Positie van de pin in procenten van de screenshot. Zonder positie geen pin. */
  x?: number;
  y?: number;
};

type Props = {
  screenId: string;
  flow: string;
  afbeelding: string;
  alt: string;
  viewport: string;
  scenario?: string;
  annotaties: Annotatie[];
};

const anker = (id: string) => `annotatie-${id.toLowerCase().replace(/\./g, '')}`;

const css = `
.screen-profile-meta { display: flex; flex-wrap: wrap; gap: 0.75rem; margin-block: 1rem 1.5rem; }
.screen-profile-meta__item { border: 1px solid var(--don-grijs-300); border-radius: 0.25rem; background: var(--don-grijs-50); padding: 0.5rem 0.75rem; }
.screen-profile-meta__label { display: block; color: var(--don-grijs-600); font-size: 0.875rem; }
.screen-profile-shot { margin-block: 2rem; }
.screen-profile-shot__viewport { overflow-x: auto; border: 1px solid var(--don-grijs-300); background: white; }
.screen-profile-shot__canvas { position: relative; min-width: 58rem; }
.screen-profile-shot__canvas img { display: block; width: 100%; height: auto; }
.screen-profile-pin { position: absolute; inline-size: 2.5rem; block-size: 2.5rem; border: 3px solid white; border-radius: 999px; background: var(--don-robijnrood-500); color: white; font-weight: 700; font-size: 0.8rem; text-decoration: none; box-shadow: 0 0.25rem 0.75rem rgb(15 23 42 / 28%); transform: translate(-50%, -50%); }
.screen-profile-pin__label { position: absolute; inset-inline-start: 50%; inset-block-start: 50%; line-height: 1; transform: translate(-50%, -50%); }
.screen-profile-pin:hover, .screen-profile-pin:focus { color: white; outline: 3px solid var(--don-lichtblauw-500); outline-offset: 2px; text-decoration: none; }
.screen-profile-shot figcaption { color: var(--don-grijs-700); font-size: 0.95rem; margin-block-start: 0.75rem; }
.screen-profile-interactions td:first-child { white-space: nowrap; font-weight: 700; }
`;

export default function SchermProfiel({
  screenId,
  flow,
  afbeelding,
  alt,
  viewport,
  scenario = 'web-large-content',
  annotaties,
}: Props) {
  const src = useBaseUrl(afbeelding);
  const meta = [
    ['Scherm', screenId],
    ['Scenario', scenario],
    ['Viewport', viewport],
    ['Flow', flow],
  ];

  return (
    <>
      <style>{css}</style>

      <div className="screen-profile-meta" aria-label="Schermprofiel metadata">
        {meta.map(([label, waarde]) => (
          <div className="screen-profile-meta__item" key={label}>
            <span className="screen-profile-meta__label">{label}</span>
            <strong>{waarde}</strong>
          </div>
        ))}
      </div>

      <figure className="screen-profile-shot">
        <div className="screen-profile-shot__viewport">
          <div className="screen-profile-shot__canvas">
            <img src={src} alt={alt} />
            {annotaties
              .filter((a) => a.x !== undefined && a.y !== undefined)
              .map((a) => (
                <a
                  key={a.id}
                  className="screen-profile-pin"
                  style={{insetInlineStart: `${a.x}%`, insetBlockStart: `${a.y}%`}}
                  href={`#${anker(a.id)}`}
                  aria-label={`Annotatie ${a.id}: ${a.element}`}
                >
                  <span className="screen-profile-pin__label">{a.id}</span>
                </a>
              ))}
          </div>
        </div>
        <figcaption>
          Snapshot gegenereerd vanuit Storybook via Playwright. Pinnen gebruiken de posities uit het schermprofiel.
        </figcaption>
      </figure>

      <h2>Zichtbare interacties</h2>

      <table className="screen-profile-interactions">
        <thead>
          <tr>
            <th>Annotatie</th>
            <th>Element</th>
            <th>Interactie</th>
            <th>API-koppeling</th>
            <th>Resultaat</th>
          </tr>
        </thead>
        <tbody>
          {annotaties.map((a) => (
            <tr id={anker(a.id)} key={a.id}>
              <td>{a.id}</td>
              <td>{a.element}</td>
              <td>{a.interactie}</td>
              <td>{a.api ? <code>{a.api}</code> : '—'}</td>
              <td>{a.resultaat}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}
