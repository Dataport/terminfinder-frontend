import { defineConfig } from 'cypress';

export default defineConfig({
  screenshotOnRunFailure: true,
  video: false,
  defaultBrowser: 'edge',
  e2e: {
    setupNodeEvents(_on, _config) {}
  }
});
