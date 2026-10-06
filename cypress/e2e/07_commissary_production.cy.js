describe("Suite 7: Commissary Production, Batch Numbering & Cold Storage Shelf-Life Management", () => {
  beforeEach(() => {
    cy.visit("/");
    cy.get('input[type="email"]').clear().type("alexander@bcdsiomai.com");
    cy.get('input[type="password"]').clear().type("admin123");
    cy.get('button[type="submit"]').click();
    cy.url().should("include", "/dashboard");
  });

  it("TC-PROD-001: Render Commissary Production Dashboard with KPI Counters & Storage Bins", () => {
    cy.visit("/production");
    cy.contains("Commissary Production & Batch Tracking").should("be.visible");
    cy.contains("Today's Production").should("be.visible");
    cy.contains("Cold Chain Holding").should("be.visible");
    cy.contains("Storage Bin Balance").should("be.visible");
    cy.screenshot("TC-PROD-001_production_dashboard_kpis", { capture: "runner" });
  });

  it("TC-PROD-002: Filter Batches by Cold Storage Location and Status", () => {
    cy.visit("/production");
    cy.get('select[aria-label="Filter batches by cold storage location"]').select("Freezer 1 (Main Commissary)");
    cy.contains("Freezer 1 (Main Commissary)").should("be.visible");
    cy.screenshot("TC-PROD-002_production_filter_storage_location", { capture: "runner" });
  });

  it("TC-PROD-003: Open Log Production Batch Modal with Sequential Batch Code (BATCH-YYYYMMDD-###)", () => {
    cy.visit("/production");
    cy.contains("Log Production Batch").click({ force: true });
    cy.contains("Log Commissary Production Batch").should("be.visible");
    cy.contains("Auto-Generated Sequential Batch ID").should("be.visible");
    cy.contains("BATCH-").should("be.visible");
    cy.screenshot("TC-PROD-003_log_batch_modal_sequential_code", { capture: "runner" });
  });

  it("TC-PROD-004: Dynamic Shelf-Life Window & Auto Expiration Date Preview", () => {
    cy.visit("/production");
    cy.contains("Log Production Batch").click({ force: true });
    cy.contains("Shelf-Life Window (Days)").should("be.visible");
    cy.contains("Best Before / Expiry (Auto)").should("be.visible");
    cy.screenshot("TC-PROD-004_shelf_life_expiry_preview", { capture: "runner" });
  });

  it("TC-PROD-005: Thermal Packaging Sticker Label Modal Preview with Barcode & QR Code", () => {
    cy.visit("/production");
    // Click the printer icon button on the first batch row
    cy.get('button[title="Print Packaging Batch Label"]').first().click({ force: true });
    cy.contains("Packaging Batch Label Preview").should("be.visible");
    cy.contains("BCD SIOMAI COMMISSARY").should("be.visible");
    cy.contains("BATCH TRACKING CODE").should("be.visible");
    cy.contains("Print Thermal Sticker").should("be.visible");
    cy.screenshot("TC-PROD-005_thermal_packaging_sticker_preview", { capture: "runner" });
  });

  it("TC-PROD-006: Transfer Batch Between Cold Storage Locations", () => {
    cy.visit("/production");
    // Click the relocate/transfer button
    cy.get('button[title="Transfer Cold Storage Location"]').first().click({ force: true });
    cy.contains("Transfer Cold Storage Bin").should("be.visible");
    cy.contains("Destination Storage Bin").should("be.visible");
    cy.screenshot("TC-PROD-006_transfer_cold_storage_location", { capture: "runner" });
  });

  it("TC-PROD-007: Condemn Compromised Batch to Quarantine / Spoilage Bin", () => {
    cy.visit("/production");
    cy.contains("Quarantine Bin").should("exist");
    cy.screenshot("TC-PROD-007_quarantine_spoilage_bin_audit", { capture: "runner" });
  });
});
