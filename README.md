# Truth or Dare

HCDE 438 final project by Stella Huang and Jiayin Yu. This phase contains the shared React foundation: navigation, placeholder pages, shared game settings, basic responsive styling, and Firebase initialization. Game logic, API calls, sign-in, and database operations will be added later.

## Run locally

Use Node.js 22.12+ (or 24 LTS) and npm.

```sh
npm install
```

Copy `.env.example` to `.env.local`, then fill in the existing shared Firebase web app configuration as described below. The local workspace already has this configuration; a fresh clone needs its own copy.

```sh
npm run dev
```

Open the local URL printed by Vite. Other commands:

```sh
npm run build
npm run lint
npm run preview
```

## Shared files

```text
src/
  components/
    Header.jsx             App name and navigation links
    Header.css             Responsive header styles
  pages/
    GameSetup.jsx          Setup placeholder; receives settings and setter
    GameSetup.css          Stella's setup styles
    Gameplay.jsx           Gameplay placeholder; receives settings
    Gameplay.css           Jiayin's gameplay styles
    SavedQuestions.jsx     Saved questions placeholder
    SavedQuestions.css     Jiayin's saved questions styles
    Login.jsx              Login placeholder
    Login.css              Stella's login styles
  firebase.js              Shared Firebase auth and db exports
  App.jsx                  Routes and shared game state
  App.css                  Shared responsive page container
  index.css                Palette, typography, spacing, and button styles
  main.jsx                 React entry point, Firebase init, BrowserRouter
```

The CSS variables are `--alice-blue`, `--thistle`, `--pearl-aqua`, `--dusk-blue`, and `--deep-navy`. Keep page-specific styles in the corresponding page CSS file.

## Shared game settings

`App.jsx` owns this state with `useState`:

```js
{
  mode: 'party',
  stage: 'chill',
  players: []
}
```

`mode` is `'party'` for Friends or `'date'` for Couple. `stage` is the selected level, initially `'chill'`. `players` contains names as strings. These are internal values; confirm the API parameters during API integration.

`GameSetup` receives `gameSettings` and `setGameSettings`; `Gameplay` receives `gameSettings`. Future setup controls can call the setter with a new settings object. Because the state lives above the routes, navigating between pages preserves it. Refreshing resets it; Firebase persistence is future work. The setter is intentionally unused in the placeholder.

## Firebase setup

Use the existing Firebase project `truth-or-dare-1a864`. Each teammate should copy `.env.example` to `.env.local` and get the web app configuration from Firebase Console > Project settings > General > Your apps > SDK setup and configuration.

| Environment variable | Firebase config field |
| --- | --- |
| `VITE_FIREBASE_API_KEY` | `apiKey` |
| `VITE_FIREBASE_AUTH_DOMAIN` | `authDomain` |
| `VITE_FIREBASE_PROJECT_ID` | `projectId` |
| `VITE_FIREBASE_STORAGE_BUCKET` | `storageBucket` |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | `messagingSenderId` |
| `VITE_FIREBASE_APP_ID` | `appId` |
| `VITE_FIREBASE_MEASUREMENT_ID` | `measurementId` (optional) |

Restart Vite after changing environment variables. `firebase.js` initializes the modular SDK and exports:

```js
import { auth, db } from './firebase.js'
// From a page inside src/pages, use '../firebase.js'.
```

Analytics is not initialized. Authentication providers and Firestore access rules must be configured when those features are developed. This foundation performs no sign-in or database reads/writes and does not change database rules. Do not enable publicly writable rules.

`.env.local`, other local environment files, `node_modules`, and `dist` are ignored by Git; `.env.example` contains only blank fields. Vite embeds `VITE_` variables in browser code, so use them only for Firebase web app configuration, never private credentials, service account keys, or RapidAPI secrets.

## Division of work

| Teammate | Responsibilities |
| --- | --- |
| Stella | Game Setup, Friends/Couple selection, players, levels, Login, Firebase Authentication, saving/loading preferences, and responsive styling for her pages |
| Jiayin | Gameplay, turns/rounds, Truth or Dare API, skipping/saving questions, Saved Questions, Firestore question storage, and responsive styling for her pages |

Both teammates will work with React, CSS, and data integration. Coordinate changes to shared files such as `App.jsx`, `Header`, `firebase.js`, and `index.css`. After the foundation is reviewed and pushed to main, use the planned `setup` and `gameplay` branches. No branches are created in this phase.

## Check navigation

1. Run `npm run dev` and open the printed URL.
2. Click Game Setup (`/`), Gameplay (`/game`), Saved Questions (`/saved`), and Login (`/login`). Each should show its own heading and active navigation link.
3. Use browser Back and Forward, then refresh each route to check direct access locally.
4. Resize to a narrow phone width (for example, 375px). The navigation should wrap and content should fit.

Setup and Gameplay should both show Friends / chill initially. All pages are placeholders; no game, login, or saving controls are implemented yet. For future deployment, configure the host to serve `index.html` for client routes such as `/game`.
