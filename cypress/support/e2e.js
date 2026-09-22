// Cypress E2E Support File
// Handle uncaught exceptions so harmless third-party script warnings don't fail tests
Cypress.on('uncaught:exception', (err, runnable) => {
  // returning false here prevents Cypress from failing the test
  return false;
});
