/// <reference types="cypress" />
import './e2e';
import { addCompareSnapshotCommand } from 'cypress-visual-regression/dist/command';
import values from '../fixtures/values.json';

addCompareSnapshotCommand({
  capture: 'fullPage',
  // Maximum fraction of differing pixels (0.005 = 0.5%). Absorbs minor rendering differences between browser versions.
  errorThreshold: 0.005
});

beforeEach(() => {
  cy.clock(Date.parse(Cypress.expose('fixedNow')), ['Date']);

  cy.intercept(
    {
      method: 'GET',
      url: Cypress.expose('apiUrl') + values.getAppUrl
    },
    {
      body: values.getApp
    }
  );
});
