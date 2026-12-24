# Website preview and data plan

## Fresh build

Use a new client-owned Supabase project for the backend. No AWS access, integration with the old site or customer data import is needed. Keep the current site running independently. Plan to use the existing Hostinger hosting and domain at launch, subject to checking the hosting plan.

## Local data

The Supabase CLI is pinned in the lockfile. With Docker Desktop or a compatible container runtime running, use `npm run db:start` and `npm run db:stop`. These commands target the local stack. No hosted project is linked. Never put server credentials in a NEXT_PUBLIC variable.

`npm run db:check` applies the same SQL and seed files in an ephemeral PGlite database. It creates stand-in PostgreSQL roles for policy checks. This covers SQL and permissions only. Run integration tests against local Supabase Auth, the REST API and Storage once the stack is available.

The first migration provides service categories and service areas. Only published categories are readable through the public roles. Availability starts at `verify` for every emirate. The public website still reads approved preview content from TypeScript. Treat the seed rows as development examples.

## Next integration milestone

Build one complete request before expanding administration. Keep a guest path for residents. Collect minimal contact data, validate server-side, rate limit and prevent duplicate requests. Return a receipt only after a successful database write. Receiving a request never reserves a visit.

| Planned records | Relationship and access |
| --- | --- |
| Profiles and organisation memberships | Link verified identities to customers and authorised staff. Scope commercial users to their own organisations. |
| Properties | Connect each site to a customer or organisation and a service area. |
| Requests, requested services and status history | One request can cover multiple trades. Only staff can change operational status. Guest submissions must never grant read access by email alone. |
| Quotations, approvals and visits | Preserve revisions. Confirm a visit after approval and staff scheduling. Store timestamps with a time zone and display them in Asia/Dubai. |
| Work orders, assignments and reviews | Staff manage assignments in the admin dashboard. Check job ownership and completion on the server before allowing a review. Require consent and moderation before publication. |
| Annual contracts, invoices and documents | Restrict access to the relevant customer and authorised staff. Use private storage. |
| Notification delivery | Build a new acknowledgement for each accepted request. Record delivery attempts to avoid duplicate mail. |

Implement these tables and their role policies in later migrations. Test isolation between two unrelated customers and two commercial organisations before connecting real records.

## Handover and release

1. Test the new acknowledgement with sample requests and a test inbox. Leave the existing Zoho settings and mail DNS untouched.
2. Use a client-owned Supabase organisation with separate staging and production projects. Give developers individual access. Keep GitHub access, hosting and recovery details under client control at handover.
3. Validate the English and Arabic journeys with real phones and test data. Verify backups and rollback before connecting the live domain. Phases 1 and 2 are local previews.
