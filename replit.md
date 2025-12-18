# Cave of Echoes

## Overview
Cave of Echoes is a story-driven 3D browser game built with React Three Fiber. Players explore a mysterious cave system with 20 progressively harder levels featuring underwater exploration, stealth, combat, puzzles, and boss battles. The game culminates in a special birthday message for Anya.

## Recent Changes
- **December 18, 2025**: Initial implementation complete
  - 20 levels with distinct environments (underwater, dark caves, boss arenas)
  - 6 enemy types with unique behaviors
  - Combat system with weapon progression
  - Shop/upgrade system with Cave Shards currency
  - Mobile-responsive UI with touch controls
  - Birthday ending sequence with Ukrainian message

## Project Architecture

### Tech Stack
- **Frontend**: React + TypeScript + Vite
- **3D Rendering**: React Three Fiber (@react-three/fiber)
- **UI Components**: Tailwind CSS + shadcn/ui
- **State Management**: Zustand
- **Server**: Express.js

### File Structure
```
client/
├── src/
│   ├── components/
│   │   ├── game/
│   │   │   ├── Player.tsx         # Player movement, controls, flashlight
│   │   │   ├── CaveEnvironment.tsx # Cave walls, crystals, water, exit portal
│   │   │   ├── Enemies.tsx        # 6 enemy types with AI behaviors
│   │   │   ├── NPCs.tsx           # Lost Diver, Cave Spirit, Whisperer, Echo Child
│   │   │   ├── Puzzles.tsx        # Symbol, light beam, pressure plate puzzles
│   │   │   ├── GameUI.tsx         # Health, oxygen, stamina bars, inventory
│   │   │   ├── Menu.tsx           # Main menu, game over screen
│   │   │   ├── Shop.tsx           # Upgrade/consumable shop
│   │   │   ├── VictoryScreen.tsx  # Birthday message with particle effects
│   │   │   ├── GameAudio.tsx      # Sound management
│   │   │   └── GameScene.tsx      # Main game canvas
│   │   └── ui/                    # shadcn/ui components
│   ├── lib/
│   │   └── stores/
│   │       ├── useCaveGame.tsx    # Main game state (levels, combat, resources)
│   │       ├── usePlayerPosition.tsx # Global player position tracking
│   │       ├── useAudio.tsx       # Audio state management
│   │       └── useGame.tsx        # Basic game phase management
│   └── App.tsx                    # Root component
├── public/
│   └── sounds/                    # Audio files (background.mp3, hit.mp3, success.mp3)
server/
├── index.ts                       # Express server setup
└── routes.ts                      # API routes
```

### Game Systems

#### Movement Modes
- **Walking**: Normal speed, head bob effect
- **Running**: Fast speed (Shift key), consumes stamina
- **Swimming**: Underwater physics, consumes oxygen
- **Stealth**: Slow movement (Ctrl key), reduced noise

#### Combat
- Light Attack (J key): Fast, low damage
- Heavy Attack (K key): Slow, high damage
- Dodge (Space): Quick evasion
- Weapon progression: Stick → Knife → Spear → Stun Device

#### Resources
- **Health**: 100 max, reduced by enemy attacks
- **Oxygen**: Only depletes underwater, refilled at air pockets
- **Stamina**: Used for running and dodging, regenerates
- **Flashlight Battery**: Drains in dark areas

#### Enemy Types
1. **Shadow Eels**: Underwater, fast darting attacks
2. **Cave Crawlers**: Chase player when alerted
3. **Stone Golems**: Heavy, slow, awakened by proximity
4. **Blind Hunters**: Sound-reactive stealth enemies
5. **Water Wraiths**: Phase in/out underwater
6. **Ancient Guardian**: Boss with high HP and attack phases

### Controls
- **WASD/Arrow Keys**: Movement
- **Shift**: Sprint
- **Ctrl**: Stealth
- **J**: Light attack
- **K**: Heavy attack
- **Space**: Dodge/Jump
- **F**: Toggle flashlight
- **E**: Interact
- **Mouse**: Look around (pointer lock)

### Level Progression
Levels 1-5: Tutorial, basic mechanics
Levels 6-10: Advanced enemies, shop unlocked
Levels 11-15: Boss encounters, complex puzzles
Levels 16-20: Final challenges, Guardian battle, birthday ending

### Birthday Ending
After completing Level 20, displays:
- "З днем народження, Аня!" (Happy Birthday, Anya!)
- Soft particle effects
- Glowing text animation

## Development Notes
- Use `npm run dev` to start development server
- Server binds to port 5000
- Mobile controls auto-appear on touch devices
- Sound is muted by default (click speaker icon to unmute)
