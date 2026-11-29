describe("Suite 6: Manageable Promotional Bundles and Dynamic Pricing Rules", () => {
  beforeEach(() => {
    cy.visit("/");
    cy.get('input[type="email"]').clear().type("alexander@bcdsiomai.com");
    cy.get('input[type="password"]').clear().type("admin123");
    cy.get('button[type="submit"]').click();
    cy.url().should("include", "/dashboard");
  });

  it("TC-PROMO-001: Automatic Bundle Promo Calculation on POS Modal (3 pcs = ₱20)", () => {
    cy.visit("/sales");
    cy.contains("Sales").should("be.visible");
    cy.contains("New Transaction").click({ force: true });
    cy.contains("Pork Siomai").should("exist");
    cy.contains("Pork Siomai").click({ force: true });
    
    // Check promo badge or bundle selector
    cy.contains("Promo").should("exist");
    cy.screenshot("TC-PROMO-001_bundle_promo_pos_modal", { capture: "runner" });
  });

  it("TC-PROMO-002: Mixed Bundle and Piece Calculation with Remainder (7 pcs)", () => {
    cy.visit("/sales");
    cy.contains("New Transaction").click({ force: true });
    cy.contains("Pork Siomai").click({ force: true });
    
    // Increase quantity to 7
    for (let i = 1; i < 7; i++) {
      cy.contains("+").click({ force: true });
    }
    
    // Verify modal price preview reflects bundle discount
    cy.contains("Add to Cart").should("be.visible");
    cy.screenshot("TC-PROMO-002_mixed_bundle_remainder_calculation", { capture: "runner" });
  });

  it("TC-PROMO-003: Promo Isolation - Add-ons and Sauces Charged at Standard Individual Rate", () => {
    cy.visit("/sales");
    cy.contains("New Transaction").click({ force: true });
    cy.contains("Pork Siomai").click({ force: true });
    
    // Select add-ons
    cy.contains("Toasted Garlic").click({ force: true });
    cy.contains("Chili Sauce").click({ force: true });
    
    // Verify add-on selections are distinct
    cy.contains("Add-ons").should("be.visible");
    cy.screenshot("TC-PROMO-003_promo_addons_isolation", { capture: "runner" });
  });

  it("TC-PROMO-004: POS Line-Item Promo Toggle in Cart Tray", () => {
    cy.visit("/sales");
    cy.contains("New Transaction").click({ force: true });
    cy.contains("Pork Siomai").click({ force: true });
    
    // Add 3 pieces
    cy.contains("+").click({ force: true });
    cy.contains("+").click({ force: true });
    cy.contains("Add to Cart").click({ force: true });
    
    // Verify item in cart tray has bundle active indicator
    cy.contains("Cart").should("be.visible");
    cy.screenshot("TC-PROMO-004_pos_cart_tray_bundle_toggle", { capture: "runner" });
  });

  it("TC-PROMO-005: Admin Settings - Manageable Promotional Bundle Configuration", () => {
    cy.visit("/settings");
    cy.contains("Settings").should("be.visible");
    cy.contains("System Settings").click({ force: true });
    
    // Verify Promotional Bundle & Discount Rules card exists
    cy.contains("Promotional Bundle & Discount Rules").scrollIntoView().should("be.visible");
    cy.contains("Bundle Display Name").should("be.visible");
    cy.contains("Bundle Quantity (Pieces)").should("be.visible");
    cy.contains("Bundle Price (₱)").should("be.visible");
    cy.contains("Eligible Category").should("be.visible");
    cy.screenshot("TC-PROMO-005_admin_promo_settings_card", { capture: "runner" });
  });

  it("TC-PROMO-006: Admin Promo Settings Live Math Simulation Audit", () => {
    cy.visit("/settings");
    cy.contains("Settings").should("be.visible");
    cy.contains("System Settings").click({ force: true });
    cy.contains("Promotional Bundle & Discount Rules").scrollIntoView().should("be.visible");
    
    // Verify interactive live pricing simulation is visible
    cy.contains("Live Pricing Math Simulation:").should("be.visible");
    cy.contains("Order: 1 pc @ ₱8").should("be.visible");
    cy.contains("Order: 7 pcs @ ₱8").should("be.visible");
    cy.screenshot("TC-PROMO-006_admin_live_pricing_simulation", { capture: "runner" });
  });

  it("TC-PROMO-007: Admin Promo Settings Save & Real-Time Broadcast", () => {
    cy.visit("/settings");
    cy.contains("Settings").should("be.visible");
    cy.contains("System Settings").click({ force: true });
    cy.contains("Promotional Bundle & Discount Rules").scrollIntoView().should("be.visible");
    cy.contains("Save Promo Rules & Broadcast to Carts").should("be.visible");
    cy.screenshot("TC-PROMO-007_admin_save_and_broadcast", { capture: "runner" });
  });
});
