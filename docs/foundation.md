# Website preview and data plan

## Fresh build

Use the developer’s own Supabase login to create a separate organisation named **Bait Al Afnan** on the Free plan. Keep only this client’s projects in it. The developer will manage it during development and hand ownership to the client before launch.

No AWS access, integration with the old site or customer data import is needed. Keep the current site running independently. Plan to use the existing Hostinger hosting and domain at launch, subject to checking the hosting plan.

## Local data

The Supabase CLI is pinned in the lockfile. With Docker Desktop or a compatible container runtime running, use `npm run db:start` and `npm run db:stop`. These commands target the local stack. No hosted project is linked. Never put server credentials in a NEXT_PUBLIC variable.

`npm run db:check` applies the same SQL and seed files in an ephemeral PGlite database. It creates stand-in PostgreSQL roles for policy checks. This covers SQL and permissions only. Run integration tests against local Supabase Auth, the REST API and Storage once the stack is available.

The first migration provides service categories and service areas. Only published categories are readable through the public roles. Availability starts at `verify` for every emirate. The public website still reads approved preview content from TypeScript. Treat the seed rows as development examples.

## Phase 3 request storage

Suppose a hotel in Dubai needs AC and plumbing work. A **table** groups similar records and a **row** is one record. The [migration](../supabase/migrations/20261224000100_request_intake.sql) is the file of instructions that sets up these tables.

| Table | What gets saved for this hotel |
| --- | --- |
| `intake.requests` | One row for the hotel's contact details, location, notes, time and status of `received`. The database assigns a unique request ID. |
| `intake.request_services` | Two rows, one for AC and one for plumbing. Each uses the same request ID so the team knows they belong together. |

The database function `public.submit_service_request` saves the whole enquiry in one operation. If any part fails, the database discards the incomplete request. The returned ID is a receipt. A visit still needs to be scheduled.

The database keeps the tables in a separate schema called `intake`. Keep that schema out of the list of exposed API schemas. Only the backend can use the submission function through the server role. Both signed-in and guest browser roles are denied direct access. The [local checks](../scripts/check-intake.mjs) simulate those roles and also verify that row-level security hides the records if read permissions are granted accidentally.

## Hosted development database

The Free project `bait-al-afnan-dev` is in the Bait Al Afnan organisation in South Asia (Mumbai). The SQL Editor applied the first two migrations from commit `bd343eb` and the development catalogue in a single transaction. The database contains five service categories and seven emirates. Use sample details only.

Hosted checks verified row-level security on all four tables and the function permissions. The server role submitted one example of each form, including an Arabic annual request. A retry returned the same receipt. Guest and signed-in roles could not read private data. The tests rolled back and both request tables had zero rows afterwards.

The local Supabase CLI is still unlinked. Before its first remote migration, verify the target and compare the database with the migration files. The SQL Editor did not register versions in CLI history. If missing, mark `20261223000100`, `20261224000100` and the subsequently verified `20261225000100` as applied with the CLI migration repair command on this verified development project only. Check the migration list and dry run before any push. Fresh projects need the actual migrations.

## Phase 4 request API

The development server submitted one fictional plumbing enquiry through the hosted API. An identical retry returned the same receipt. Keep [secret keys](https://supabase.com/docs/guides/getting-started/api-keys) in the backend environment only.

The browser sends the selected options to [the request endpoint](../src/app/api/requests/route.ts). The [validator](../src/lib/intake.ts) converts them to service, task, property and emirate codes and normalises Arabic phone digits. The server accepts `service`, `business` and `amc` requests. An annual enquiry lists its actual trades. The business plan is one of `one-time`, `annual` and `both`.

The development server limits the request body to 24 KiB and applies per-process and per-email limits. Before production, configure shared abuse protection across server instances, HTTPS, a fixed origin and a retention policy. Confirm the hosting plan can run a Next.js server or deploy the endpoint separately. A static file upload alone cannot run the request handler.

Generate a UUID for `p_submission_id` once per submission. Reuse it when retrying the same answers after a connection failure. Editing the answers for a new submission requires a new ID. Show the returned receipt only after a successful save. A receipt alone never grants read access.

| Planned records | Relationship and access |
| --- | --- |
| Profiles and organisation memberships | Link verified identities to customers and authorised staff. Scope commercial users to their own organisations. |
| Properties | Connect each site to a customer or organisation and a service area. |
| Request status history | Signed-in submissions are linked at creation. Only staff can change operational status. Guest submissions must never grant read access by email alone. |
| Quotations, approvals and visits | Preserve revisions. Confirm a visit after approval and staff scheduling. Store timestamps with a time zone and display them in Asia/Dubai. |
| Work orders, assignments and reviews | Staff manage assignments in the admin dashboard. Check job ownership and completion on the server before allowing a review. Require consent and moderation before publication. |
| Annual contracts, invoices and documents | Restrict access to the relevant customer and authorised staff. Use private storage. |
| Notification delivery | Build a new acknowledgement for each accepted request. Record delivery attempts to avoid duplicate mail. |

Implement these tables and their role policies in later migrations. Test isolation between two unrelated customers and two commercial organisations before connecting real records.

## Phase 5 customer accounts

1. The **frontend** is the page on the phone. The customer submits an email and password to our **backend**, the Next.js server. It passes them to Supabase Auth. Keep request bodies out of logs and never put passwords in the service request tables. The server uses the publishable key for Supabase Auth. The secret key stays on the server for private database operations.
2. **Authentication** establishes who signed in. Supabase checks the password for returning customers. Account registration and password recovery each use a confirmation link. The browser that started sign-in holds a temporary verifier. The [callback](../src/app/api/account/callback/route.ts) exchanges the link's code and the verifier for a session using [PKCE](https://supabase.com/docs/guides/auth/sessions/pkce-flow). Open the latest link in that same browser. A session is proof of a successful login. The server stores its short-lived token in an HttpOnly cookie and checks it with Supabase before using the account. Sign in again when it expires.
3. **Authorization** decides which requests the customer may see. The [migration](../supabase/migrations/20261225000100_customer_requests.sql) adds a customer ID. The server gets that ID from the verified session. The form can supply a different contact email without changing the owner. Guest requests stay separate. The panel lists the latest 50 signed-in requests. Only the server role can call the history function.
4. The development SQL Editor applied this migration in a transaction. The permission checks passed and the original guest test row remained. The allowlisted callback is `http://127.0.0.1:3214/api/account/callback`. The default templates handle confirmation and recovery. [Supabase's built-in email service](https://supabase.com/docs/guides/auth/auth-smtp) is restricted to project team addresses. Use an approved sender and test delivery before accepting customers.
5. Before launch, register only the actual HTTPS callback in the separate production project. Configure email delivery, shared rate limits, bot protection, and log redaction for authentication URLs. Test two inboxes, expired links, wrong-browser attempts and sign-out. Do not deploy the simulated local server.

### Password recovery and optional Google sign-in

Use **Forgot password?** for an existing email-link account. Open the latest recovery email in the same browser, enter a new password twice, then sign in. The server keeps the recovery session in a separate 15-minute cookie. It cannot load customer history via the account endpoint.

Keep Google disabled until the client has a dedicated Google Cloud project. Follow the [Supabase setup guide](https://supabase.com/docs/guides/auth/social-sign-in/auth-google) to register the web application. Google redirects to the Supabase provider callback. Supabase then sends the customer back to the website callback. Put the Google client ID and secret in the Supabase Google provider settings only. Set `BAF_GOOGLE_LOGIN=true` on the website server after enabling the provider. Test both languages, cancellation and the returning customer’s history before launch.

## Handover and release

1. Test the new acknowledgement with sample requests and a test inbox. Leave the existing Zoho settings and mail DNS untouched.
2. Before production, invite the client’s business email as an [Owner of the Supabase organisation](https://supabase.com/docs/guides/platform/access-control). The client accepts with their own account and confirms access to the project, team and billing settings. Each person keeps their own login.
3. After acceptance, the client can change the developer’s role to Developer for maintenance or remove access. Keep production separate from the test project. Confirm that the client controls GitHub access, hosting and recovery details.
4. Validate the English and Arabic journeys with real phones and test data. Verify backups and rollback before connecting the live domain. Phases 1 and 2 are local previews.
