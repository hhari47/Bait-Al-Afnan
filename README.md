# Bait Al Afnan Technical Services

Mobile-first Next.js foundation for the approved English and Arabic website. Open `/en` or `/ar`. The root redirects to English. Both languages share the same visual components, with separate direction and content.

## Phase 2 preview

Open `/en/services` or `/ar/services` and try “leaking tap” or “تسريب”. The search accepts both languages and opens the selected task in the current site language. Start a request from the task page to carry that selection into the form. On the review screen, edit one section and save or cancel without re-entering the other details.

## Phase 3 database

Run `npm run db:check` to create a temporary PostgreSQL database, load the sample catalogue and try the three enquiry types. The checks include English and Arabic details, invalid selections, duplicate submissions and access restrictions. The sample database disappears when the command finishes. The website still runs in preview mode.

See [how a request is saved](docs/foundation.md#phase-3-request-storage) for the two tables and the next connection step.

## Phase 4 request API

The three enquiry forms send a JSON message to `POST /api/requests`. The server checks the form type, contact details, emirate and task, then calls the database function `submit_service_request`. A verified reference number means the database saved the request. A visit still needs separate confirmation.

To test the complete flow without cloud access, use Node 24 and run the following from the repository root.

```sh
npm ci
npm run build
npm run start:local
```

Open [the services list](http://127.0.0.1:3000/en/services) and use sample details. This mode starts a temporary PostgreSQL database on this computer. Closing the server clears all sample requests. Automated browser tests also use this isolated database.

For a hosted development project, apply the migrations and load the sample catalogue once. Configure `SUPABASE_URL` and `SUPABASE_SECRET_KEY` in the server environment. Use a dedicated backend secret key. Keep it out of Git, browser code, shared folders and logs. See [.env.example](.env.example) for variable names. Set `BAF_SITE_ORIGIN` to the exact browser origin behind a proxy. Start the build with `npm start`. A missing connection returns an error and keeps the answers in the form.

## Phase 5 customer accounts

Open `/en/customer` or `/ar/customer`. In the isolated preview, select **Create account**, enter an example address and a test-only password of at least eight characters, then select **Open test link**. Make a request and return to My Account to see its receipt. Sign out and try a second address. The preview simulates delivery entirely on this computer and must stay on loopback.

For hosted development, apply the customer migration and register the exact URL `<BAF_SITE_ORIGIN>/api/account/callback` in Supabase Authentication → URL Configuration → Redirect URLs. Set the server environment variables in [.env.example](.env.example), including the publishable key and the exact site origin without a trailing slash. Keep email sign-in and confirmations enabled. Open confirmation and password reset links in the same browser profile that requested them. Customers who previously used a one-time sign-in link can set a password via **Forgot password?**. Keep `BAF_GOOGLE_LOGIN=false` until the client’s Google provider is configured and tested. See the [account setup and limitations](docs/foundation.md#phase-5-customer-accounts).

## Local development

Use Node 24 and npm. From this repository root run

```sh
npm ci
npm run dev
```

Open [the local homepage](http://127.0.0.1:3000/en). The pages can be edited without cloud credentials. Use the temporary database instructions above for a complete offline booking test.

## Verify a release candidate

Stop the development server before building in the same checkout. Playwright uses installed Edge on Windows. On other platforms run `npx playwright install chromium` once.

```sh
npm run typecheck
npm run db:check
npm run build
npm test
```

The tests start a local production server on port 3211. They check every English and Arabic page at six widths, plus desktop menus, keyboard navigation, touch interactions, service search, the three enquiry forms and the customer review preview. Test real iOS Safari and Android Chrome, on-screen keyboards and orientation changes before release.

## Project map

- `src/app` contains the language layout, static route generation, design tokens, responsive rules and local font declarations.
- `src/lib` holds bilingual content, the route list and detailed service copy.
- `src/components` contains the site sections, header, forms and sample account.
- `public` contains local font files, licence notices and optimised preview photography.
- `supabase` contains local CLI configuration, development seeds and versioned SQL.
- [Database and handover plan](docs/foundation.md) covers the next integration steps.

## Preview boundaries

Use sample data only. Hosted test submissions persist in the configured database. Quotes, scheduling, invoices and service confirmation emails remain disconnected. Two sample jobs are available under Preview sample visits in isolated mode only. A review can only be drafted for the completed job. Leaving the page clears its state. WhatsApp only prepares a draft. Indexing is disabled pending launch approval.

The existing domain, website, customer records and Zoho settings are separate. Confirm the service scope, photography, contact address, copy and project permissions before publishing.
