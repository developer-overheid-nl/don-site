// De Tools API filtert zelf op evenementen die nog niet voorbij zijn
// (endsAfter); dit is wat hij dan teruggeeft.
const hour = 60 * 60 * 1000;
const now = Date.now();
const event = (id, title, startsAt) => ({
  id,
  title,
  startsAt: new Date(startsAt).toISOString(),
  endsAt: new Date(startsAt + hour).toISOString(),
  location: "Some place",
  summary:
    "Fysieke meetup voor iedereen die betrokken is bij of interesse heeft in het bouwen van software binnen de overheid.",
  url: "https://developer.overheid.nl/",
});
const events = [
  event("today", "Event Today", now),
  event("tomorrow", "Event Tomorrow", now + 24 * hour),
];

describe('The Home Page', () => {
  beforeEach(() => {
    cy.intercept('GET', '**/events?*', { body: events, headers: { 'Total-Pages': '1' } }).as('getEvents');
    cy.intercept('GET', '/blog/feed.json', { fixture: 'feed.json' }).as('getBlogFeed');
  });

  it('successfully loads', () => {
    cy.visit('/');
  })

  it('has content', () => {
    cy.visit('/');

    cy.get('[data-testid="hero-text"]')
      .should('have.text', "Eén plek met informatie, bronnen, tools en codevoorbeelden van de overheid voor developers over privacy, security, toegankelijkheid, DevOps, infra, data, AI, standaarden, API\'s, Open Source en meer.")
    
    cy.get('nav[aria-label="Main"] [aria-label="Onze GitHub repositories"]').should('exist');
    cy.get('nav[aria-label="Main"] [aria-label="Zoek op deze pagina"]').should('exist');
  });

  it('shows upcoming events', () => {
    cy.visit('/');
    cy.wait('@getEvents').its('request.url').should('include', 'endsAfter=');

    let eventsList = cy.contains('h2', 'Aankomende evenementen').next('ul').children();

    // Twee evenementen plus de link naar alle evenementen.
    eventsList.should('have.length', 3).then( items => {
      expect(items[0]).to.contain.text('Event Today');
      expect(items[1]).to.contain.text('Event Tomorrow');
      expect(items[2]).to.contain.text('Bekijk alle evenementen');
    });
  });

  it('shows latest blogposts', () => {
    cy.visit('/');
    cy.wait(['@getBlogFeed']);

    let blogpostList = cy.contains('h2', 'Laatste blogposts').next('ul').children('li');

    blogpostList.should('have.length', 4).then( items => {
      expect(items[0]).to.contain.text('overheidssoftware');
      expect(items[1]).to.contain.text('1 juli 2026');
      expect(items[3]).to.contain.text('Volle zaal');
      expect(items).not.to.contain.text('Wij waren op FOST');
    });
  });
});
