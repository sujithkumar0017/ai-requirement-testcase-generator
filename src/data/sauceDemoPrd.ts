export const SAUCE_DEMO_PRD = `# Product Requirements Document: SauceDemo Swag Labs Storefront

## 1. Overview & Objectives
The SauceDemo application is an e-commerce storefront for purchasing Swag items. The objective is to provide a seamless catalog browsing, cart management, checkout verification, and order completion experience with resilient authentication safeguards.

## 2. Authentication & User Management
- **REQ-001 (Valid Authentication)**: System must authenticate valid users (e.g. \`standard_user\`, \`problem_user\`, \`performance_glitch_user\`) with configured password \`secret_sauce\` and redirect to the Products catalog (\`/inventory.html\`).
- **REQ-002 (Invalid Credentials)**: When an invalid username or password is submitted, display error: *"Epic sadface: Username and password do not match any user in this service"*.
- **REQ-003 (Empty Credentials Validation)**: When username or password fields are left blank, prevent form submission and show inline alert: *"Epic sadface: Username is required"* or *"Epic sadface: Password is required"*.
- **REQ-004 (Locked Out Account)**: When \`locked_out_user\` attempts authentication, return: *"Epic sadface: Sorry, this user has been locked out"*.
- **REQ-005 (Logout Mechanism)**: Users must be able to log out from any page via the slide-out hamburger navigation menu, returning to the login screen and invalidating session cookies.

## 3. Product Catalog & Inventory
- **REQ-006 (Display All Catalog Items)**: The inventory page must display all 6 standard inventory items with image, title, description, and price formatted in USD ($).
- **REQ-007 (Add to Cart Action)**: Clicking "Add to cart" on any product tile must increment the shopping cart badge count by 1 and toggle the button text to "Remove".
- **REQ-008 (Remove from Cart Action)**: Clicking "Remove" on an added item from the inventory page must decrement the shopping cart badge and toggle the button back to "Add to cart".
- **REQ-009 (Product Sorting Options)**: The sort dropdown must support 4 sorting criteria:
  1. Name (A to Z)
  2. Name (Z to A)
  3. Price (low to high)
  4. Price (high to low)

## 4. Shopping Cart Management
- **REQ-010 (Cart Navigation)**: Selecting the shopping cart icon must navigate to \`/cart.html\` displaying all selected items with title, price, and quantity.
- **REQ-011 (Cart Item Removal)**: Items can be removed directly on the cart page, dynamically updating the item list and header badge count.
- **REQ-012 (Continue Shopping)**: Clicking "Continue Shopping" must return the user to \`/inventory.html\` while preserving current cart selections.
- **REQ-013 (Proceed to Checkout)**: Clicking "Checkout" must redirect to \`/checkout-step-one.html\` if the cart contains at least one item.

## 5. Checkout Workflow & Validation
- **REQ-014 (Checkout Information Form)**: The information step requires 3 fields: First Name, Last Name, and Postal Code.
- **REQ-015 (Mandatory Field Validations)**:
  - Empty First Name returns *"Error: First Name is required"*
  - Empty Last Name returns *"Error: Last Name is required"*
  - Empty Postal Code returns *"Error: Postal Code is required"*
- **REQ-016 (Order Overview Calculation)**: \`/checkout-step-two.html\` must calculate Item Total, Tax (8%), and Total Amount accurately.
- **REQ-017 (Cancel Order Action)**: Clicking "Cancel" on either checkout step returns user to previous step without billing.
- **REQ-018 (Complete Order / Finish)**: Clicking "Finish" triggers order dispatch, navigating to \`/checkout-complete.html\` displaying *"Thank you for your order!"* and *"Your order has been dispatched"*.

## 6. End-to-End Workflow & Non-UI
- **REQ-019 (Full Purchase Cycle)**: Complete E2E flow from Login -> Product Selection -> Cart Review -> Checkout Info -> Overview -> Finish -> Logout.
- **REQ-020 (Backend Token Encryption)**: Session cookies and authentication tokens encrypted with AES-256 (Non-UI Backend Requirement).
`;

export const PRESET_PRD_OPTIONS = [
  {
    id: "saucedemo",
    name: "Product Requirements Document of SauceDemo",
    filename: "SauceDemo_PRD_v1.md",
    sizeStr: "0.57 KB",
    content: SAUCE_DEMO_PRD,
  },
  {
    id: "banking",
    name: "Online Banking Fund Transfer Specification",
    filename: "Banking_Portal_Spec_v2.md",
    sizeStr: "0.42 KB",
    content: `# Online Banking Portal Specification\n\n## 1. Account Summary\n- **REQ-101**: Display Checking and Savings balances.\n\n## 2. Transfers\n- **REQ-102**: Domestic fund transfers between accounts with limit validations ($0.01 - $10,000.00).\n- **REQ-103**: 2FA token authentication required before execution.`,
  },
  {
    id: "ecommerce-full",
    name: "Modern E-Commerce Storefront PRD",
    filename: "ECommerce_PRD_v3.md",
    sizeStr: "0.68 KB",
    content: `# Modern E-Commerce Storefront PRD\n\n## 1. Auth\n- **REQ-201**: User login with email/password.\n\n## 2. Catalog & Filters\n- **REQ-202**: Search by keyword and category filters.\n\n## 3. Cart & Payment\n- **REQ-203**: Cart badge increment and checkout wizard.`,
  },
];
