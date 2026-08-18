export const TOOLSHOP_PRD = `# Product Requirements Document: Toolshop (practicesoftwaretesting.com)

## 1. Product Catalog
- **REQ-CAT-001 (Catalog Display)**: The homepage must display a grid of products with images, titles, and prices.
- **REQ-CAT-002 (Search)**: Users can search for products by name using the search bar. If no results match, a "No results found" message must be displayed.
- **REQ-CAT-003 (Sorting)**: Users can sort products by Name (A-Z, Z-A) and Price (High-Low, Low-High).
- **REQ-CAT-004 (Category Filter)**: Users can filter the catalog by selecting one or more categories (e.g., Hand Tools, Power Tools).
- **REQ-CAT-005 (Brand Filter)**: Users can filter the catalog by selecting one or more brands.

## 2. Product Details
- **REQ-PROD-001 (Details View)**: Clicking on a product must open its detail page, displaying the title, description, price, brand, and an "Add to cart" button.
- **REQ-PROD-002 (Quantity)**: The user can specify the quantity before adding to cart (minimum 1, maximum available stock).

## 3. Cart
- **REQ-CART-001 (Add to Cart)**: Adding a product must update the global cart item count in the header.
- **REQ-CART-002 (Cart View)**: The cart page must display all added items, quantities, individual prices, and the total price.
- **REQ-CART-003 (Remove Item)**: Users can remove items from the cart.
- **REQ-CART-004 (Quantity Update)**: Users can increase or decrease quantities in the cart (min 1).

## 4. Authentication
- **REQ-AUTH-001 (Login)**: Users can log in using a valid email and password.
- **REQ-AUTH-002 (Invalid Login)**: Invalid credentials must show an error message.
- **REQ-AUTH-003 (Password Masking)**: Passwords must be masked.

## 5. Checkout
- **REQ-CHK-001 (Checkout Access)**: Users must be logged in to proceed to checkout.
- **REQ-CHK-002 (Billing Details)**: Users must provide First Name, Last Name, Address, City, State, Country, and Postal Code.
- **REQ-CHK-003 (Validation)**: Mandatory billing fields must show validation errors if submitted empty.

## 6. Contact
- **REQ-CON-001 (Contact Form)**: Users can submit a message containing First Name, Last Name, Email, Subject, and Message.
- **REQ-CON-002 (Contact Validation)**: The Email field must require a valid email format. Empty mandatory fields must show validation errors.
`;
