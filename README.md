# 🏥 PharmaFinder Greece

![PharmaFinder Banner](public/og-image.jpg)

> **Find on-duty pharmacies near you, anytime, anywhere in Greece.**

PharmaFinder is a modern, high-performance web application designed to help users locate on-duty pharmacies (εφημερεύοντα φαρμακεία) across Greece. Built with the latest web technologies, it offers a seamless experience with an interactive map, real-time filtering, and a mobile-first design.

![License](https://img.shields.io/badge/license-Proprietary-red.svg)
![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue)
![Next.js](https://img.shields.io/badge/Next.js-16.1-black)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-4.0-38b2ac)
![Jest](https://img.shields.io/badge/Jest-30.2-C21325?logo=jest&logoColor=white)
[![React Doctor](https://img.shields.io/badge/React%20Doctor-90%25-brightgreen)](https://www.react.doctor/share?p=pharmafinder-greece&s=90&e=13&w=127&f=109)

## ✨ Key Features

- **🗺️ Interactive Map**: Powered by **MapLibre GL**, featuring high-performance clustering, custom markers, and smooth transitions.
- **📍 Geolocation**: Automatically detects user location on page load. Falls back to IP-based geolocation if browser permission is denied.
- **❤️ Favorites**: Save your preferred pharmacies to localStorage; favorites appear on the map with a red indicator and are always visible regardless of radius.
- **🌓 Dark/Light Mode**: Fully supported system-aware theme switching.
- **🔍 Smart Filtering**: Filter by city, time, and radius.
- **🔗 Deep Linking**: URL-based state management using **Nuqs**, allowing users to share exact search results and map views.
- **📱 Mobile First**: Responsive design optimized for all device sizes.
- **⚡ High Performance**: Utilizing **TanStack Query** for efficient data fetching and caching.

## 📸 Screenshots

### Desktop

![Desktop View](public/screenshots/desktop.png)

### Mobile

![Mobile View](public/screenshots/mobile.png)

## 🛠️ Tech Stack

This project is engineered with a focus on scalability, maintainability, and performance.

### Core

- **[Next.js 16](https://nextjs.org/)** - The React Framework for the Web (App Router).
- **[React 19](https://react.dev/)** - The library for web and native user interfaces.
- **[TypeScript](https://www.typescriptlang.org/)** - Strongly typed programming language.

### UI & Styling

- **[Tailwind CSS v4](https://tailwindcss.com/)** - Utility-first CSS framework.
- **[shadcn/ui](https://ui.shadcn.com/)** - Re-usable components built with Radix UI and Tailwind CSS.
- **[MapLibre GL](https://maplibre.org/)** - Open-source mapping library.
- **[Lucide React](https://lucide.dev/)** - Beautiful & consistent icons.

### State & Data

- **[Zustand](https://zustand-demo.pmnd.rs/)** - Small, fast and scalable bearbones state-management solution.
- **[TanStack Query](https://tanstack.com/query/latest)** - Powerful asynchronous state management.
- **[Nuqs](https://nuqs.47ng.com/)** - Type-safe search params state manager for Next.js.

## 🏗️ Architecture

The source is organized using **Feature-Sliced Design (FSD)** layers:

```
src/
├── app/          # App Router entry points (pages, layouts)
├── widgets/      # Compositional layers (complex UI blocks)
├── features/     # User scenarios (search, filter, locate)
├── entities/     # Business entities (pharmacy, city)
├── shared/       # Reusable infrastructure code (UI kit, api, libs)
└── ...
```

Within a slice, separate responsibilities using `api`, `model`, `lib`, and `ui`.
Higher layers compose lower layers; entity modules import their own files directly,
rather than importing their own public barrel.

The pharmacy list flow uses these boundaries:

| Responsibility | Location |
| --- | --- |
| HTTP, anonymous-session bootstrap, proxy response decryption | `shared/api/product-client.ts` |
| Typed domain request/response shapes | `entities/pharmacy/model/product-action-types.ts` |
| Pharmacy endpoint calls | `entities/pharmacy/api/product-actions.api.ts` |
| Cursor pagination and server cache | `entities/pharmacy/model/use-product-city.ts` |
| URL filters, location-dependent nearby query | `features/find-pharmacies/model/use-product-nearby.ts` |
| List interaction, pagination notifications, card reveal/map actions, drawer timers | `widgets/sidebar/model/` |
| Coverage-aware presentation messages | `widgets/sidebar/lib/pharmacy-list-presentation.ts` |
| List composition, cards, loading/error/empty presentation | `widgets/sidebar/ui/` |

Keep server data in TanStack Query. The city list uses `useInfiniteQuery`, so
loaded pages, refreshed cursors, and cancellations belong to the query cache.
The list and map markers share its flattened result. Do not copy query items or
cursors into component `useState`, or manually reset them in an effect when filters
change. The query key identifies the city/time context, and its abort signal is
forwarded to the endpoint call. Failed next-page requests retain the current list;
intentional cancellations do not trigger failure notifications.

Use purpose-specific hooks for stateful browser/UI behavior, pure functions for
presentation rules, and components for rendering. Endpoint functions already form
the service boundary; add another service layer only when it owns distinct logic.
Avoid component hooks that merely move an unrelated bundle of responsibilities
into another file. These conventions follow the official guidance for
[React custom hooks](https://react.dev/learn/reusing-logic-with-custom-hooks),
[TanStack infinite queries](https://tanstack.com/query/latest/docs/framework/react/guides/infinite-queries),
and [FSD slices and segments](https://feature-sliced.design/docs/reference/slices-segments).

## 🧪 Quality & Testing

The project implements **Test-Driven Development (TDD)** principles using a modern testing stack:

- **[Jest](https://jestjs.io/)**: Robust JavaScript testing framework.
- **[React Testing Library](https://testing-library.com/docs/react-testing-library/intro/)**: Standard for testing React components.
- **Automated Verification**:
  - **Unit Tests**: Coverage for complex business logic (e.g., pharmacy status calculations).
  - **Server Component Tests**: Integration tests for Next.js Server Components, verifying data fetching, metadata generation, and routing logic.
  - **Mocking Strategy**: Isolated testing of business logic from external APIs and Next.js internal modules.

## 🚀 Getting Started

### Prerequisites

- **Node.js** (v20+ recommended)
- **Bun** (preferred) or npm/yarn

### Installation

1.  Clone the repository:

    ```bash
    git clone https://github.com/eliac7/pharmafinder-greece.git
    cd pharmafinder-greece
    ```

2.  Install dependencies:

    ```bash
    bun install
    # or
    npm install
    ```

3.  Set up environment variables:
    Create a `.env.local` file in the root directory (use `.env.example` as a reference):

    ```env
    # App
    NEXT_PUBLIC_APP_URL=http://localhost:3000

    # Backend API
    API_BASE_URL=http://localhost:8000
    API_SECRET_KEY=your_api_secret_key

    # Security
    ENCRYPTION_SECRET=your_encryption_secret
    ENCRYPTION_SALT=your_encryption_salt

    # Services
    NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=your_key_here
    NEXT_PUBLIC_TURNSTILE_SITE_KEY=your_site_key
    NEXT_PUBLIC_GA_MEASUREMENT_ID=G-XXXXXXXXXX
    ```

4.  Run the development server:

    ```bash
    bun dev
    # or
    npm run dev
    ```

5.  Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## 📜 Scripts

- `bun dev`: Starts the development server.
- `bun build`: Builds the application for production.
- `bun test`: Runs the Jest test suite.
- `bun start`: Starts the production server.
- `bun lint`: Runs ESLint to check for code quality issues.

## 📄 License

**© 2026 Ilias Nikolaos Thalassochoritis. All Rights Reserved.**

This repository and its contents are proprietary. The source code is provided publicly **strictly for portfolio demonstration and educational viewing purposes only**.

You are **NOT** permitted to use, copy, modify, merge, publish, distribute, sublicense, or sell copies of this software, for commercial or non-commercial purposes, without explicit prior written consent from the author. See the [LICENSE](LICENSE) file for full details.

## 👨‍💻 Author

**Ilias Nikolaos Thalassochoritis**

- Website: [ilias.dev](https://ilias.dev)
- Email: iliascodes@gmail.com
- GitHub: [@eliac7](https://github.com/eliac7)
