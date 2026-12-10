/// <reference types="cypress" />
import { getBaseHref, snapshotAllViewports } from './helpers';

const pages = [
  { name: 'imprint', path: '/#/imprint', selector: '[data-cy=imprintHeadline]' },
  { name: 'plain-language', path: '/#/plain-language', selector: 'h1' },
  { name: 'sign-language', path: '/#/sign-language', selector: 'h1' },
  { name: 'user-guide', path: '/#/user-guide', selector: '[data-cy=userGuideHeadline]' }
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
