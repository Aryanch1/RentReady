# RentReady — Design

Daily app 40, built 2026-12-23. Apartment tour red flag checker: rent, fees, deposit, lease, commute and observed issues/positives in; true monthly cost, move in cost, 0 to 100 tour score, red flags by severity, landlord questions, checklists and a plain words coach out. Disclaimer on every results surface: general guidance only, not legal advice, verify the lease locally.

## Distinct identity

Blueprint floorplan. Deep blueprint navy `#12355B` on paper `#F4F7FB`, one disciplined coral accent `#FF5A3C` used like a red flag stamp, Archivo ExtraBold display type, squarer stamped corners (cards 18, buttons 14, chips 10), floorplan grid hero with room blocks, door swings and red flag pins, rotated score stamp, cost cells for true monthly, move in and flag count. Navigation: blueprint left rail at 840px and up, flat labeled bottom bar below that. Refresh motif: a key turning in its lock. No photo hero, no dial.

Distinct from WarmCheck (app 39: Fraunces serif, warm amber hearth arch on cream, flat dock at every width, flame refresh) in palette, display font, hero treatment, navigation chrome, corner language and refresh motif. Home screen structure is a floorplan plus cost stamp over a price and observation form, not a hearth over a heater form.

## Tokens

- Palette: blueprint navy `#12355B`, deep navy `#0B2440`, paper `#F4F7FB`, coral `#FF5A3C`, coral deep `#C93A20`, ice `#7FB2E0`, amber for caution, green for strong, red for walk away. One accent, used with discipline.
- Type: Archivo 800 for display, titles and big numbers; Archivo 700 for buttons and band pills; system sans for body. Label style is letterspaced uppercase, like drawing annotations.
- Spacing: 8 point grid. Radii: card 18, sheet 22, input 12, button 14, chip 10, badge 8.
- Surfaces: two layer frosted glass cards (outer background and shadow, inner overflow hidden clip around the blur, so Android never paints a hard plate), paper sheets over a blueprint under-sheet offset like a drawing stack.
- Motion: Reanimated springs everywhere. Buttons compress to 0.95 with overshoot settle and a light haptic, chips pop when selected (coral fill for red flags, navy for positives), cards rise with a stagger, the score stamp breathes with a slow scale, the key refresh rotates and charges.

## Full flow inventory

- Welcome gate (signed out, non guest): Continue with Google, Create account (display name, email, password, confirm with match check), Log in, Forgot password reset email, Continue without an account. Guest mode is per visit only and never persisted. Signed in users stay signed in across opens; auth readiness waits for `authStateReady()` before routing.
- Tour (home): demo tour banner with clear/load, floorplan hero with score stamp and cost cells, verdict, effective monthly, whole lease and income share, save tour, price steppers (rent, fees, utilities, parking, deposit, application fee, lease months, commute, optional income), 18 red flag chips, 12 positive chips, why this score factor list, disclaimer. Two pane at 840px and up: hero left, inputs right.
- Flags and questions: score and band, cost summary, questions asked progress, red flags sorted by severity with severity pill, points and explanation, landlord questions as a tick off checklist, before signing, second visit and move in day checklists, coach and back actions, disclaimer.
- Coach: kind chips (plain words verdict, message to landlord, negotiation script), optional note, bouncing dots loading, LIVE or DEMO badge, tips, ask a renting question with its own answer card, disclaimer.
- History: saved tours with score, true monthly, move in, flag count, band pill, Use and Delete; past checks with date and time, tap to reuse with visible loaded note on the Tour screen; clear history.
- Settings and profile: signed in profile with picture change (client side resized, stored as data on the user document), display name edit, email, sign in method, password reset email for password accounts, sign out; guest or signed out account card routing to Welcome; tours and history summary, fresh tour, clear history, help and about with version read from app config.
- Help: score method, bands, true cost, fees, deposit, scam signals, photos, disclaimer.
- Empty states: no saved tours, no history, no red flags, each with a next step. Loading: bouncing dots, never a frozen button. Errors: welcome and settings show plain error text in place.

## Transition plan

- Welcome to Tour: fade stack transition after sign in or guest continue; the floorplan hero rises first, inputs second, factor card third.
- Tour to Flags: primary button records history, then replaces to Flags; score and band carry over so the stamp becomes the flags header number.
- Flags to Coach: replace; coach header restates place and score.
- History Use: loads the tour, replaces to Tour, and shows a loaded note above the floorplan so the change is visible where the user lands.
- Tab and rail changes: replace navigation with haptic selection; active item is coral on the rail, navy pill on the bottom bar.
- Refresh: header key button on web, pull to refresh on native; the key rotates and scales while refreshing, content settles with the card rise.
- Chip selection: spring pop, coral fill for a red flag, navy fill for a positive; score stamp and cost cells update in place immediately.

## Responsive

Breakpoints from `useResponsive`: compact under 600 (single column, bottom bar), medium 600 to 840 (wider cap, larger display type), wide 840 to 1280 (left rail, two pane tour), desktop 1280 and up (left rail, centered shell, max width 1120). Designed for 360, 390, 430, 600, 840, 1024 and 1440 CSS px widths: no horizontal scrolling, tap targets at least 44px, steppers wrap, chips wrap, cost cells share the row.

## Accounts and data

Standard system from day one: Email/Password and Google providers, email link sign in off, per user data under `users/{uid}` with owner-only Firestore rules, no plaintext passwords anywhere, profile picture as resized data on the user document. Tour selections never persist across visits; saved tours, history and checklist state persist on device and sync for signed in users. Firebase config placeholders (`TODO-RENTREADY`) stay until the publish step creates the project; until then full local and guest mode, stated plainly in Settings and Welcome.

## Backend

December 23 is an odd day, so the backend is Java: Spring Boot service in `backend/` mirroring the scoring engine, `GET /api/health`, `POST /api/coach`, Gemini `gemini-3.5-flash-lite` server side via `GEMINI_API_KEY`, labelled demo fallback. The web build calls the same-origin Vercel serverless endpoint `api/coach.js` so the key stays server side there too. Native builds can point `EXPO_PUBLIC_API_URL` at the Java service.

**Design file:** https://www.figma.com/design/Nk3yc1VJTLMQYkhRkogsws
