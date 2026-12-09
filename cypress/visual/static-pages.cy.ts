/// <reference types="cypress" />
import { getBaseHref, snapshotAllViewports } from './helpers';

const pages = [
  { name: 'imprint', path: '/#/imprint', selector: '[data-cy=imprintHeadline]' },
  { name: 'privacy', path: '/#/privacy', selector: '[data-cy=backBtn]' },
  { name: 'accessibility', path: '/#/accessibility', selector: '[data-cy=backBtn]' },
  { name: 'terms-of-service', path: '/#/termsOfService', selector: '[data-cy=backBtn]' },
  { name: 'plain-language', path: '/#/plain-language', selector: 'h1' },
  { name: 'sign-language', path: '/#/sign-language', selector: 'h1' }
];

context('visual: static pages', () => {
  pages.forEach(({ name, path, selector }) => {
    snapshotAllViewports(name, () => {
      cy.visit(getBaseHref(path));
      cy.url().should('include', path);
      cy.get(selector);
    });
  });
});
