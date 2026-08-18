export const DEMO_PRD = `# Product Requirements Document: Generic Auth Storefront

## 1. Authentication
- **REQ-001 (User Login)**: Registered users must be able to log in with a valid email address and password. Upon successful login, the user should be redirected to the secure area.
- **REQ-002 (Failed Login)**: Users entering an invalid password must remain on the login page and see a clear error flash message.
- **REQ-003 (Rate Limiting)**: The backend API must enforce a limit of 5 failed login attempts per minute per IP address.

## 2. Navigation
- **REQ-004 (Menu Links)**: Authenticated users should see "Dashboard", "Profile", and "Logout" links in the main navigation.
`;

export const PRESET_PRD_OPTIONS = [
  {
    id: "preset-1",
    name: "Sample Login PRD",
    content: DEMO_PRD,
  },
];
