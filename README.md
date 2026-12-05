# Truth or Dare

HCDE 438 final project by Stella Huang and Jiayin Yu. React, Vite, React Router, regular CSS, and the existing shared Firebase project.

Stella's Game Setup, email/password Login, and game preferences are implemented on `setup`. Gameplay and Saved Questions remain Jiayin's responsibility. The visual reference for this phase was the supplied Figma screenshots; the Figma Make URL could not be opened.

## Run locally

Use Node.js 22.12+ (or 24 LTS) and npm.

```sh
npm install
```

Copy `.env.example` to `.env.local` and fill in the existing Firebase web app configuration. This local workspace already has it; each fresh clone needs its own copy.

```sh
npm run dev
npm run build
npm run lint
npm run preview
```

Open the URL Vite prints. If Vite reports another dev process, use the existing server or stop it in its terminal with Ctrl+C before restarting. A port other than 5173 is fine. Restart Vite after changing environment variables.

## Files and collaboration

```text
src/
  components/
    Header.jsx / Header.css          Shared navigation (unchanged in this phase)
  pages/
    GameSetup.jsx / GameSetup.css    Stella: settings, players, validation, save/load
    Login.jsx / Login.css            Stella: registration, login, logout, status
    Gameplay.jsx / Gameplay.css      Jiayin: gameplay (not modified)
    SavedQuestions.jsx / .css        Jiayin: saved questions (not modified)
  preferences.js                    Internal levels, validation, Firestore preferences
  firebase.js                       Existing shared auth and db exports (unchanged)
  App.jsx                           Shared game state and authentication listener
  App.css / index.css                Existing shared layout and palette (unchanged)
  main.jsx                          Existing React entry point (unchanged)
firestore.rules.proposed             Owner-only rule proposal; NOT deployed
```

Both teammates work with React, CSS, and data integration. Stella owns mode/player/level setup, authentication, and preferences. Jiayin owns turns/rounds, Truth or Dare API integration, skipping/saving questions, and Saved Questions.

Development is on `setup`, tracking `origin/setup`. Only the initial branch was pushed. Implementation changes remain uncommitted for review; nothing has been merged into `main`.

Shared changes approved by Stella: `App.jsx` for authentication props, and this README for documentation. Routes, the shared palette, and the game settings format are unchanged. Do not add global selectors to page CSS.

## Game settings and player management

`App.jsx` owns this state:

```js
{
  mode: 'party',
  stage: 'chill',
  players: []
}
```

| Mode label | Internal mode | Internal levels |
| --- | --- | --- |
| Friends | `party` | `chill`, `party`, `wild` |
| Couple | `date` | `new`, `steady`, `forever` |

These are provisional internal design values, not verified API parameters. Update `levelsByMode` in `preferences.js` when the team agrees on API mappings. This portion makes no question API requests.

GameSetup receives `gameSettings` and `setGameSettings`. It displays two empty inputs when no settings exist. Input edits and selections update shared state with new objects/arrays. Friends can add players and remove players after the first two. Couple shows exactly two editable inputs and no add/remove controls.

Switching modes keeps the first two names and resets the level to `chill` or `new`. Extra Friends names are discarded when switching to Couple; switching back retains those two names.

Start Game validates mode, level, player count, and every name. Blank or whitespace-only names are rejected, including an unused added input. Remove that input or enter a name. Valid names are trimmed, shared state is updated, and React Router navigates to `/game`.

Gameplay continues to receive `gameSettings` through its existing prop. State survives navigation between routes but resets on a full refresh. Saved preferences are loaded only when the user clicks Load Preferences.

## Shared authentication interface

`App.jsx` uses `useState`, `useEffect`, and one `onAuthStateChanged(auth, callback)` listener. The effect returns Firebase's unsubscribe function for cleanup.

These props are passed to GameSetup, Login, Gameplay, and SavedQuestions:

| Prop | Meaning |
| --- | --- |
| `user` | Firebase User when signed in; `null` when signed out |
| `authLoading` | `true` until Firebase reports its initial authentication state |

Jiayin can accept `function SavedQuestions({ user, authLoading })` and use `user.uid` for her Firestore path. Wait for `authLoading === false` before deciding whether someone is a guest. Her page files have not been edited to use the props.

Login supports account creation with `createUserWithEmailAndPassword`, login with `signInWithEmailAndPassword`, and logout with `signOut`. The App listener updates all pages after these actions. Registration signs the new user in. Login displays current status and understandable authentication errors.

The SDK's default browser persistence restores sign-in on the same origin after refresh when browser storage is available. This is Firebase's default behavior, not a separate app password store. See [Firebase authentication persistence](https://firebase.google.com/docs/auth/web/auth-state-persistence).

Guests can always configure and start a game; Start Game does not wait for authentication. Accounts are required only for personal persistence. A group uses one account on its shared device, rather than one per player.

## Firebase configuration

Use the existing project `truth-or-dare-1a864`. Do not create another project.

| Environment variable | Firebase web config field |
| --- | --- |
| `VITE_FIREBASE_API_KEY` | `apiKey` |
| `VITE_FIREBASE_AUTH_DOMAIN` | `authDomain` |
| `VITE_FIREBASE_PROJECT_ID` | `projectId` |
| `VITE_FIREBASE_STORAGE_BUCKET` | `storageBucket` |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | `messagingSenderId` |
| `VITE_FIREBASE_APP_ID` | `appId` |
| `VITE_FIREBASE_MEASUREMENT_ID` | `measurementId` (optional; Analytics is not initialized) |

Find these in Firebase Console > Project settings > General > Your apps > SDK setup and configuration.

`firebase.js` already initializes the modular SDK and exports `auth` and `db`:

```js
// From a page in src/pages:
import { auth, db } from '../firebase.js'
```

Local environment files, `node_modules`, and `dist` are ignored by Git. `.env.example` contains only blank fields. Vite includes `VITE_` values in browser code, so these variables must never hold private credentials, service account keys, passwords, or RapidAPI secrets.

### Console tasks to review and complete

1. In the existing project, open Authentication > Sign-in method and enable Email/Password if it is not already enabled. Its actual Console status has not been verified. See [Firebase email/password setup](https://firebase.google.com/docs/auth/web/password-auth).
2. Ensure the existing project's default Cloud Firestore database is available. Do not create a second Firebase project. Review the database configuration before creating anything that is missing.
3. Review `firestore.rules.proposed` against any existing rules. It is a local proposal only: no rules have been deployed, and no Firebase deployment configuration was added. Owner-only checks follow [Firebase rule conditions](https://firebase.google.com/docs/firestore/security/rules-conditions).
4. The proposal permits an authenticated owner to access `users/{uid}` and `users/{uid}/savedQuestions/{questionId}`. It denies other users and guests, and provides no access to other paths. Review existing broader rules because an existing permissive rule could also grant access.
5. Test the rule proposal in the Firebase rule simulator or emulator before any approved deployment. Real deployed permissions have not been tested.
6. If Firebase reports `auth/unauthorized-domain`, review Authentication > Settings > Authorized domains for the host you are using.

For future hosting, serve `index.html` for client routes such as `/game` and `/login`.

## Saving and loading preferences

`src/preferences.js` exports `validatePreferences(settings)`, `savePreferences(uid, settings)`, and `loadPreferences(uid)`. Validation returns an error message or an empty string for valid settings. Save/load return promises and throw on errors.

The document path is:

```text
users/{uid}
```

Its relevant field is:

```js
{
  preferences: {
    mode: 'party',
    stage: 'chill',
    players: ['Emma', 'Alex']
  }
}
```

Save validates and trims names, then uses `setDoc(doc(db, 'users', uid), { preferences }, { merge: true })`, preserving unrelated document fields. See [Firebase merge writes](https://firebase.google.com/docs/firestore/manage-data/add-data).

Load uses `getDoc`. A missing document or preferences field returns `null`; invalid saved settings throw an understandable error and leave the form unchanged. Only a successful, explicit Load action replaces current settings. Nothing automatically saves or loads.

The page displays feedback for success, missing preferences, guest access, invalid data, permission errors, and connection errors. Controls prevent duplicate save/load operations. No passwords or Firebase credentials are written to Firestore.

Jiayin's favorite-question documents will be separate at `users/{uid}/savedQuestions/{questionId}`; that feature is not implemented here.

## Validation performed on 2026-12-04

| Check | Result and limits |
| --- | --- |
| Production build | Passed; Vite still reports a large bundle warning |
| Lint | Passed |
| Chromium browser, real app and Firebase SDK, guest | Passed: two initial inputs, add/edit/remove players, minimum two players, names preserved, Couple controls, level reset, whitespace validation, trimmed names, Gameplay navigation, guest preference messages |
| Responsive layout | Passed at 1440px desktop and 375px mobile; Setup becomes one column; Setup/Login have no horizontal overflow; screenshots inspected |
| Keyboard | Passed Tab/Enter mode selection and visible input focus |
| Preferences validator | Passed invalid mode/level/count/type/blank-name cases and all six valid internal levels |
| Authentication browser flow | Passed with real Firebase Auth SDK and intercepted, simulated backend responses: create, login, invalid credentials, duplicate account, disabled provider, logout, refresh persistence |
| Preference browser flow | Passed with a simulated Firestore module: missing data, save/update/load, correct UID path, merge option, unrelated data retained, malformed saved data rejected, denied/offline errors |
| Real Firebase backend and deployed rules | Not tested; no real test accounts/documents created and no rules deployed |

Browser tests used an existing local Playwright installation. No test dependency was added to this project. The one-off test runner, results, and screenshots are in ignored `node_modules/.cache/setup-review*`; they are local review artifacts, not part of the pushed branch.

Mocked responses check application behavior; they do not verify Firebase Console configuration, real database merge behavior, or security rule enforcement.

### Manual review checklist

1. Run `npm run dev`. Leave player names empty and press Start Game: a clear error should appear. Add a player, leave it blank, and repeat. Remove the unused extra input and enter two names, including spaces around a name.
2. Select Wild, add a third named player, and switch to Couple. Confirm exactly two names remain, New is selected, and add/remove controls disappear. Select Forever, return to Friends, and confirm Chill is selected.
3. Press Start Game as a guest. Confirm `/game` shows the selected mode/level. Return to Setup and confirm names are trimmed and settings persist.
4. Visit Login. Create an account you control, try invalid login credentials, then log in successfully. Refresh and confirm status is restored. Log out and confirm guest play still works.
5. After Console setup and rule approval, log in and click Load Preferences before saving: expect the missing-data message. Fill in valid settings and Save. Inspect `users/YOUR_UID.preferences` in Console.
6. Change the form, Load, and confirm the saved values return. Save different values and confirm the same document updates. Confirm an unrelated existing field on that document remains unchanged.
7. In a rule simulator/emulator, test signed-out and different-UID get/create/update/delete attempts on both `users/UID` and `users/UID/savedQuestions/QUESTION_ID`: all must be denied. The matching UID should be allowed. Do not loosen rules to make the UI work.
8. Use a second account and verify it loads only its own preferences. In a development test document, try malformed preferences and confirm Load rejects them without replacing current settings.
9. Check both pages at desktop and phone sizes. Use Tab, Shift+Tab, Enter, and Space to operate forms and buttons. Confirm labels, focus, errors, and success messages are readable.

## AI-assisted development record

- 2026-12-04: Codex inspected the existing foundation and Git state, updated main, established the requested `setup` branch and upstream, and implemented Stella's setup/authentication/preferences work.
- Stella explicitly approved changes to the shared `App.jsx` and `README.md`. Jiayin's files, shared routing/data format, palette, and Firebase configuration were preserved.
- AI assistance covered JSX event handlers/state, page CSS based on supplied screenshots, Firebase integration, a local security-rule proposal, documentation, and build/lint/browser checks.
- Real backend/rule validation remains a manual task. Students should review and understand the code, record their own subsequent changes and tests, and adapt this record to the course submission requirements.
- No implementation commit, push, merge, production rule deployment, or new Firebase project was performed.
