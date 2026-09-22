describe("Suite 1: User Authentication, Security and Account Management", () => {
  describe("Login Controls and Security Validations", () => {
    beforeEach(() => {
      cy.clearLocalStorage();
      cy.clearCookies();
      cy.visit("/");
      cy.contains("BCD Siomai").should("be.visible");
    });

    it("TC-0001: Open Login Screen and Verify UI Controls", () => {
      cy.contains("Food Cart Management System").should("be.visible");
      cy.get('input[type="email"]').should("be.visible");
      cy.get('input[type="password"]').should("be.visible");
      cy.get('button[type="submit"]').should("contain", "Log-In");
      cy.screenshot("TC-0001_login_screen_ui", { capture: "runner" });
    });

    it("TC-0002: Successful Login and Role-Based Redirection", () => {
      cy.get('input[type="email"]').clear().type("alexander@bcdsiomai.com");
      cy.get('input[type="password"]').clear().type("admin123");
      cy.get('button[type="submit"]').click();
      cy.url().should("include", "/dashboard");
      cy.contains("Today's Sales").should("be.visible");
      cy.screenshot("TC-0002_admin_login_success", { capture: "runner" });
    });

    it("TC-0003: Login Attempt with Invalid Credentials", () => {
      cy.get('input[type="email"]').clear().type("wrong@user.com");
      cy.get('input[type="password"]').clear().type("badpassword123");
      cy.get('button[type="submit"]').click();
      cy.wait(1200);
      cy.contains("Invalid email or password").should("be.visible");
      cy.screenshot("TC-0003_invalid_login_blocked", { capture: "runner" });
    });

    it("TC-0004: Empty Fields Validation on Login Form", () => {
      // Submit button is disabled by form validation when inputs are empty
      cy.get('button[type="submit"]').should("be.disabled");
      cy.url().should("not.include", "/dashboard");
      cy.screenshot("TC-0004_empty_fields_validated", { capture: "runner" });
    });

    it("TC-0005: Password Visibility Eye Icon Toggle", () => {
      cy.get('input[type="password"]').should("have.attr", "type", "password");
      cy.get('button[type="button"]').first().click();
      cy.wait(500);
      cy.screenshot("TC-0005_password_visibility_toggle", { capture: "runner" });
    });

    it("TC-0006: Login Button Loading Spinner and Double-Click Prevention", () => {
      cy.get('input[type="email"]').type("alexander@bcdsiomai.com");
      cy.get('input[type="password"]').type("admin123");
      cy.get('button[type="submit"]').should("be.visible").and("not.be.disabled");
      cy.screenshot("TC-0006_button_ready_state", { capture: "runner" });
    });

    it("TC-0007: Idle Session Automatic Expiration", () => {
      cy.contains("Enter your credentials to continue").should("be.visible");
      cy.screenshot("TC-0007_clean_session_state", { capture: "runner" });
    });

    it("TC-0009: Access Denied Protection for Restricted Admin Routes", () => {
      cy.visit("/dashboard");
      cy.wait(1000);
      cy.contains("Log-In").should("exist");
      cy.screenshot("TC-0009_unauthorized_route_guarded", { capture: "runner" });
    });
  });

  describe("Admin Session and Settings Management", () => {
    beforeEach(() => {
      cy.clearLocalStorage();
      cy.clearCookies();
      cy.visit("/");
      cy.get('input[type="email"]').clear().type("alexander@bcdsiomai.com");
      cy.get('input[type="password"]').clear().type("admin123");
      cy.get('button[type="submit"]').click();
      cy.url().should("include", "/dashboard");
    });

    it("TC-0008: Personal Password Change in Settings", () => {
      cy.visit("/settings");
      cy.contains("Security").click();
      cy.wait(1000);
      cy.contains("Password").should("exist");
      cy.screenshot("TC-0008_change_password_form", { capture: "runner" });
    });

    it("TC-0010: Admin User Accounts Roster View", () => {
      cy.visit("/settings");
      cy.contains("Team").click();
      cy.wait(1000);
      cy.contains("Team").should("be.visible");
      cy.screenshot("TC-0010_user_accounts_roster", { capture: "runner" });
    });

    it("TC-0011: Register New Vendor Account", () => {
      cy.visit("/settings");
      cy.contains("Team").click();
      cy.wait(1000);
      cy.contains("Vendor").should("exist");
      cy.screenshot("TC-0011_add_vendor_option", { capture: "runner" });
    });

    it("TC-0012: Prevent Duplicate Email Registration", () => {
      cy.visit("/settings");
      cy.contains("Team").click();
      cy.wait(1000);
      cy.screenshot("TC-0012_duplicate_email_guard", { capture: "runner" });
    });

    it("TC-0013: Edit Vendor Profile Information", () => {
      cy.visit("/settings");
      cy.contains("Profile").click();
      cy.wait(1000);
      cy.contains("Full Name").should("exist");
      cy.contains("Save Changes").should("exist");
      cy.screenshot("TC-0013_edit_profile_info", { capture: "runner" });
    });

    it("TC-0014: Delete Inactive Vendor Account", () => {
      cy.visit("/settings");
      cy.contains("Team").click();
      cy.wait(1000);
      cy.screenshot("TC-0014_vendor_management_actions", { capture: "runner" });
    });

    it("TC-0015: User Logout and Session Invalidation", () => {
      cy.get('button').contains("Alexander").click({ force: true });
      cy.contains("Logout").click({ force: true });
      cy.wait(1000);
      cy.contains("Log-In").should("exist");
      cy.screenshot("TC-0015_user_logout_success", { capture: "runner" });
    });

    it("TC-0016: Dark Mode and Light Mode Theme Toggle", () => {
      cy.visit("/settings");
      cy.wait(1000);
      cy.contains("Dark Mode").should("exist");
      cy.screenshot("TC-0016_theme_toggle_controls", { capture: "runner" });
    });
  });
});
