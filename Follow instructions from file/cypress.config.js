import { defineConfig } from "cypress";

export default defineConfig({
  e2e: {
    baseUrl: "https://bcdsiomai.tech",
    viewportWidth: 1280,
    viewportHeight: 800,
    screenshotOnRunFailure: true,
    screenshotsFolder: "cypress/screenshots",
    videosFolder: "cypress/videos",
    video: false,
    trashAssetsBeforeRuns: false,
    defaultCommandTimeout: 10000,
    pageLoadTimeout: 30000,
    setupNodeEvents(on, config) {
      // implement node event listeners here if needed
      return config;
    },
  },
});
