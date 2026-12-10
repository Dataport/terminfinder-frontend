/// <reference types="cypress" />
import values from '../fixtures/values.json';
import { getApiUrl, getBaseHref } from '../visual/helpers';

// Generates the screenshots for /user-guide: `npm run user-guide:screenshots`
// Different colors so that the screenshots stand out from the page background of the guide
const colors: Record<string, string> = {
  primary: '#3a424b',
  'primary-lighter-10': '#505b68',
  secondary: '#7d212b',
  danger: '#9e292b',
  'light-gray': '#eeeff1',
  'medium-gray': '#ccd0d4',
  'dark-gray': '#53595f',
  'focus-border': '#3a424b',
  'toolbar-background-color': '#ccd0d4',
  'primary-background-color': '#eeeff1'
};

const exampleOrigin = 'https://terminfinder.example.com/';
const exampleAppointmentId = 'e6f6a71b-ec78-45b0-bf16-cf6e3ac3e347';
const exampleAdminId = '5c207df4-5187-4e09-aa79-9638cfef7357';
const examplePassword = 'Hallo2030!';

const exampleAppointment = {
  creatorName: 'Max Mustermann',
  subject: 'Teamsitzung',
  place: 'Besprechungsraum 2',
  description: 'Wir sprechen über den aktuellen Stand und sammeln Themen für die kommenden Wochen'
};
const exampleDates = [
  { startDate: '2030-06-15', startTime: '08:00:00.000+00:00', endDate: '2030-06-15', endTime: '10:00:00.000+00:00' },
  { startDate: '2030-06-16', startTime: '12:00:00.000+00:00', endDate: '2030-06-16', endTime: '13:00:00.000+00:00' }
];
const exampleParticipants = [
  'Clara Fischer',
  'Jonas Becker'
];

type MockAppointment = { suggestedDates: object[]; participants: object[] };
const withExampleData = <T extends MockAppointment>(body: T) => ({
  ...body,
  ...exampleAppointment,
  appointmentId: exampleAppointmentId,
  suggestedDates: body.suggestedDates.map((date, index) => ({ ...date, ...exampleDates[index] })),
  participants: body.participants.map((participant, index) => ({ ...participant, name: exampleParticipants[index] }))
});

const maskOrigin = () => {
  cy.document().then((doc) => {
    const localOrigin = `${doc.location.origin}${doc.location.pathname}`;
    const walker = doc.createTreeWalker(doc.body, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      const node = walker.currentNode;
      if (node.textContent?.includes(localOrigin)) {
        node.textContent = node.textContent.replace(localOrigin, exampleOrigin);
      }
    }
  });
};

// Hides neighboring cards while a padded snippet is captured, so that only the page background surrounds it
const setNeighboursVisibility = (target: HTMLElement, visibility: 'hidden' | '') => {
  target.ownerDocument
    .querySelectorAll<HTMLElement>(
      '.section-container, .copy-modes-wrapper, .tooltip, [data-cy=addSuggestedDateButton]'
    )
    .forEach((element) => {
      if (element !== target && !target.contains(element) && !element.contains(target)) {
        element.style.visibility = visibility;
      }
    });
};

// Keeps only the last date card and the copy bar below it, which belong together
const toggleCopyShotLayout = (form: HTMLElement, hide: boolean) => {
  const cards = Array.from(form.querySelectorAll<HTMLElement>(':scope > .section-container'));
  const addButtonRow = form.querySelector<HTMLElement>(':scope > .row.mt-2');
  const navigation = form.querySelector<HTMLElement>(':scope > app-navigation');
  [
    ...cards.slice(0, -1),
    addButtonRow,
    navigation
  ].forEach((element) => element && (element.style.display = hide ? 'none' : ''));
};

const shot = (name: string, selector = '#main', index = 0, padding = 0) => {
  cy.document().then((doc) => {
    Object.entries(colors).forEach(
      ([
        key,
        value
      ]) => doc.documentElement.style.setProperty('--' + key, value)
    );
  });
  cy.document().its('fonts.status').should('equal', 'loaded');
  cy.get(selector)
    .eq(index)
    .then(($element) => {
      if (padding) {
        setNeighboursVisibility($element[0], 'hidden');
      }
    })
    .screenshot(name, { overwrite: true, padding })
    .then(($element) => {
      if (padding) {
        setNeighboursVisibility($element[0], '');
      }
    });
};

context('user guide screenshots', () => {
  const snippetPadding = 16;

  beforeEach(() => cy.viewport(1000, 2000));

  it('date variants', () => {
    cy.visit(getBaseHref());
    cy.get('[data-cy=createPollInput]').type(exampleAppointment.subject);
    cy.get('[data-cy=checkbox]').click();
    cy.get('[data-cy=createPollButton]').click();
    cy.get('[data-cy=nameInput]').type(exampleAppointment.creatorName);
    cy.get('[data-cy=next]').click();

    cy.get('[data-cy=startDateInput]').first().type(exampleDates[0].startDate);

    cy.get('[data-cy=addSuggestedDateButton]').click();
    cy.get('[data-cy=startDateInput]').last().type(exampleDates[1].startDate);
    cy.get('[data-cy=addTimesButton]').last().click();
    cy.get('[data-cy=startTimeInput]').last().type('10:00');
    cy.get('[data-cy=endTimeInput]').last().type('12:00');

    cy.get('[data-cy=addSuggestedDateButton]').click();
    cy.get('[data-cy=startDateInput]').last().type('2030-06-17');
    cy.get('[data-cy=endAtOtherDayButton]').last().click();
    cy.get('[data-cy=endDateInput]').last().type('2030-06-18');

    cy.get('[data-cy=addSuggestedDateButton]').click();
    cy.get('[data-cy=startDateInput]').last().type('2030-06-19');
    cy.get('[data-cy=endAtOtherDayButton]').last().click();
    cy.get('[data-cy=endDateInput]').last().type('2030-06-20');
    cy.get('[data-cy=addTimesWithEndOnOtherDay]').last().click();
    cy.get('[data-cy=startTimeInputSecondColumn]').last().type('09:00');
    cy.get('[data-cy=endTimeInputSecondColumn]').last().type('17:00');

    cy.get('h1').click();
    [
      'dates-date',
      'dates-times',
      'dates-multiday',
      'dates-multiday-times'
    ].forEach((name, index) => shot(name, '.section-container', index, snippetPadding));
  });
  it('overview with all date formats', () => {
    cy.visit(getBaseHref());
    cy.get('[data-cy=createPollInput]').type(exampleAppointment.subject);
    cy.get('[data-cy=checkbox]').click();
    cy.get('[data-cy=createPollButton]').click();
    cy.get('[data-cy=nameInput]').type(exampleAppointment.creatorName);
    cy.get('[data-cy=locationInput]').type(exampleAppointment.place);
    cy.get('[data-cy=next]').click();

    const addDate = (day: string, endDay?: string, start?: string, end?: string) => {
      cy.get('[data-cy=startDateInput]').last().type(`2030-06-${day}`);
      if (endDay) {
        cy.get('[data-cy=endAtOtherDayButton]').last().click();
        cy.get('[data-cy=endDateInput]').last().type(`2030-06-${endDay}`);
      }
      if (start) {
        cy.get(endDay ? '[data-cy=addTimesWithEndOnOtherDay]' : '[data-cy=addTimesButton]')
          .last()
          .click();
        const suffix = endDay ? 'SecondColumn' : '';
        cy.get(`[data-cy=startTimeInput${suffix}]`).last().type(start);
        if (end) {
          cy.get(`[data-cy=endTimeInput${suffix}]`).last().type(end);
        }
      }
    };
    const next = () => {
      cy.get('h1').click();
      cy.get('[data-cy=addSuggestedDateButton]').click();
    };

    addDate('20');
    next();
    addDate('21', undefined, '10:00');
    next();
    addDate('22', undefined, '10:00', '12:00');
    next();
    addDate('23', '24');
    next();
    addDate('25', '26', '10:00');
    next();
    addDate('27', '28', '10:00', '12:00');

    cy.get('h1').click();
    cy.get('[data-cy=next]').click();
    cy.get('[data-cy=next]').click();
    cy.location('href').should('include', '/#/overview');
    shot('overview');
  });
  it('creator flow', () => {
    cy.visit(getBaseHref());
    cy.get('[data-cy=createPollInput]').type(exampleAppointment.subject);
    cy.get('[data-cy=checkbox]').click();
    cy.viewport(1000, 1600);
    cy.get('#bottom-edge').invoke('css', 'display', 'none');
    shot('home', '.container');
    cy.viewport(1000, 2000);
    cy.get('[data-cy=createPollButton]').click();

    cy.get('[data-cy=nameInput]').type(exampleAppointment.creatorName);
    cy.get('[data-cy=locationInput]').type(exampleAppointment.place);
    cy.get('[data-cy=descriptionInput]').type(exampleAppointment.description);
    shot('create');
    cy.get('[data-cy=next]').click();

    cy.get('[data-cy=startDateInput]').type(exampleDates[0].startDate);
    cy.get('[data-cy=addTimesButton]').click();
    cy.get('[data-cy=startTimeInput]').type('10:00');
    cy.get('[data-cy=endTimeInput]').type('12:00');
    cy.get('[data-cy=addSuggestedDateButton]').click();
    cy.get('[data-cy=startDateInput]').last().type(exampleDates[1].startDate);
    cy.get('[data-cy=addTimesButton]').last().click();
    cy.get('[data-cy=startTimeInput]').last().type('14:00');
    cy.get('[data-cy=endTimeInput]').last().type('15:00');
    cy.get('[data-cy=startDateInput]').first().should('have.value', exampleDates[0].startDate);
    cy.get('h1').click();
    shot('dates');
    cy.get('[data-cy=copyModesToggle]').click();
    cy.get('[data-cy=copySuggestedDateButton-ALL]').should('be.visible');
    cy.get('form[aria-labelledby=date-choose-heading]').then(($form) => toggleCopyShotLayout($form[0], true));
    shot('dates-copy', 'form[aria-labelledby=date-choose-heading]', 0, snippetPadding);
    cy.get('form[aria-labelledby=date-choose-heading]').then(($form) => toggleCopyShotLayout($form[0], false));
    cy.get('[data-cy=next]').click();

    cy.location('href').should('include', '/#/settings');
    cy.get('[data-cy=checkbox]').click();
    cy.get('[data-cy=passwordInput]').type(examplePassword);
    cy.get('[data-cy=repeatPasswordInput]').type(examplePassword);
    shot('settings');
    cy.get('[data-cy=next]').click();

    cy.location('href').should('include', '/#/overview');
    cy.intercept(
      { method: 'POST', url: getApiUrl(values.postCreateAppointmentUrl) },
      {
        statusCode: 201,
        body: { ...withExampleData(values.postCreateAppointment), adminId: exampleAdminId }
      }
    );
    cy.get('[data-cy=next]').click();
    cy.url().should('include', '/#/links');
    maskOrigin();
    shot('links');
  });

  it('participant flow', () => {
    cy.intercept({ method: 'GET', url: getApiUrl(values.appointmentProtectionUrl) }, values.appointmentProtection);
    cy.visit(getBaseHref(values.inviteLink));
    cy.get('[data-cy=passwordInput]');
    shot('password');

    cy.intercept({ method: 'GET', url: getApiUrl(values.appointmentProtectionUrl) }, values.appointmentProtectionFalse);
    cy.intercept(
      { method: 'GET', url: getApiUrl(values.getAppointmentUrl) },
      {
        headers: { 'content-type': 'application/terminfinder.api-v1+json' },
        body: withExampleData(values.getAppointment_2_user)
      }
    );
    cy.visit(getBaseHref(values.inviteLink));
    cy.get('[data-cy=pollHeading]');
    shot('poll');
    cy.get('[data-cy=addParticipantButton]').first().click();
    cy.get('[data-cy=nameInput]').type('Mia Schneider');
    cy.get('#desktop-voting-status-accepted-1').click();
    cy.get('[data-cy=submitPoll]').should('be.visible');
    shot('poll-participant');
  });

  it('admin flow', () => {
    cy.intercept({ method: 'GET', url: getApiUrl(values.adminProtectionUrl) }, values.adminProtectionFalse);
    cy.intercept(
      { method: 'GET', url: getApiUrl(values.getAdminUrl) },
      {
        headers: { 'content-type': 'application/terminfinder.api-v1+json' },
        body: withExampleData(values.getAdmin)
      }
    );
    cy.visit(getBaseHref(values.adminLink));
    cy.get('[data-cy=adminHeading]');
    maskOrigin();
    cy.get('#main').then(($main) => $main[0].style.setProperty('padding-bottom', '1rem', 'important'));
    shot('admin-dashboard');
  });
});
