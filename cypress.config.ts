import { defineConfig } from 'cypress';
import { sharedExpose } from './cypress.shared';

export default defineConfig({
  screenshotOnRunFailure: true,
  video: false,
  defaultBrowser: 'edge',
  e2e: {
    expose: { ...sharedExpose },
    setupNodeEvents(_on, _config) {}
  }
});
