# Changelog

All notable changes to EasyQR Accounts will be documented in this file.

## [1.0.0] - 2024-12-09

### Added
- **User Authentication System**
  - User registration with email, password, full name, and phone number
  - Secure login with session-based authentication
  - Logout functionality
  - Password hashing with scrypt and timing-safe comparison

- **QR Code Management**
  - Create QR codes with customizable titles
  - Support for URL and plain text content types
  - Three size options: Small (128px), Medium (256px), Large (512px)
  - Custom foreground and background color selection
  - Live preview during QR code creation
  - Download QR codes as PNG images
  - View QR code details in modal
  - Delete QR codes with confirmation dialog

- **Dashboard**
  - Grid display of all user's QR codes
  - Empty state for new users
  - QR code cards showing preview, title, type, and creation date
  - Active status badges

- **User Interface**
  - Responsive two-column auth page with marketing panel
  - Clean, modern design with consistent spacing
  - Loading states and skeleton placeholders
  - Toast notifications for user feedback
  - Form validation with helpful error messages

### Technical Details
- Frontend: React, TypeScript, Vite, TanStack Query, Tailwind CSS, shadcn/ui
- Backend: Express.js, Passport.js, PostgreSQL, Drizzle ORM
- QR Generation: Client-side using qrcode library
- Session storage: PostgreSQL with connect-pg-simple

### Fixed
- **Registration Form Issue** - Resolved critical bug where form validation was rejecting valid user input. The issue was caused by the FormControl component (using Radix Slot) not properly connecting to Input elements when wrapped in a div for icon positioning. Fixed by:
  - Restructuring form fields so FormControl directly wraps Input components
  - Moving icon elements outside FormControl with pointer-events-none
  - Adding key props to forms for clean state when switching between login/register modes
  - Adding autocomplete attributes for better browser compatibility

### Security
- Password requirements: minimum 8 characters
- HTTP-only session cookies
- CSRF protection via session-based auth
- Input validation on both client and server
- User-specific resource authorization checks

### Limits
- Maximum 100 QR codes per user
- Content limited to 500 characters
- URL validation for URL-type QR codes
