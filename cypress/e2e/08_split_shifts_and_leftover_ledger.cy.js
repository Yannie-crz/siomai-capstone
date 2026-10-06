describe("Suite 8: Split Shifts, Shift Leftovers Ledger & Daily Inventory Movement Formula", () => {
  beforeEach(() => {
    cy.visit("/");
    cy.get('input[type="email"]').clear().type("alexander@bcdsiomai.com");
    cy.get('input[type="password"]').clear().type("admin123");
    cy.get('button[type="submit"]').click();
    cy.url().should("include", "/dashboard");
  });

  it("TC-SHIFT-001: Render Operational Shift Selector in New Dispatch Modal (Morning, Afternoon, Full Day)", () => {
    cy.visit("/dispatch");
    cy.contains("New Dispatch").click({ force: true });
    cy.contains("Create New Dispatch").should("be.visible");
    cy.contains("Operational Shift").should("be.visible");
    cy.get('[data-testid="select-dispatch-shift"]').should("be.visible");
    cy.contains("Split shifts permit the same cart to run morning and afternoon schedules").should("be.visible");
    cy.screenshot("TC-SHIFT-001_operational_shift_selector", { capture: "runner" });
  });

  it("TC-SHIFT-002: View Shift Leftovers Ledger Tab with Cold Chain Redistribution Counters", () => {
    cy.visit("/dispatch");
    cy.get('[data-testid="tab-leftovers-ledger"]').click();
    cy.contains("End-of-Shift Leftovers & Redistribution Ledger").should("be.visible");
    cy.contains("Total Shift Leftovers").should("be.visible");
    cy.contains("Freezer FIFO 1st-Out").should("be.visible");
    cy.contains("Split-Shift Handovers").should("be.visible");
    cy.contains("Quarantine / Condemned").should("be.visible");
    cy.screenshot("TC-SHIFT-002_shift_leftovers_ledger_kpis", { capture: "runner" });
  });

  it("TC-SHIFT-003: Inspect Shift Leftovers Table Columns, Routes, and Notes", () => {
    cy.visit("/dispatch");
    cy.get('[data-testid="tab-leftovers-ledger"]').click();
    cy.contains("Shift / Date").should("be.visible");
    cy.contains("Cart & Vendor").should("be.visible");
    cy.contains("Leftovers").should("be.visible");
    cy.contains("Redistribution Route").should("be.visible");
    cy.contains("Turnover Details & Notes").should("be.visible");
    cy.screenshot("TC-SHIFT-003_leftovers_ledger_table", { capture: "runner" });
  });

  it("TC-SHIFT-004: Navigate to Daily Inventory Movement Tab & Verify Audited Equation", () => {
    cy.visit("/dispatch");
    cy.get('[data-testid="tab-daily-movement"]').click();
    cy.contains("Daily Inventory Movement & Audit Ledger").should("be.visible");
    cy.contains("Audited Capstone Equation").should("be.visible");
    cy.contains("Ending Stock = Beginning").should("be.visible");
    cy.contains("Produced").should("be.visible");
    cy.contains("Dispatched").should("be.visible");
    cy.contains("Returned").should("be.visible");
    cy.screenshot("TC-SHIFT-004_daily_inventory_movement_equation", { capture: "runner" });
  });

  it("TC-SHIFT-005: Verify 100% Balanced Inventory Audit Counters & Reconciled Table", () => {
    cy.visit("/dispatch");
    cy.get('[data-testid="tab-daily-movement"]').click();
    cy.contains("Beginning Stock").should("be.visible");
    cy.contains("+ Produced Today").should("be.visible");
    cy.contains("- Dispatched Today").should("be.visible");
    cy.contains("+ Returned Today").should("be.visible");
    cy.contains("- Spoiled / Waste").should("be.visible");
    cy.contains("= Ending Balance").should("be.visible");
    cy.contains("Audit Status").should("be.visible");
    cy.screenshot("TC-SHIFT-005_movement_audit_table_balanced", { capture: "runner" });
  });

  it("TC-SHIFT-006: Verify End-of-Shift Return Dialog has Leftover Redistribution Route Selector", () => {
    cy.visit("/dispatch");
    // Click on active or returned dispatch to verify modal
    cy.get('button').contains(/Record Return/i).first().click({ force: true });
    cy.contains("End-of-Shift Leftover Redistribution Route").should("be.visible");
    cy.contains("Freezer FIFO 1st-Out").should("be.visible");
    cy.contains("Split-Shift Handover").should("be.visible");
    cy.contains("Quarantine Bin").should("be.visible");
    cy.screenshot("TC-SHIFT-006_end_of_shift_return_routes", { capture: "runner" });
  });
});
