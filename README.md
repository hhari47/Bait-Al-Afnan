# Bait Al Afnan Technical Services

Mobile-first Next.js foundation for the approved English and Arabic website. Open `/en` or `/ar`. The root redirects to English. Both languages share the same visual components, with separate direction and content.

## Phase 2 preview

Open `/en/services` or `/ar/services` and try “leaking tap” or “تسريب”. The search accepts both languages and opens the selected task in the current site language. Start a request from the task page to carry that selection into the form. On the review screen, edit one section and save or cancel without re-entering the other details.

## Phase 3 database

Run `npm run db:check` to create a temporary PostgreSQL database, load the sample catalogue and try the three enquiry types. The checks include English and Arabic details, invalid selections, duplicate submissions and access restrictions. The sample database disappears when the command finishes. The website still runs in preview mode.

See [how a request is saved](docs/foundation.md#phase-3-request-storage) for the two tables and the next connection step.

## Local development

Use Node 24 and npm. From this repository root run

```sh
npm ci
npm run dev
```

Open [the local homepage](http://127.0.0.1:3000/en). No cloud credentials are needed. The original design preview is independent of this project.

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

The service, commercial and annual maintenance forms are simulations. Use sample data. No login, account data, submission, quotation, invoice or email is connected. The account page shows two demo jobs. A review can only be drafted for the completed job. Leaving the page clears its state. WhatsApp only prepares a draft. Indexing is disabled pending launch approval.

The existing domain, website, customer records and Zoho settings are separate. Confirm the service scope, photography, contact address, copy and project permissions before publishing.
