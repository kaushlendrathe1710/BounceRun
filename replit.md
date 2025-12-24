# Sky Dash - Endless Runner Game

## Overview

Sky Dash is a 3D endless runner game built with React and Three.js. Players control a character running on a three-lane track, dodging obstacles by jumping over ground hazards or sliding under aerial ones, while collecting coins and power-ups. The game features progressive difficulty with increasing speed, a lives system, high score tracking, and audio feedback.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **React 18** with TypeScript as the UI framework
- **React Three Fiber** (@react-three/fiber) for declarative 3D rendering using Three.js
- **React Three Drei** (@react-three/drei) for pre-built 3D helpers like keyboard controls, textures, and GLTF loading
- **Zustand** for lightweight state management with the `subscribeWithSelector` middleware
- **Tailwind CSS** for styling UI overlays
- **Radix UI** components for accessible UI primitives (modals, buttons, etc.)
- **Vite** as the build tool with GLSL shader support

### Game Structure
- `client/src/game/` contains all game-specific components:
  - `GameScene.tsx` - Main 3D scene orchestrator with lighting, speed management, and distance tracking
  - `Player.tsx` - Player character with lane switching, jumping, and sliding mechanics
  - `Track.tsx` - Infinite scrolling track with lane markers
  - `Obstacles.tsx` - Ground and aerial obstacles with collision detection
  - `Collectibles.tsx` - Coins and hearts with pickup logic
  - `GameUI.tsx` - HTML overlay for menus, HUD, and game over screens

### State Management
- `useSkyDash.tsx` - Primary game state store handling:
  - Game phases (menu, playing, gameOver)
  - Player state (lane position, jumping, sliding)
  - Scoring (points, coins, lives, high score)
  - Entity management (obstacles, collectibles arrays)
  - Difficulty progression (speed increases over distance)
- `useAudio.tsx` - Audio state for background music and sound effects
- `useGame.tsx` - Secondary game state (appears to be a simpler alternative or legacy store)

### Backend Architecture
- **Express.js** server with TypeScript
- Serves the built frontend in production
- Uses **Vite middleware** for development hot module replacement
- RESTful API structure under `/api` prefix (routes defined in `server/routes.ts`)
- **In-memory storage** by default (`MemStorage` class) with interface ready for database integration

### Data Storage
- **Drizzle ORM** configured for PostgreSQL
- Schema defined in `shared/schema.ts` with a basic users table
- Storage interface (`IStorage`) allows swapping between in-memory and database implementations
- Client-side uses `localStorage` for persisting high scores and preferences

### Build System
- Custom build script (`script/build.ts`) using:
  - Vite for client-side bundling
  - esbuild for server-side bundling with dependency allowlisting for faster cold starts
- Output goes to `dist/` with static files in `dist/public/`

## External Dependencies

### 3D Graphics & Game Engine
- Three.js (via @react-three/fiber) - 3D rendering
- @react-three/drei - Helper components and controls
- @react-three/postprocessing - Visual effects
- vite-plugin-glsl - GLSL shader support

### UI Framework
- Radix UI - Full component suite (dialog, dropdown, tabs, etc.)
- shadcn/ui pattern - Pre-styled Tailwind components
- Lucide React - Icon library
- class-variance-authority - Component variant styling

### Database & Backend
- Drizzle ORM with PostgreSQL dialect
- connect-pg-simple - PostgreSQL session store
- express-session - Session management
- Zod - Schema validation (with drizzle-zod integration)

### Audio & Assets
- Audio files expected in `/public/sounds/` (background.mp3, hit.mp3, success.mp3)
- Texture files in `/public/textures/`
- Supports GLTF/GLB 3D models

### Data Fetching
- @tanstack/react-query - Server state management
- Native fetch with credentials for API calls