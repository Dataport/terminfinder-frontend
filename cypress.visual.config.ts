import { defineConfig } from 'cypress';
import { configureVisualRegression } from 'cypress-visual-regression';
import { sharedExpose } from './cypress.shared';

export default defineConfig({
  screenshotOnRunFailure: true,
  screenshotsFolder: 'cypress/snapshots/actual',
  video: false,
  e2e: {
    specPattern: 'cypress/visual/**/*.cy.ts',
    supportFile: 'cypress/support/visual.ts',
    expose: {
      ...sharedExpose,
      visualRegressionType: 'regression',
      visualRegressionBaseDirectory: 'cypress/snapshots/base',
      visualRegressionDiffDirectory: 'cypress/snapshots/diff',
      visualRegressionGenerateDiff: 'fail',
      fixedNow: '2030-06-14T10:00:00.000Z'
    },
    setupNodeEvents(on, _config) {
      configureVisualRegression(on);

      // Headless browsers default to 1280x720, which would crop the desktop viewport
      on('before:browser:launch', (browser, launchOptions) => {
        if (browser.family === 'chromium' && browser.name !== 'electron') {
          launchOptions.args.push('--window-size=1920,1080', '--force-device-scale-factor=1');
        }
        return launchOptions;
      });
    }
  }
});
