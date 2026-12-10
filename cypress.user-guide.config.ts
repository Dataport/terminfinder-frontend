import { defineConfig } from 'cypress';
import fs from 'node:fs';
import path from 'node:path';
import { sharedExpose } from './cypress.shared';

const outputDir = path.join('src', 'assets', 'user-guide');

// Generates the screenshots shown on /user-guide into `src/assets/user-guide`.
export default defineConfig({
  screenshotOnRunFailure: true,
  screenshotsFolder: 'cypress/snapshots/actual',
  video: false,
  defaultBrowser: 'edge',
  e2e: {
    specPattern: 'cypress/user-guide/**/*.cy.ts',
    supportFile: 'cypress/support/visual.ts',
    expose: {
      ...sharedExpose,
      fixedNow: '2030-06-14T10:00:00.000Z'
    },
    setupNodeEvents(on, _config) {
      // Element screenshots are cropped to the window, so use a window that is taller than the pages
      on('before:browser:launch', (browser, launchOptions) => {
        if (browser.family === 'chromium' && browser.name !== 'electron') {
          launchOptions.args.push('--window-size=1200,2400', '--force-device-scale-factor=1');
        }
        return launchOptions;
      });
      on('after:screenshot', (details) => {
        if (details.testFailure) {
          return;
        }
        fs.mkdirSync(outputDir, { recursive: true });
        const target = path.join(outputDir, `${details.name}.png`);
        fs.renameSync(details.path, target);
        return { path: target };
      });
    }
  }
});
