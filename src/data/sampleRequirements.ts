export const SAMPLE_REQUIREMENTS = [
  {
    id: "ecom-auth-checkout",
    name: "E-Commerce User Auth & Cart Checkout Spec (v1.2)",
    fileType: "md" as const,
    content: `# E-Commerce Storefront Requirements Specification

## 1. Authentication & Session Management
- **REQ-001 (User Login)**: Registered users must be able to log in with a valid email address and password. Upon successful login, the user should be redirected to the Products Catalog.
- **REQ-002 (Invalid Credentials)**: If invalid credentials are provided, the system must display an explicit error message: "Invalid username or password" and keep the user on the login page without clearing the username field.
- **REQ-003 (Empty Field Validation)**: The Login button must not submit if username or password is empty, displaying inline validation error: "Username is required".

## 2. Product Catalog & Search
- **REQ-004 (Product List View)**: The catalog must display all available products with thumbnail image, item title, item description, and price formatted in USD.
- **REQ-005 (Product Search & Filter)**: Users can filter items by price (low to high, high to low) and search by keyword in real time.

## 3. Shopping Cart & Checkout Flow
- **REQ-006 (Add to Cart)**: Clicking "Add to Cart" on any product must update the cart badge count in the top header and change button state to "Remove".
- **REQ-007 (Checkout Information Form)**: The checkout information step requires First Name, Last Name, and Postal Code. All three fields are mandatory.
- **REQ-008 (Payment Security)**: Payment details are encrypted using AES-256 (Non-UI Backend Requirement).
- **REQ-009 (Order Confirmation)**: Upon selecting "Finish" on the checkout overview, the user must see a confirmation screen with "Thank you for your order!".
`,
  },
  {
    id: "banking-portal",
    name: "Online Banking Fund Transfer Requirements",
    fileType: "txt" as const,
    content: `ONLINE BANKING PORTAL - SPECIFICATION

FR-101: Account Summary Dashboard
Users must see account balances for Checking and Savings accounts on the main dashboard.

FR-102: Domestic Fund Transfer
User can transfer funds between internal accounts or to external verified payees.
Precondition: User is authenticated with 2FA token.
Validation: Transfer amount must be greater than $0.00 and less than or equal to $10,000.00 daily limit.

FR-103: Transfer Receipt & Confirmation
System must show a confirmation modal with transfer details and an alphanumeric reference ID.
`,
  },
];
