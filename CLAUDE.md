# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Development Commands

### Local Development
```bash
npm run dev          # Start dev server on http://localhost:5174
npm run build        # Production build
npm run preview      # Preview production build
npm run lint         # Run ESLint
```

### Testing
```bash
npm run test              # Run tests in watch mode
npm run test:ui          # Open Vitest UI
npm run test:run         # Run tests once (CI mode)
npm run test:coverage    # Run tests with coverage report
```

### Docker Development
```bash
# Build image
docker build -t roadmap-fe:latest .

# Run container with hot reload
docker run -d \
  --name roadmap-fe \
  -p 5173:5173 \
  -v $(pwd):/app \
  -v roadmap-fe-node_modules:/app/node_modules \
  -e CHOKIDAR_USEPOLLING=true \
  -e WATCHPACK_POLLING=true \
  roadmap-fe:latest

# View logs
docker logs -f roadmap-fe

# Stop/start/remove
docker stop roadmap-fe
docker start roadmap-fe
docker rm roadmap-fe
```

## Architecture Overview

### Feature-Based Organization
The codebase uses a feature-based architecture where each feature is self-contained:

```
src/
├── features/              # Self-contained feature modules
│   ├── auth/             # Login, register, password management
│   ├── dashboard/        # Main dashboard with roadmaps
│   ├── profile/          # User profile and settings
│   ├── roadmap/          # Roadmap listing and management
│   ├── resources/        # Resources feature
│   └── support/          # Support feature
├── shared/               # Shared across all features
│   ├── components/       # ProtectedRoute, UserLayout
│   ├── constants/        # ROUTES, API_ENDPOINTS, STORAGE_KEYS
│   └── utils/           # Storage helpers, HTTP utilities
├── services/            # Base API layer (fetch wrapper)
└── app/                 # App.tsx with routing setup
```

Each feature follows this internal structure:
```
feature/
├── components/          # Feature-specific components
├── services/           # API calls for this feature
├── constants/          # Feature-specific constants
├── utils/             # Feature-specific utilities
├── types.ts           # TypeScript types
└── index.ts           # Public API (barrel export)
```

### State Management
- **No Redux/Zustand** - uses localStorage + React hooks
- **Authentication state**: Persisted in localStorage via `STORAGE_KEYS` constants
- **Component state**: Local useState hooks
- **Cross-component events**: Custom events via `window.dispatchEvent()` (e.g., logout event)

### API Communication Pattern

**Base Layer** (`src/services/api.ts`):
- Fetch API wrapper with `get<T>()`, `post<T>()`, `put<T>()`, `del<T>()`
- Auto-injects Authorization header from localStorage
- All responses wrapped in `ApiResponse<T>` type

**Feature Services Pattern**:
```typescript
// Example: authService.ts
const response = await post<ApiResponse<AuthResponse>>(API_ENDPOINTS.AUTH.LOGIN, credentials)
const data = unwrapApiResponse(response)  // Extract data or throw error
persistAuth(data)                         // Side effect: save to localStorage
return data
```

**Important**: Despite axios being in package.json, the codebase uses native Fetch API.

### Path Aliases
Configured in both `tsconfig.json` and `vite.config.ts`:
```typescript
@/*           → ./src/*
@/features/*  → ./src/features/*
@/shared/*    → ./src/shared/*
@/services/*  → ./src/services/*
@/app/*       → ./src/app/*
```

### Routing Structure
- **Public routes**: `/login`, `/register`, `/forgot-password`
- **Protected routes**: `/user/dashboard`, `/user/profile`, `/user/resources`, `/user/support`
- Protected by `ProtectedRoute` component that checks for access token in localStorage
- All protected routes wrapped in `UserLayout` with navigation

### Environment Variables
- **Development**: Uses `.env` file
- **Key variables**:
  - `VITE_API_URL` - Backend API URL (default: http://localhost:7000)
  - Access via `import.meta.env.VITE_API_URL`
- **Note**: API base URL in code currently defaults to http://localhost:8386 but .env shows port 7000

### Testing Setup
- **Framework**: Vitest with happy-dom environment
- **Testing Library**: @testing-library/react with jest-dom matchers
- **Setup file**: `src/tests/setup.ts` - auto cleanup after each test
- **Test locations**:
  - Unit tests: `src/tests/unit/`
  - E2E tests: `src/tests/e2e/`
- **Globals enabled**: No need to import `describe`, `it`, `expect`

### TypeScript Configuration
- **Strict mode enabled** with additional strictness:
  - `noUncheckedIndexedAccess: true` - array access returns `T | undefined`
  - `noUnusedLocals` and `noUnusedParameters` enforced
- **Target**: ES2020
- **JSX**: react-jsx (new JSX transform)

### UI Library
- **Ant Design 5.28+** for all UI components
- Layout components: `Layout`, `Header`, `Sider`, `Content`
- Form handling: Uses Ant Design `Form` component with built-in validation
- Icons: `@ant-design/icons` package

### Import Order Convention
```typescript
// 1. React
import { useState } from 'react'

// 2. Third-party libraries
import { Form, Button } from 'antd'

// 3. Internal imports (grouped by path alias)
import { LoginForm } from '@/features/auth'
import { ROUTES } from '@/shared/constants'

// 4. Types
import type { AuthResponse } from '@/features/auth'

// 5. Styles
import './styles.css'
```

## Key Patterns and Conventions

### Authentication Flow
1. User logs in → `authService.login()` → tokens stored in localStorage
2. Subsequent requests auto-inject `Authorization: Bearer ${token}` header
3. `ProtectedRoute` checks for token before rendering protected pages
4. Logout dispatches `window.dispatchEvent(new Event('logout'))` - components listen and clear state

### Adding New Features
1. Create feature directory under `src/features/`
2. Add components, services, types, and constants subdirectories
3. Export public API through `index.ts`
4. Import centralized constants from `@/shared/constants`
5. Use base API from `@/services/api` for HTTP calls
6. Add routes to `src/app/App.tsx`

### Working with API Endpoints
- All endpoints centralized in `src/shared/constants/index.ts`
- Base URL configured via `API_ENDPOINTS.BASE_URL`
- Use `unwrapApiResponse()` utility to extract data or handle errors

### Component Development
- Use Ant Design components for consistency
- Feature components go in `src/features/{feature}/components/`
- Shared/reusable components go in `src/shared/components/`
- Use TypeScript types from feature's `types.ts`

## Git Workflow
- **Main branch**: `main`
- **Current branch**: `dev`
- Recent work includes API profile integration and endpoint URL configuration
