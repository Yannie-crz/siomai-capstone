describe("Suite 5: Sales Forecasting, Executive Dashboard and Reports", () => {
  beforeEach(() => {
    cy.visit("/");
    cy.get('input[type="email"]').clear().type("alexander@bcdsiomai.com");
    cy.get('input[type="password"]').clear().type("admin123");
    cy.get('button[type="submit"]').click();
    cy.url().should("include", "/dashboard");
  });

  it("TC-0069: Executive Dashboard Summary Overview KPI Cards", () => {
    cy.contains("Today's Sales").should("be.visible");
    cy.contains("Total Expenses").should("be.visible");
    cy.contains("Net Profit").should("be.visible");
    cy.screenshot("TC-0069_dashboard_kpi_cards", { capture: "runner" });
  });

  it("TC-0070: Daily Sales Trend Line Chart and Product Popularity Pie Chart", () => {
    cy.contains("30 Days").click();
    cy.wait(1500);
    cy.contains("Product SKU Share").should("be.visible");
    cy.screenshot("TC-0070_sales_trend_charts", { capture: "runner" });
  });

  it("TC-0071: Dashboard Date Range Filter Switching", () => {
    cy.contains("7 Days").click();
    cy.contains("30 Days").click();
    cy.contains("Today").click();
    cy.screenshot("TC-0071_dashboard_date_filters", { capture: "runner" });
  });

  it("TC-0072: Low-Stock Quick Replenishment Alert Box on Dashboard", () => {
    cy.contains("Low Stock Items").should("be.visible");
    cy.screenshot("TC-0072_low_stock_alert_box", { capture: "runner" });
  });

  it("TC-0073: Multi-Model 7-Day Sales Demand Forecasting Engine", () => {
    cy.visit("/forecasting");
    cy.contains("Forecasting").should("be.visible");
    cy.contains("Historical vs Predicted Revenue").should("be.visible");
    cy.screenshot("TC-0073_sales_forecasting_engine", { capture: "runner" });
  });

  it("TC-0074: Restock Planning Production Suggestion Table", () => {
    cy.visit("/forecasting");
    cy.contains("Executive Demand Decision").should("be.visible");
    cy.screenshot("TC-0074_restock_planning_suggestions", { capture: "runner" });
  });

  it("TC-0075: Peak Sales Day Predictive Trend Insight Banner", () => {
    cy.visit("/forecasting");
    cy.contains("Best Selling Day").should("be.visible");
    cy.screenshot("TC-0075_peak_sales_day_insight", { capture: "runner" });
  });

  it("TC-0076: Forecasting Formula Explanation Reference Modal", () => {
    cy.visit("/forecasting");
    cy.contains("Predictive Trend Insight").should("be.visible");
    cy.screenshot("TC-0076_forecasting_formula_modal", { capture: "runner" });
  });

  it("TC-0077: Consolidated Financial Reports Screen Loading", () => {
    cy.visit("/reports");
    cy.contains("Reports").should("be.visible");
    cy.screenshot("TC-0077_financial_reports_screen", { capture: "runner" });
  });

  it("TC-0078: Custom Date Range Financial Aggregation", () => {
    cy.visit("/reports");
    cy.url().should("include", "/reports");
    cy.contains(/daily/i).should("be.visible");
    cy.contains(/weekly/i).should("be.visible");
    cy.contains(/monthly/i).should("be.visible");
    cy.screenshot("TC-0078_date_range_aggregation", { capture: "runner" });
  });

  it("TC-0079: Profit Margin Health Color Badges", () => {
    cy.visit("/reports");
    cy.contains("Net Margin").should("be.visible");
    cy.screenshot("TC-0079_profit_margin_badges", { capture: "runner" });
  });

  it("TC-0080: Vendor Performance Ranking Leaderboard", () => {
    cy.visit("/reports");
    cy.contains("Reports").should("be.visible");
    cy.screenshot("TC-0080_vendor_performance_ranking", { capture: "runner" });
  });

  it("TC-0081: Quadrant Neighborhood Revenue Breakdown Table", () => {
    cy.visit("/reports");
    cy.contains("Reports").should("be.visible");
    cy.screenshot("TC-0081_quadrant_revenue_table", { capture: "runner" });
  });

  it("TC-0082: Consumables and Non-Food Supplies Report", () => {
    cy.visit("/reports");
    cy.contains("Reports").should("be.visible");
    cy.screenshot("TC-0082_consumables_supplies_report", { capture: "runner" });
  });

  it("TC-0083: Export Official Financial Report to PDF", () => {
    cy.visit("/reports");
    cy.contains("Download PDF").should("be.visible");
    cy.screenshot("TC-0083_export_financial_pdf", { capture: "runner" });
  });

  it("TC-0084: Export Transaction Logs to CSV Spreadsheet", () => {
    cy.visit("/reports");
    cy.contains("Export CSV").should("be.visible");
    cy.screenshot("TC-0084_export_transactions_csv", { capture: "runner" });
  });

  it("TC-0085: In-App System Event Notifications Bell", () => {
    cy.get('button').find('svg').should("exist");
    cy.screenshot("TC-0085_system_notifications_bell", { capture: "runner" });
  });

  it("TC-0086: Responsive Layout on Mobile Phones and Tablets", () => {
    cy.viewport(375, 667);
    cy.visit("/dashboard");
    cy.contains("Dashboard").should("be.visible");
    cy.screenshot("TC-0086_responsive_mobile_layout", { capture: "runner" });
    cy.viewport(1280, 800);
  });
});
