/// <reference types="cypress" />
import values from '../fixtures/values.json';
import { getApiUrl, getBaseHref, snapshotAllViewports } from './helpers';

const visitPoll = (appointment: object) => {
  cy.intercept({ method: 'GET', url: getApiUrl(values.appointmentProtectionUrl) }, values.appointmentProtectionFalse);
  cy.intercept(
    { method: 'GET', url: getApiUrl(values.getAppointmentUrl) },
    { headers: { 'content-type': 'application/terminfinder.api-v1+json' }, body: appointment }
  );

  cy.visit(getBaseHref(values.inviteLink));
  cy.get('[data-cy=pollHeading]');
};

context('visual: poll', () => {
  snapshotAllViewports('poll', () => visitPoll(values.getAppointment));

  snapshotAllViewports('poll-participants', () => visitPoll(values.getAppointment_2_user));

  snapshotAllViewports('password-poll', () => {
    cy.intercept({ method: 'GET', url: getApiUrl(values.appointmentProtectionUrl) }, values.appointmentProtection);
    cy.visit(getBaseHref(values.inviteLink));
    cy.url().should('include', '/#/password');
    cy.get('[data-cy=passwordInput]');
  });
});
