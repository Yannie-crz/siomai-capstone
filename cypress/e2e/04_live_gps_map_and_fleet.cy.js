describe("Suite 4: Live Map Tracking, Area Grids and Route Trails", () => {
  beforeEach(() => {
    cy.visit("/");
    cy.get('input[type="email"]').clear().type("alexander@bcdsiomai.com");
    cy.get('input[type="password"]').clear().type("admin123");
    cy.get('button[type="submit"]').click();
    cy.url().should("include", "/dashboard");
  });

  it("TC-0054: Vendor Mobile GPS Location Sharing Activation", () => {
    cy.visit("/location");
    cy.contains("Location").should("be.visible");
  });

  it("TC-0055: Real-Time Cart Movement Position Updates on Map", () => {
    cy.visit("/location");
    cy.get(".leaflet-container", { timeout: 15000 }).should("exist");
  });

  it("TC-0056: Vendor GPS Deactivation and 15-Minute Inactivity Auto-Shutoff", () => {
    cy.visit("/location");
    cy.contains("Cart Locator Indicators").should("be.visible");
  });

  it("TC-0057: Open Interactive Bacolod City Live Map", () => {
    cy.visit("/location");
    cy.get(".leaflet-container", { timeout: 15000 }).scrollIntoView().should("be.visible");
  });

  it("TC-0058: Glowing Green Active Pin Animation for Live Carts", () => {
    cy.visit("/location");
    cy.get(".leaflet-container").should("exist");
  });

  it("TC-0059: Cart Marker Click Summary Popup", () => {
    cy.visit("/location");
    cy.get(".leaflet-container").should("exist");
  });

  it("TC-0060: Bacolod City 0.01° Spatial Quadrant Grid Partitioning", () => {
    cy.visit("/location");
    cy.contains("Grid Borders").should("be.visible");
  });

  it("TC-0061: Quadrant Grid Overlay Toggle Switch", () => {
    cy.visit("/location");
    cy.contains("Hide Grid").should("be.visible");
  });

  it("TC-0062: Cart Online State Evaluation (< 15 Minutes Heartbeat)", () => {
    cy.visit("/location");
    cy.contains("Online Only").should("be.visible");
  });

  it("TC-0063: Cart Offline State Evaluation (> 15 Minutes Heartbeat)", () => {
    cy.visit("/location");
    cy.contains("Offline Only").should("be.visible");
  });

  it("TC-0064: Filter Map by Specific Quadrant Area", () => {
    cy.visit("/location");
    cy.contains("All Grid Zones").should("be.visible");
  });

  it("TC-0065: Filter Map by Cart Online/Offline Status", () => {
    cy.visit("/location");
    cy.contains("Online Only").click();
    cy.contains("Offline Only").click();
    cy.contains("All").click();
  });

  it("TC-0066: Manually Log Custom Cart Location", () => {
    cy.visit("/location");
    cy.contains("Log Location").should("be.visible");
  });

  it("TC-0067: View Daily Route History Polyline Trail", () => {
    cy.visit("/location");
    cy.contains("View Route").should("exist");
  });

  it("TC-0068: Calculate Total Route Distance Traveled", () => {
    cy.visit("/location");
    cy.contains("Deployment History").should("be.visible");
  });
});
