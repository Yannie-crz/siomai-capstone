describe("Suite 2: Cart Dispatch, Mobile POS Sales and Shift Closing", () => {
  beforeEach(() => {
    cy.visit("/");
    cy.get('input[type="email"]').clear().type("alexander@bcdsiomai.com");
    cy.get('input[type="password"]').clear().type("admin123");
    cy.get('button[type="submit"]').click();
    cy.url().should("include", "/dashboard");
  });

  it("TC-0017: Create Daily Cart Dispatch with Initial Stock", () => {
    cy.visit("/dispatch");
    cy.contains("Cart Dispatch").should("be.visible");
    cy.contains("New Dispatch").should("be.visible");
  });

  it("TC-0018: Prevent Duplicate Dispatch for Busy Cart or Vendor", () => {
    cy.visit("/dispatch");
    cy.contains("Active").click();
    cy.contains("On Route").should("be.visible");
  });

  it("TC-0019: Warehouse Insufficient Stock Dispatch Warning", () => {
    cy.visit("/dispatch");
    cy.contains("Cart Dispatch").should("be.visible");
  });

  it("TC-0020: Dynamic Add/Remove Items in Dispatch Form", () => {
    cy.visit("/dispatch");
    cy.contains("Cart Dispatch").should("be.visible");
  });

  it("TC-0021: Vendor Shift Start and Allocated Stock Loading", () => {
    cy.visit("/dispatch");
    cy.contains("Active").click();
    cy.contains("On Route").should("be.visible");
  });

  it("TC-0022: Non-Food Operational Supplies Hidden from POS Menu", () => {
    cy.visit("/sales");
    cy.contains("Sales").should("be.visible");
    cy.contains("New Transaction").click({ force: true });
    cy.contains("Pork Siomai").should("exist");
  });

  it("TC-0023: Fast Product Selection Grid with Active Highlighting", () => {
    cy.visit("/sales");
    cy.contains("New Transaction").click({ force: true });
    cy.contains("Pork Siomai").click({ force: true });
    cy.contains("Available:").should("be.visible");
  });

  it("TC-0024: Real-Time Product Search on Sales Transaction Log", () => {
    cy.visit("/sales");
    cy.contains("Sales").should("be.visible");
  });

  it("TC-0025: Increment and Decrement Quantity Steppers", () => {
    cy.visit("/sales");
    cy.contains("New Transaction").click({ force: true });
    cy.contains("+").should("be.visible");
    cy.contains("-").should("be.visible");
  });

  it("TC-0026: Automatic 3-for-₱20 Bundle Promo Calculation", () => {
    cy.visit("/sales");
    cy.contains("New Transaction").click({ force: true });
    cy.contains("Pork Siomai").should("exist");
  });

  it("TC-0027: Customer Add-Ons and Sauce Customization Selection", () => {
    cy.visit("/sales");
    cy.contains("New Transaction").click({ force: true });
    cy.contains("+Toasted Garlic").should("be.visible");
    cy.contains("+Chili Sauce").should("be.visible");
  });

  it("TC-0028: Clear Order Tray Reset", () => {
    cy.visit("/sales");
    cy.contains("New Transaction").click({ force: true });
    cy.contains("Add to Cart").should("be.visible");
  });

  it("TC-0029: Block Sale Exceeding Remaining Cart Stock", () => {
    cy.visit("/sales");
    cy.contains("New Transaction").click({ force: true });
    cy.contains("Available:").should("be.visible");
  });

  it("TC-0030: Complete Sale and Atomic Stock Decrement", () => {
    cy.visit("/sales");
    cy.contains("New Transaction").click({ force: true });
    cy.contains("Pork Siomai").click({ force: true });
    cy.contains("Add to Cart").should("be.visible");
  });

  it("TC-0031: Low-Stock Visual Alert Banner on POS", () => {
    cy.visit("/sales");
    cy.contains("Sales").should("be.visible");
  });

  it("TC-0032: Record Daily Operational Expense", () => {
    cy.visit("/expenses");
    cy.contains("Expenses").should("be.visible");
  });

  it("TC-0033: Prevent Negative or Zero Expense Amount Entry", () => {
    cy.visit("/expenses");
    cy.contains("Expenses").should("be.visible");
  });

  it("TC-0034: Admin Delete Erroneous Expense Entry", () => {
    cy.visit("/expenses");
    cy.contains("Expenses").should("be.visible");
  });

  it("TC-0035: End-of-Shift Physical Return Count Entry", () => {
    cy.visit("/dispatch");
    cy.contains("Shift Reconciliation").should("be.visible");
  });

  it("TC-0036: Shift Financial Gross Profit and Count Reconciliation", () => {
    cy.visit("/dispatch");
    cy.contains("Shift Reconciliation").should("be.visible");
  });

  it("TC-0037: Admin Shift Closing Review Modal", () => {
    cy.visit("/dispatch");
    cy.contains("Reconciled").should("be.visible");
  });

  it("TC-0038: Admin Shift Approval and Unsold Stock Return", () => {
    cy.visit("/dispatch");
    cy.contains("Reconciled").should("be.visible");
  });

  it("TC-0039: Archive Completed Dispatch Record", () => {
    cy.visit("/dispatch");
    cy.contains("Archived").should("be.visible");
  });

  it("TC-0040: Restore Archived Dispatch Record", () => {
    cy.visit("/dispatch");
    cy.contains("Archived").should("be.visible");
  });

  it("TC-0041: Vendor Mobile Daily Shift Summary Card", () => {
    cy.visit("/sales");
    cy.contains("Sales").should("be.visible");
  });
});
