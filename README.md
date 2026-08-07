# Ember Menu Studio

Ember Menu Studio is a polished, Supabase-powered menu management platform for restaurants that want a modern digital menu experience without building a custom site from scratch.

## Overview / Vision

This project solves a practical problem for hospitality businesses: they need a fast, elegant way to publish menus online, update them from a dashboard, share them with customers through QR codes, and understand how often the menu is viewed. The product is aimed at restaurant owners, managers, and hospitality teams who want a professional presentation without complex engineering work.

The current implementation is a full-stack Next.js application with a premium marketing front end, an authenticated dashboard, and a public menu reader. It is designed to feel more like a product experience than a basic CRUD app.

## Key Features

- Restaurant dashboard for creating and editing menus, categories, and items
- Public menu pages rendered from Supabase-backed data with multiple visual templates
- Template switching and theme customization, including color presets and custom text colors
- Image upload support for menu item photos and logos through Supabase Storage
- QR code generation for table-side or storefront sharing
- View tracking via a dedicated route handler that records daily menu impressions
- Google and Apple OAuth sign-in through Supabase Auth
- Responsive UI with rich motion, animated landing sections, and reduced-motion support
- PDF export support for menu content through React PDF and jsPDF integrations

## Architecture Diagram

```text
User / Customer
   │
   ▼
Next.js App Router
   ├── Landing page / auth screens / dashboard UI
   ├── Public menu reader: /menu/[slug]
   └── Route handlers: /auth/callback, /api/track-view/[menuId]
           │
           ├── Supabase Auth
           ├── Supabase Database (menus, categories, menu_items, menu_views, profiles)
           └── Supabase Storage (images, logos)
```

## System Design and Architectural Decisions

### Architectural pattern

This project follows a pragmatic full-stack Next.js application architecture rather than a separate backend-service pattern. The app is organized around:

- Route-based pages in the App Router under the app/ directory
- Client-side interactive UI for dashboard workflows
- Lightweight server route handlers for OAuth callback and view tracking
- Supabase as the backend-as-a-service layer for authentication, persistence, and object storage

### Data flow

1. A user opens the landing page or login screen.
2. Authentication is handled through Supabase Auth, with OAuth callbacks processed by the route at app/auth/callback/route.ts.
3. Once authenticated, the dashboard loads menu data from Supabase tables such as menus, categories, and menu_items.
4. Menu edits are written back to Supabase directly from client-side components.
5. Public menu pages read the same underlying records and render them with the selected template and styling.
6. Every public menu visit can trigger the tracking endpoint, which increments or creates a daily record in the menu_views table.

### State management strategy

The project does not use a dedicated global state library such as Redux or Zustand. Instead, it relies on React local component state and hooks, with Supabase as the primary source of truth. This keeps the application simple and aligned with its current scope.

## Tech Stack

### Frontend

- Next.js 16
- React 19
- TypeScript
- Tailwind CSS
- Framer Motion for animated transitions and page reveal effects
- DnD Kit for drag-and-drop menu organization
- React PDF and jsPDF for menu export capabilities
- QRCode.js for QR code generation
- Lucide React for icons
- Three.js and React Three Fiber for the more experimental visual layer on the landing experience

### Backend / Platform

- Next.js route handlers for server-side behavior
- Supabase JavaScript client and Supabase SSR helpers
- Supabase Auth for login and OAuth flows
- Supabase Storage for uploaded images and logos
- Supabase Postgres database for relational menu data

### Database

The application targets a Supabase Postgres database with a schema centered on:

- profiles
- menus
- categories
- menu_items
- menu_views

The code references these tables directly, so this is the expected data model for the current implementation.

### DevOps / Deployment

- No Docker configuration is present in the repository
- No CI/CD workflow files were detected in the current tree
- The project is expected to deploy well on Vercel, which is the most natural hosting target for a Next.js application

## Project Structure

```text
menu-saas/
├── app/
│   ├── api/
│   │   └── track-view/[menuId]/route.ts      # Tracks daily menu view counts
│   ├── auth/
│   │   └── callback/route.ts                 # Handles OAuth callback exchange
│   ├── components/                           # Shared page-level UI components
│   ├── dashboard/
│   │   ├── analytics/                        # Analytics placeholder and reporting surface
│   │   ├── components/                       # Dashboard-specific UI helpers
│   │   │   ├── ImageUpload.tsx               # Uploads and stores item images
│   │   │   └── MenuPDF.tsx                  # PDF export support for menus
│   │   ├── qr-code/                          # QR generation experience
│   │   ├── settings/                         # Restaurant settings and logo upload
│   │   │   └── logo-upload.tsx              # Logo upload component
│   │   ├── templates/                        # Template selection experience
│   │   └── page.tsx                          # Main dashboard editor
│   ├── login/                                # Sign-in experience
│   ├── menu/
│   │   └── [slug]/
│   │       ├── page.tsx                      # Public menu page entry point
│   │       ├── QRButton.tsx                  # Share/QR helper for public menus
│   │       ├── TemplateSwitcher.tsx          # Switches active menu template
│   │       ├── TrackView.tsx                 # Client-side view tracking trigger
│   │       ├── components/
│   │       │   ├── ColorCustomizer.tsx       # Theme color customization UI
│   │       │   ├── Icon.tsx                  # Shared icon component
│   │       │   ├── ItemBadges.tsx            # Dietary and status badges
│   │       │   ├── Ornaments.tsx             # Decorative menu ornaments
│   │       │   └── Reveal.tsx                # Reveal animation wrapper
│   │       ├── constants/
│   │       │   └── templates.ts              # Template metadata and color config
│   │       └── templates/
│   │           ├── GenericTemplate.tsx       # Fallback template
│   │           ├── HarvestStoneTemplate.tsx  # Harvest / stone visual style
│   │           ├── index.ts                  # Template export barrel
│   │           ├── MahoganyTemplate.tsx      # Mahogany visual style
│   │           ├── ModernBistroTemplate.tsx  # Modern bistro visual style
│   │           ├── NoirAtelierTemplate.tsx   # Dark editorial style
│   │           ├── OrnateRoyalTemplate.tsx   # Ornate decorative style
│   │           ├── OsteriaRossoTemplate.tsx  # Warm Italian-inspired style
│   │           └── RoyalGoldTemplate.tsx     # Royal gold visual style
│   ├── signup/                               # Sign-up experience
│   ├── globals.css                           # Global styling and theme primitives
│   ├── layout.tsx                            # Root layout and app shell
│   └── page.tsx                              # Marketing landing page
├── components/
│   └── ui/                                   # Reusable UI building blocks
├── lib/
│   ├── supabase.ts                           # Shared Supabase client setup
│   └── utils.ts                              # Shared helper utilities
├── public/
│   ├── hero/                                 # Hero assets
│   ├── templates/                            # Static template media
│   └── welcomePage/                          # Landing-page assets
├── package.json                              # Scripts and package dependencies
├── tsconfig.json                             # TypeScript configuration
└── next.config.ts                            # Next.js configuration
```

## UI / UX Design Philosophy

The interface is deliberately premium and editorial rather than utilitarian. The styling leans toward a warm, dark, hospitality-inspired palette with ember-toned accents, layered surfaces, and subtle motion. This creates a stronger brand feel for restaurant operators and makes the public menu experience feel more like a curated product than a generic web page.

### User journey

1. A restaurant owner lands on the marketing experience and signs up or logs in.
2. They enter the dashboard, where they can manage the menu structure, upload images, change template style, and publish settings.
3. They can share a public menu URL or generate a QR code for customers to scan.
4. Customers visit the public menu page, browse categories and items, and see the menu styled with the selected template.

### UX patterns in use

- Strong visual hierarchy with dedicated sections and clear calls to action
- Motion-based reveal transitions and animated landing-page elements
- Reduced-motion support for accessibility
- Responsive layout for both desktop and mobile visitors
- Drag-and-drop ordering for categories and items in the dashboard

## Getting Started

### 1. Clone the repository

```bash
git clone <repository-url>
cd menu-saas
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a .env.local file in the project root. The app currently expects the following values:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

If you are using Supabase Auth with OAuth, configure the redirect URL in your Supabase project settings:

- http://localhost:3000/auth/callback
- https://your-production-domain/auth/callback

### 4. Run the development server

```bash
npm run dev
```

Then open http://localhost:3000 in your browser.

### 5. Database / storage setup

The repository does not contain SQL migration files. In the current implementation, the application expects a Supabase project with the following tables available:

- profiles
- menus
- categories
- menu_items
- menu_views

You can create these tables directly in your Supabase project dashboard or via SQL scripts that match the fields referenced throughout the app.

## Available Scripts

```bash
npm run dev      # Start the Next.js development server
npm run build    # Create a production build
npm run start    # Run the production build locally
npm run lint     # Run ESLint checks
```

## Testing

No dedicated unit or end-to-end test framework is currently configured in this repository. The visible quality gate in the project is ESLint, which can be run with:

```bash
npm run lint
```

If you plan to expand the product, a future test stack could include Vitest or Jest for component and utility tests, and Playwright for end-to-end flows.

## API Documentation / Main Routes

This project does not expose a separate REST backend service. Instead, it uses Next.js route handlers and Supabase directly from the frontend.

### Main application routes

- GET / - landing and marketing experience
- GET /login - sign-in page
- GET /signup - registration flow
- GET /dashboard - main menu editor and dashboard shell
- GET /dashboard/settings - restaurant and visibility settings
- GET /dashboard/templates - template selection experience
- GET /dashboard/qr-code - QR code generation screen
- GET /dashboard/analytics - analytics placeholder surface
- GET /menu/[slug] - public menu page for a specific restaurant menu

### Route handlers

- GET /auth/callback - exchanges the Supabase OAuth code for a session and redirects to the dashboard
- POST /api/track-view/[menuId] - creates or updates a daily view count for a menu

## Environment Variables

| Variable | Required | Description |
| --- | --- | --- |
| NEXT_PUBLIC_SUPABASE_URL | Yes | The public Supabase project URL used by the client and route handlers |
| NEXT_PUBLIC_SUPABASE_ANON_KEY | Yes | The anonymous public key used for browser-based Supabase access |

## Notes for Contributors

- The product is currently centered on a single-tenant menu-management experience rather than a multi-tenant admin system.
- The UI is highly visual and component-driven, so styling changes should be made carefully and consistently with the existing design tokens.
- The codebase is still evolving, and the architecture is intentionally lightweight rather than over-engineered.

## License

This project is intended for commercial or internal use depending on your deployment and licensing requirements. The repository does not currently include a dedicated license file.
