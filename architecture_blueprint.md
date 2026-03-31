# Modern Role-Based React Architecture Blueprint

This document outlines a scalable directory structure and architectural pattern for complex, role-driven web applications.

## 📁 Root Directory Reference

```text
├── 📁 public           # Static assets (favicons, manifests, etc.)
├── 📁 src              # Main application source
│   ├── 📁 assets       # Global static media (images, svgs, webp)
│   ├── 📁 components   # Shared, reusable UI components
│   │   ├── 📁 Layout   # High-level wrappers (Sidebar, Header)
│   │   └── 📁 UI       # Atomic components (Buttons, Modals, Inputs)
│   ├── 📁 config       # Centralized JSON/TS configurations (Routes, Nav)
│   ├── 📁 context      # Global state providers (Auth, Theme, Settings)
│   ├── 📁 hooks        # Custom global React hooks
│   ├── 📁 pages        # Role-based feature modules (The Core)
│   │   └── 📁 {Role}   # e.g., Admin, User, Manager
│   │       ├── 📁 {Page}
│   │       │   ├── 📄 index.tsx      # Module Entry Point
│   │       │   ├── 📄 {Page}.tsx     # Main Component
│   │       │   └── 📄 types.ts       # Module-specific interfaces
│   ├── 📁 services     # API client logic & data fetching abstraction
│   ├── 📁 styles       # Global CSS/SCSS and Theme variables
│   ├── 📁 types        # Global TypeScript definitions
│   └── 📁 utils        # Pure helper functions & formatters
├── 📄 .env             # Environment variables
├── 📄 tailwind.config  # CSS Utility configuration
└── 📄 vite.config      # Build tool configuration (Vite)
```

## 🏗️ Core Architectural Patterns

### 1. Persona-Based Page Grouping
Instead of a flat `pages/` directory, organize by **User Persona** (e.g., `src/pages/ProjectLeader`).
*   **Benefits**: Easier to manage permissions, reduces bundle size (via code splitting), and isolates complex business logic between roles.

### 2. The "Entry Point" Pattern (`index.tsx`)
Each significant component or feature gets its own folder containing an `index.tsx` file.
*   **Why**: Makes imports clean: `import { Dashboard } from '@/pages/User/Dashboard';` instead of deep file paths.

### 3. Service-Client Separation
All HTTP/API logic is abstracted into `src/services/`.
*   **Pattern**: Create multiple clients (e.g., `userClient.ts`, `taskClient.ts`) if working with multiple microservices. Use **axios interceptors** here for auth headers.

### 4. Config-Driven UI
Centralize all labels, navigation links, and route paths in `src/config/`.
*   **Benefit**: Update the app’s navigation or route structure in one file without searching through JSX.

### 5. Type-Safety Hierarchy
*   **Global Types**: Place in `src/types/` for entities used across the whole app.
*   **Local Types**: Keep module-specific types inside the feature folder (e.g., `pages/Admin/types.ts`).

## 🛠️ Implementation Checklist for New Projects

1.  **Initialize Configs**: Setup `tailwind.config.cjs` and global CSS variables in `styles/theme.css`.
2.  **Define Services**: Setup API clients in `services/` first to establish a data contract.
3.  **Setup Auth Context**: Implement a provider in `context/` to guard the `pages/` hierarchy.
4.  **Route Mapping**: Use a `routes.ts` config to feed into a `ProtectedRoute` component.
