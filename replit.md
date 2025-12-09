# EasyQR Accounts

**Version 1.0.0** - Released December 9, 2024

## Overview

EasyQR Accounts is a multi-user QR code generator application that allows users to register, sign in, and manage their personal collection of QR codes. Users can create QR codes with customizable titles, content (URLs or plain text), sizes, and colors. The application provides a live preview during QR code creation and allows users to download their codes as images.

See [CHANGELOG.md](CHANGELOG.md) for version history and development notes.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript using Vite as the build tool
- **Routing**: Wouter for client-side routing with protected route wrappers
- **State Management**: TanStack React Query for server state and data fetching
- **UI Components**: shadcn/ui component library built on Radix UI primitives
- **Styling**: Tailwind CSS with custom design tokens defined in CSS variables
- **Forms**: React Hook Form with Zod schema validation via @hookform/resolvers

### Backend Architecture
- **Runtime**: Node.js with Express.js
- **Language**: TypeScript compiled with tsx for development, esbuild for production
- **API Design**: RESTful endpoints under `/api/*` prefix
- **Authentication**: Passport.js with local strategy using session-based auth
- **Password Security**: scrypt hashing with random salt generation

### Data Storage
- **Database**: PostgreSQL accessed via Drizzle ORM
- **Session Store**: connect-pg-simple for persistent session storage in PostgreSQL
- **Schema Location**: Shared schema defined in `shared/schema.ts` using Drizzle's pgTable definitions
- **Migrations**: Drizzle Kit for schema migrations stored in `/migrations`

### Authentication Flow
- Session-based authentication with HTTP-only cookies
- Password hashing using Node.js crypto scrypt with timing-safe comparison
- Protected routes redirect unauthenticated users to `/auth`
- User session persists for 7 days

### Key Design Decisions
- **Monorepo Structure**: Client code in `/client`, server in `/server`, shared types in `/shared`
- **Path Aliases**: `@/` maps to client source, `@shared/` maps to shared directory
- **Type Safety**: Zod schemas generated from Drizzle schema using drizzle-zod for end-to-end validation
- **QR Code Generation**: Client-side QR code rendering using the qrcode library
- **Resource Limits**: Users limited to 100 QR codes, content limited to 500 characters

## External Dependencies

### Database
- **PostgreSQL**: Primary database requiring `DATABASE_URL` environment variable
- **Drizzle ORM**: Database queries and schema management

### Session Management
- **express-session**: Session middleware
- **connect-pg-simple**: PostgreSQL session store
- Requires `SESSION_SECRET` environment variable

### Third-Party Libraries
- **qrcode**: QR code image generation on the client
- **date-fns**: Date formatting utilities
- **lucide-react**: Icon library

### Build & Development
- **Vite**: Frontend development server and bundler with React plugin
- **esbuild**: Production server bundling
- **Replit plugins**: Development banner and cartographer for Replit environment

## Development Guidelines

### FormControl Usage (Important)

When using shadcn/ui forms with React Hook Form, **FormControl must be the immediate parent of Input components**. Placing wrapper divs between them breaks the Radix Slot mechanism and causes form values to not register properly.

**The Problem:**
```tsx
// BAD - wrapper div breaks form registration
<FormItem>
  <FormLabel>Email</FormLabel>
  <FormControl>
    <div className="relative">           {/* This breaks it! */}
      <Mail className="absolute..." />
      <Input {...field} />
    </div>
  </FormControl>
</FormItem>
```

**The Solution:**
```tsx
// GOOD - FormControl directly wraps Input, icon is external
<FormItem>
  <FormLabel>Email</FormLabel>
  <div className="relative">
    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
    <FormControl>
      <Input className="pl-9" {...field} />
    </FormControl>
  </div>
</FormItem>
```

**Key points:**
- FormControl uses Radix Slot which merges props with its immediate child
- Wrapper divs intercept this merge and break React Hook Form's field registration
- Move decorative elements (icons) outside FormControl with `pointer-events-none`
- Add `key` prop to forms when switching between modes (e.g., login/register) to reset state cleanly

**Debugging tip:** If form submissions send empty values, check that FormControl directly wraps Input with no intermediate elements.

See `client/src/pages/auth-page.tsx` for the correct implementation pattern.