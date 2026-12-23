# RentReady backend

Spring Boot (Java 17) service for RentReady: apartment tour scoring
plus a plain words renting coach.

Copyright (c) 2026 Aryanmouli Cherupalli. MIT License, see the repo
LICENSE file.

## Endpoints

- `GET /api/health` returns `{ "status": "ok", "app": "rentready", "coach": "live" | "demo" }`.
- `POST /api/coach` takes the tour as JSON (kind, placeName, rent,
  monthlyFees, utilities, parking, deposit, applicationFee,
  leaseMonths, commuteMinutes, monthlyIncome, issues, positives,
  note) and returns `{ message, tips, source, score, band,
  trueMonthly, moveInCost }`.

The scoring engine mirrors the on-device engine in `lib/rent.ts`:
tour score 0 to 100, true monthly cost, move in cost, red flags.
General guidance only, not legal advice.

## Coach: live vs demo

With `GEMINI_API_KEY` set in the environment, the coach calls Google
Gemini (`gemini-3.5-flash-lite`, base
`https://generativelanguage.googleapis.com/v1beta/openai/`) server
side only and answers with `source: "live"`. Without a key, or if
the call fails, it answers with the labelled demo coach
(`source: "demo"`). The key is never committed and never reaches the
app. On Vercel the web app uses the same-origin serverless endpoint
in `api/coach.js` instead; this Java service is the standalone
backend for native builds (point `EXPO_PUBLIC_API_URL` at it).

## Run

```bash
cd backend
./mvnw test          # compile and run the test suite
./mvnw spring-boot:run
# or: GEMINI_API_KEY=... ./mvnw spring-boot:run
```

The service listens on port 8080 (override with `PORT`).
