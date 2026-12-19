# Front Desk

Fictional Northfield Lane Insurance quote intake, F3–F6 only. Use sample data everywhere. No emails, calls or texts are sent.

## Run locally

Use Node 24 and npm. Run `npm ci` then `npm run dev`. Open http://localhost:3000/quote. No keys or environment file are needed. For a production build use `npm run build` then `npm start`.

* Try `/quote?type=builders-risk` with ZIP 43035, Alex Romero and (614) 555-0177.
* Try `/quote?type=business-owners` or `?type=bop` with ZIP 46204 and taylor@thirdshift.example. Compare with Ohio ZIP 43035 and six employees. Try 90210 for an unlicensed state.
* Demo contacts must use a .example domain, example.com/org/net or a fictional US 555-0100 through 555-0199 number. Do not enter real names, addresses or sensitive information in free text. Free text cannot be verified as fictional.
* The workflow lives in React Context. Refreshing a form or receipt returns to selection. In-memory quote and consent data disappear on server restart. Mock reference numbers and duplicate protection are scoped to one process.

## Storage

For an isolated Supabase demo, run supabase/migrations/001_intake.sql followed by supabase/seed.sql once in the SQL editor of an empty project. Copy .env.example to .env.local, select supabase and set the project URL and server-only service role key. Restart Next. Never expose this key through NEXT_PUBLIC variables. No public table policies are needed. Only the server can call save_quote, which commits the quote and consent together.

The API contract is in [API.md](API.md). The website uses route handlers and shares field definitions and Zod validation with the server. The Supabase adapter checks the stored question set against the deployed version. Regenerate the seed for a new database with `npx tsx supabase/seed.ts > supabase/seed.sql`. For existing databases add a versioned migration before changing the deployed version. Keep historical wording and question sets intact.

## Verify

Run `npm run lint`, `npm run typecheck`, `npm test` and `npm run build`. Install Chromium with `npx playwright install chromium` and run `npm run e2e` after the build. Set CHROMIUM to an existing executable path to use system Chromium. The browser tests use port 3000. Use mock mode only. Database tests run the migration and seed in embedded PostgreSQL with simulated Supabase roles.

## Demo boundaries

* The local zipcodes dataset maps ZIP to state. Only OH and IN are eligible. No lookup request is saved. The free-text street address is not geocoded. Confirm ZIP data currency and address matching before live use.
* The contractor set is named in A3 but its eight questions are absent. Contractor switches to an unavailable state with a call option. Both uses the owner questions. The scheduler has no supplied provider or URL. Its dialog shows office hours only.
* A3 makes lender optional. Referral is optional free text. The BOP ownership labels follow F5's hint. Other visible BOP fields are treated as required for this demo. No BOP follow-up list was supplied. F6 marks this gap.
* Consent follows the contact entered, using versions 3.1 and 3.2 from A4. Switching channels requires fresh consent. The server records acceptance at submission. Referrer is limited to the referring hostname. The reply estimate uses the same Eastern time on the next weekday, without holidays or office-hour adjustment.
* Before live use, obtain agency and legal review of communications, consent, coverage language, retention and privacy controls. Add abuse protection and production monitoring. This demo has no real scheduling or notification integrations.
