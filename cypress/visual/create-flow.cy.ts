/// <reference types="cypress" />
import { snapshotAllViewports } from './helpers';

context('visual: create flow', () => {
  snapshotAllViewports('home', () => cy.moveToHomeView());
  snapshotAllViewports('create', () => cy.moveToCreateView());
  snapshotAllViewports('dates', () => cy.moveToSelectDatesView());
  snapshotAllViewports('settings', () => cy.moveToSettingsView());
  snapshotAllViewports('overview', () => cy.moveToOverviewView());
  snapshotAllViewports('links', () => cy.moveToLinksView());
});
