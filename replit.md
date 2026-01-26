# Budget Tracker

## Overview

A stress-free personal budget tracking mobile application built with React Native and Expo. The app helps users manage their finances through a friendly, approachable interface featuring soft pastels, rounded corners, and supportive blob illustrations. Users can track transactions (income/expenses), set category budgets, and view monthly financial summaries.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework**: React Native with Expo SDK 54, using the new architecture and React Compiler experiment enabled.

**Navigation Structure**:
- Root Stack Navigator (native-stack) containing:
  - Main Tab Navigator (4 tabs: Overview, Transactions, Budgets, Profile)
  - Modal screens for AddTransaction and AddBudget
- Each tab has its own stack navigator for future screen expansion

**State Management**:
- TanStack React Query for server state and data fetching
- Local component state with React hooks
- AsyncStorage for local data persistence

**UI/UX Patterns**:
- Themed components (ThemedText, ThemedView) supporting light/dark modes
- Reanimated for smooth animations and micro-interactions
- Expo LinearGradient for decorative gradients
- BlurView for frosted glass effects on navigation bars
- Custom design system with soft pink/pastel color palette

**Key Client Dependencies**:
- react-native-reanimated for animations
- react-native-gesture-handler for touch interactions
- expo-haptics for tactile feedback
- Nunito font family via expo-google-fonts

### Backend Architecture

**Server**: Express 5 running on Node.js with TypeScript (tsx for development).

**API Design**: RESTful endpoints prefixed with `/api` (routes currently minimal).

**Data Layer**:
- Drizzle ORM with PostgreSQL dialect configured
- Schema defined in `shared/schema.ts` with Zod validation via drizzle-zod
- Currently uses in-memory storage (`MemStorage` class) as fallback
- Database URL expected via `DATABASE_URL` environment variable

**Current Schema**:
- `users` table with id, username, password fields

### Data Storage Solutions

**Client-Side**: AsyncStorage for persisting transactions and budgets locally. The app currently operates in a local-first mode with data stored on device.

**Server-Side**: PostgreSQL database (when provisioned) with Drizzle ORM. Migrations output to `./migrations` directory.

### Code Organization

```
client/          # React Native mobile app
  ├── components/   # Reusable UI components
  ├── screens/      # Screen components
  ├── navigation/   # Navigation structure
  ├── hooks/        # Custom React hooks
  ├── lib/          # Utilities (API client, storage)
  ├── types/        # TypeScript type definitions
  └── constants/    # Theme and design tokens

server/          # Express backend
  ├── index.ts      # Server entry point
  ├── routes.ts     # API route registration
  └── storage.ts    # Data storage interface

shared/          # Shared between client and server
  └── schema.ts     # Database schema and Zod types
```

### Path Aliases

- `@/` maps to `./client/`
- `@shared/` maps to `./shared/`

## External Dependencies

### Database
- **PostgreSQL**: Primary database (requires `DATABASE_URL` environment variable)
- **Drizzle ORM**: Database toolkit for type-safe queries

### Client Storage
- **AsyncStorage**: Local persistence for transactions and budgets

### Environment Variables
- `DATABASE_URL`: PostgreSQL connection string
- `EXPO_PUBLIC_DOMAIN`: API server domain for client requests
- `REPLIT_DEV_DOMAIN`: Development domain for Expo/CORS
- `REPLIT_DOMAINS`: Production domains for CORS

### Development Tools
- Expo CLI for mobile development
- Drizzle Kit for database migrations (`npm run db:push`)
- esbuild for server production builds