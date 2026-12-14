/// <reference types="cypress" />
import dayjs from 'dayjs';
import values from '../fixtures/values.json';
import { getApiUrl, getBaseHref, snapshotAllViewports } from './helpers';

const now = () => dayjs(Cypress.expose('fixedNow'));

const mockAdmin = () => {
  cy.intercept({ method: 'GET', url: getApiUrl(values.adminProtectionUrl) }, values.adminProtectionFalse);
  cy.intercept(
    { method: 'GET', url: getApiUrl(values.getAdminUrl) },
    { headers: { 'content-type': 'application/terminfinder.api-v1+json' }, body: values.getAdmin }
  );
};

const moveToAdminDashboard = () => {
  mockAdmin();
  cy.visit(getBaseHref(values.adminLink));
  cy.location('href').should('include', '/#/admin/dashboard');
  cy.get('[data-cy=adminHeading]');
};

const moveToPollAdmin = () => {
  moveToAdminDashboard();
  cy.get('[data-cy=changePollLink]').click();
  cy.location('href').should('include', '/#/poll-admin');
  cy.get('[data-cy=adminCreateAppoint]');
};

const moveToAdminDates = () => {
  moveToPollAdmin();
  cy.get('[data-cy=next]').click();
  cy.location('href').should('include', '/#/admin/dates');
  cy.get('[data-cy=adminSuggestedDates]');
};

const moveToAdminSettings = () => {
  moveToAdminDates();
  cy.get('#removeDate-0').click();
  cy.get('#suggested-date-start-date-0').type(now().add(2, 'd').format('YYYY-MM-DD'));
  cy.get('[data-cy=addSuggestedDateButton]').click();
  cy.get('#suggested-date-start-date-1').type(now().add(1, 'd').format('YYYY-MM-DD'));
  cy.get('#suggested-date-start-date-1').should('have.value', now().add(1, 'd').format('YYYY-MM-DD'));
  cy.get('[data-cy=next]').click();
  cy.location('href').should('include', '/#/admin/settings');
  cy.get('[data-cy=adminSettings]');
};

const moveToAdminOverview = () => {
  moveToAdminSettings();
  cy.get('[data-cy=checkbox]').click();
  cy.get('[data-cy=passwordInput]').type('Hallo2021!');
  cy.get('[data-cy=passwordInput]').should('have.value', 'Hallo2021!');
  cy.get('[data-cy=repeatPasswordInput]').type('Hallo2021!');
  cy.get('[data-cy=next]').click();
  cy.location('href').should('include', '/#/admin/overview');
  cy.get('[data-cy=adminOverview]');
};

const moveToAdminLinks = () => {
  moveToAdminOverview();
  cy.intercept(
    { method: 'DELETE', url: getApiUrl(values.deleteSuggestedDateUrl) },
    { headers: { 'content-type': 'application/terminfinder.api-v1+json' }, body: values.getAdmin }
  );
  cy.intercept(
    { method: 'PUT', url: getApiUrl(values.postCreateAppointmentUrl) },
    { statusCode: 200, body: values.postCreateAppointment }
  );
  cy.get('[data-cy=next]').click();
  cy.location('href').should('include', '/#/admin/links');
  cy.get('[data-cy=adminLinks]');
};

context('visual: admin', () => {
  snapshotAllViewports('password-admin', () => {
    cy.intercept({ method: 'GET', url: getApiUrl(values.adminProtectionUrl) }, values.adminProtection);
    cy.visit(getBaseHref(values.adminLink));
    cy.url().should('include', '/#/password');
    cy.get('[data-cy=passwordInput]');
  });

  snapshotAllViewports('admin-dashboard', moveToAdminDashboard);

  snapshotAllViewports('admin-poll', moveToPollAdmin);

  snapshotAllViewports('admin-dates', moveToAdminDates);

  snapshotAllViewports('admin-settings', moveToAdminSettings);

  snapshotAllViewports('admin-overview', moveToAdminOverview);

  snapshotAllViewports('admin-links', moveToAdminLinks);
});
