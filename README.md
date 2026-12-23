# RentReady

An apartment tour red flag checker for renters. Enter the rent, monthly fees, utilities, parking, deposit, application fee, lease length and commute, then tap the issues and positives you actually observed on the tour: water stains, weak locks, pest signs, loud street, poor light, in unit laundry, secure entry and more. RentReady returns the true monthly cost, the effective monthly cost with deposit and fees spread over the lease, the move in cost, a 0 to 100 tour score with a band, a red flag list with severity, the exact questions to ask the landlord, before signing, second visit and move in day checklists, and a plain words coach that can draft a landlord message or a negotiation script.

RentReady gives general guidance only. It is not legal advice, not a lease review, and not an inspection. Verify the lease, deposit rules, fees and your rights locally before you sign or pay anything.

## Who it helps

Anyone touring rentals who wants the real price, not the listing price, and a clear list of what to settle before signing: first time renters, people relocating for work, students, and anyone comparing several tours side by side.

## Features

- True cost engine: true monthly, effective monthly, move in cost and whole lease cost, with affordability share when income is entered
- Tour score 0 to 100 with Strong, Promising, Caution and Walk away bands, and every scoring factor shown
- 18 observed red flags and 12 positives as one tap chips, each flag with severity, a plain explanation and a landlord question
- Cost flags derived from the numbers: hidden costs share, heavy deposit, high application fee, long commute, income strain
- Landlord questions checklist you tick off as you ask, plus before signing, second visit and move in day checklists
- Plain words coach: verdict, landlord message and negotiation script, plus ask a renting question
- Saved tours and history for comparing places, fresh selections every visit, clear history in Settings
- Accounts: welcome gate with Continue with Google, Create account, Log in with forgot password, and Continue without an account; guest mode lasts one visit; profile picture, display name, sign in method and sign out in Settings
- Blueprint floorplan design: room blocks, red flag pins, rotated score stamp, left rail on wide screens, flat labeled bottom bar on phones, key turning refresh animation
- Responsive from small phones to desktop, with a two pane layout on tablets, foldables and desktop

## Tech stack

- React Native and Expo (SDK 58) with TypeScript, one codebase for Android, iOS and web
- Archivo display type, Reanimated spring motion, expo-blur frosted glass, expo-haptics press feedback
- AI coach: Google Gemini (`gemini-3.5-flash-lite`) called server side only. On Vercel, `api/coach.js` is a Node serverless function reading `GEMINI_API_KEY` from the environment. The standalone Java backend in `backend/` (Spring Boot) serves the same `/api/coach` contract. Without a key, a clearly labelled on-device DEMO coach answers instead. The key never ships in app code.
- Firebase Authentication (Email/Password and Google) and Firestore with owner-only rules in `firestore.rules`, wired through a platform split module (`lib/firebase.ts` for web, `lib/firebase.native.ts` for native). Until a Firebase project is configured, the app runs in full local and guest mode.

## Run it

```bash
npm install
npm run web        # web in the browser
npm run android    # Android via Expo
npm run ios        # iOS via Expo Go
npm test           # tour engine and coach endpoint tests
npm run typecheck
npm run lint
npx expo export --platform web   # production web build into dist/
```

Java backend:

```bash
cd backend
./mvnw test
./mvnw spring-boot:run   # http://localhost:8080, GET /api/health, POST /api/coach
```

Set `GEMINI_API_KEY` in the server environment (Vercel project settings or the Java service environment) for live coach answers. Never put the key in app code or the repo.

## License

MIT License. Copyright (c) 2026 Aryanmouli Cherupalli. See the LICENSE file.

**Design file:** https://www.figma.com/design/Nk3yc1VJTLMQYkhRkogsws
