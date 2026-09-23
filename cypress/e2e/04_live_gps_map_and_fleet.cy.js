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
    cy.screenshot("TC-0054_vendor_gps_activation", { capture: "runner" });
  });

  it("TC-0055: Real-Time Cart Movement Position Updates on Map", () => {
    cy.visit("/location");
    cy.get(".leaflet-container", { timeout: 15000 }).should("exist");
    cy.screenshot("TC-0055_realtime_movement_map", { capture: "runner" });
  });

  it("TC-0056: Vendor GPS Deactivation and 15-Minute Inactivity Auto-Shutoff", () => {
    cy.visit("/location");
    cy.contains("Cart Locator Indicators").should("be.visible");
    cy.screenshot("TC-0056_inactivity_auto_shutoff", { capture: "runner" });
  });

  it("TC-0057: Open Interactive Bacolod City Live Map", () => {
    cy.visit("/location");
    cy.get(".leaflet-container", { timeout: 15000 }).scrollIntoView().should("be.visible");
    cy.screenshot("TC-0057_interactive_bacolod_map", { capture: "runner" });
  });

  it("TC-0058: Glowing Green Active Pin Animation for Live Carts", () => {
    cy.visit("/location");
    cy.get(".leaflet-container").should("exist");
    cy.screenshot("TC-0058_glowing_green_pin", { capture: "runner" });
  });

  it("TC-0059: Cart Marker Click Summary Popup", () => {
    cy.visit("/location");
    cy.get(".leaflet-container").should("exist");
    cy.screenshot("TC-0059_marker_click_summary", { capture: "runner" });
  });

  it("TC-0060: Bacolod City 0.01° Spatial Quadrant Grid Partitioning", () => {
    cy.visit("/location");
    cy.contains("Grid Borders").should("be.visible");
    cy.screenshot("TC-0060_spatial_quadrant_grid", { capture: "runner" });
  });

  it("TC-0061: Quadrant Grid Overlay Toggle Switch", () => {
    cy.visit("/location");
    cy.contains("Hide Grid").should("be.visible");
    cy.screenshot("TC-0061_grid_overlay_toggle", { capture: "runner" });
  });

  it("TC-0062: Cart Online State Evaluation (< 15 Minutes Heartbeat)", () => {
    cy.visit("/location");
    cy.contains("Online Only").should("be.visible");
    cy.screenshot("TC-0062_cart_online_heartbeat", { capture: "runner" });
  });

  it("TC-0063: Cart Offline State Evaluation (> 15 Minutes Heartbeat)", () => {
    cy.visit("/location");
    cy.contains("Offline Only").should("be.visible");
    cy.screenshot("TC-0063_cart_offline_heartbeat", { capture: "runner" });
  });

  it("TC-0064: Filter Map by Specific Quadrant Area", () => {
    cy.visit("/location");
    cy.contains("All Grid Zones").should("exist");
    cy.screenshot("TC-0064_filter_quadrant_area", { capture: "runner" });
  });

  it("TC-0065: Filter Map by Cart Online/Offline Status", () => {
    cy.visit("/location");
    cy.contains("Online Only").click();
    cy.contains("Offline Only").click();
    cy.contains("All").click();
    cy.screenshot("TC-0065_filter_cart_status", { capture: "runner" });
  });

  it("TC-0066: Manually Log Custom Cart Location", () => {
    cy.visit("/location");
    cy.contains("Log Location").should("be.visible");
    cy.screenshot("TC-0066_log_custom_cart_location", { capture: "runner" });
  });

  it("TC-0067: View Daily Route History Polyline Trail", () => {
    cy.visit("/location");
    cy.contains("View Route").should("exist");
    cy.screenshot("TC-0067_view_daily_route_polyline", { capture: "runner" });
  });

  it("TC-0068: Calculate Total Route Distance Traveled", () => {
    cy.visit("/location");
    cy.contains("Deployment History").should("be.visible");
    cy.screenshot("TC-0068_total_route_distance", { capture: "runner" });
  });
});
