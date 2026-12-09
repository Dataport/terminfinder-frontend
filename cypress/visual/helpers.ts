/// <reference types="cypress" />

export const viewports = [
  { device: 'mobile', width: 375, height: 667 },
  { device: 'tablet', width: 768, height: 1024 },
  { device: 'desktop', width: 1440, height: 900 }
] as const;

export const getBaseHref = (url = '') => {
  return Cypress.expose('baseHref') + url.replace('customerId', Cypress.expose('customerId'));
};

export const getApiUrl = (url: string) => {
  return Cypress.expose('apiUrl') + url.replace('customerId', Cypress.expose('customerId'));
};

const stabilizePage = () => {
  cy.document().then((doc) => {
    doc.querySelectorAll<HTMLImageElement>('img[loading="lazy"]').forEach((img) => (img.loading = 'eager'));

    const style = doc.createElement('style');
    style.textContent =
      'html { scroll-behavior: auto !important; } *, *::before, *::after { animation: none !important; transition: none !important; caret-color: transparent !important; }';
    doc.head.appendChild(style);
  });

  cy.document().its('fonts.status').should('equal', 'loaded');
  cy.document().should((doc) => {
    Array.from(doc.images).forEach((img) => expect(img.complete, `image loaded: ${img.src}`).to.equal(true));
  });
};

/**
 * Registers one test per viewport that runs `visit` and compares a full page snapshot named `<name>-<device>`.
 */
export const snapshotAllViewports = (name: string, visit: () => void) => {
  viewports.forEach(({ device, width, height }) => {
    it(`${name} (${device})`, () => {
      cy.viewport(width, height);
      visit();
      stabilizePage();
      cy.compareSnapshot(`${name}-${device}`);
    });
  });
};
