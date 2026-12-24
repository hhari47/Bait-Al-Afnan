# Website preview and data plan

## Fresh build

Use a new client-owned Supabase project for the backend. No AWS access, integration with the old site or customer data import is needed. Keep the current site running independently. Plan to use the existing Hostinger hosting and domain at launch, subject to checking the hosting plan.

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

## Next integration milestone

The client creates the [Supabase organisation](https://supabase.com/docs/guides/platform/access-control) and retains ownership. Invite developers with individual accounts. Apply the migrations in order to a fresh test project and load the development catalogue from `supabase/seed.sql` there. Check the hosted roles and API with sample details before connecting the form. Keep [secret keys](https://supabase.com/docs/guides/getting-started/api-keys) in the backend environment only.

Build one server endpoint for the form. Keep a guest path, validate fields, rate limit attempts and avoid logging personal details. Map the form's option numbers to the stored service, task, property and emirate codes. Send `service`, `business` or `amc` as the request kind. An annual enquiry lists its actual trades. Use `one-time`, `annual` or `both` for the business plan.

Generate a UUID for `p_submission_id` once per submission. Reuse it when retrying the same answers after a connection failure. Editing the answers for a new submission requires a new ID. Show the returned receipt only after a successful save. A receipt alone never grants read access.

| Planned records | Relationship and access |
| --- | --- |
| Profiles and organisation memberships | Link verified identities to customers and authorised staff. Scope commercial users to their own organisations. |
| Properties | Connect each site to a customer or organisation and a service area. |
| Request ownership and status history | Link the existing request to a verified customer when appropriate. Only staff can change operational status. Guest submissions must never grant read access by email alone. |
| Quotations, approvals and visits | Preserve revisions. Confirm a visit after approval and staff scheduling. Store timestamps with a time zone and display them in Asia/Dubai. |
| Work orders, assignments and reviews | Staff manage assignments in the admin dashboard. Check job ownership and completion on the server before allowing a review. Require consent and moderation before publication. |
| Annual contracts, invoices and documents | Restrict access to the relevant customer and authorised staff. Use private storage. |
| Notification delivery | Build a new acknowledgement for each accepted request. Record delivery attempts to avoid duplicate mail. |

Implement these tables and their role policies in later migrations. Test isolation between two unrelated customers and two commercial organisations before connecting real records.

## Handover and release

1. Test the new acknowledgement with sample requests and a test inbox. Leave the existing Zoho settings and mail DNS untouched.
2. Use a client-owned Supabase organisation with separate staging and production projects. Give developers individual access. Keep GitHub access, hosting and recovery details under client control at handover.
3. Validate the English and Arabic journeys with real phones and test data. Verify backups and rollback before connecting the live domain. Phases 1 and 2 are local previews.
