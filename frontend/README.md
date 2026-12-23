# KalaSangam — Frontend

AI-Driven Market Linkage and Smart Cataloging platform designed to help Indian artisans transform handmade products into professional digital businesses.

## Tech Stack

- **React 19** + **Vite** (with route-level `React.lazy` code splitting)
- **Tailwind CSS v4**
- **React Router v7**
- **Framer Motion** (accessible motion respecting `prefers-reduced-motion`)
- **Lucide React** icons

## Getting Started

```bash
cd frontend
npm install
npm run dev
```

Build for production:

```bash
npm run build
npm run preview
```

## Complete 9-Screen Architecture

1. [x] Landing Page (`/`)
2. [x] Artisan Dashboard (`/dashboard`)
3. [x] Add Product (`/add-product`)
4. [x] AI Image Studio (`/ai-image-studio`)
5. [x] AI Auto-Cataloger (`/auto-cataloger`)
6. [x] AI Pricing Assistant (`/pricing-assistant`)
7. [x] Marketplace (`/marketplace`)
8. [x] Product Details (`/marketplace/product/:id`)
9. [x] Artisan Profile (`/artisan/:id`)
10. [x] 404 Not Found (`*`)

Legacy aliases (`/products/new`, `/studio`, `/cataloger`, `/pricing`, `/products/:id`) cleanly redirect to the canonical paths above.

## Hackathon Demo Flow

`Landing` → `Dashboard` → `Add Product` → `AI Image Studio` → `AI Auto-Cataloger` → `AI Pricing Assistant` → `Marketplace` → `Product Details` → `Artisan Profile`

## Shared Design System & Reusable Components

- **UI Primitives** (`src/components/ui/`): `Button` (`primary`, `secondary`, `outline`, `ghost`, `danger`, `loading`), `Badge`, `Card`, `Modal`, `Skeleton`, `TiltSurface`
- **Common Utilities** (`src/components/common/`): `AIProcessingState` (unified across all 3 AI tools), `Breadcrumb`, `EmptyState`, `PageSkeleton`, `PageTransition`, `AnimatedCounter`, `BrandLogo`, `SectionHeading`, `MotionPrimitives`
- **Centralized Data** (`src/data/dummyData.js`): Single source of truth for products, aliases, artisans, opportunities, pricing models, and multilingual catalog copy, structured cleanly for future API replacement.
