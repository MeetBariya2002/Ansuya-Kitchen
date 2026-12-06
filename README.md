# Ansuya Cloud — Multi-Restaurant SaaS Starter

This project is a Supabase + AWS S3/CloudFront production-hardening scaffold for a multi-restaurant website. The current operational screens are still demos and are deliberately locked in production mode until their data operations are backed by trusted APIs.

## Start here
1. Extract the ZIP. Open the folder in VS Code.
2. The checked-in `supabase-config.js` defaults to production mode with empty credentials. Set `environment` to `demo` only for disposable local testing; keep `production` and set the project URL/publishable key to test Supabase sign-in.
3. Use `node tests/supabase-auth-smoke.js`, `node tests/role-login-smoke.js`, `node tests/auth-guard-smoke.js`, and `python tests/project-audit.py` for local checks.
4. Protected operational pages remain unavailable until cloud-backed data APIs are implemented and tested. Do not enter real data in the current build.

## New modules
- Multi-tenant data model: `database/saas_schema.sql` puts `tenant_id` on every tenant-owned table, including order lines, payments, KOTs, stock movements, audit logs, imports and subscriptions. Platform plans and platform-admin identities are intentionally global.
- Roles: owner, manager, captain, kitchen, cashier, and platform admin. Role sign-in now uses Supabase Auth and checks active database memberships; `auth-guard.js` revalidates the session and role on protected page loads. PostgreSQL RLS remains the authorization boundary.
- Core operations: `pos.html`, `inventory.html`, `customers.html`, `reports.html`, plus existing menu, table QR, ordering and kitchen pages.
- Subscription lifecycle: Starter/Growth/Pro plan examples, trial, active, past due, grace, suspended, cancelled and expired states in schema and `billing.html`.
- Onboarding: `setup.html`; CSV menu import at `import.html`; download a sample CSV template. XLSX import requires a backend parser or a vetted client library and is not included in this static build.
- Platform support console: `platform-admin.html`; WhatsApp support button and help-video placeholders in `help.html`. No support phone number is invented.
- Offline: the demo service worker is disabled in production mode. Offline writes and transaction synchronization are not supported.

## Tenant isolation — critical
The new SaaS schema is a clean-install schema for a NEW Supabase development project. Run `database/saas_schema.sql` in Supabase SQL Editor after reviewing it. Every restaurant-owned row carries `tenant_id`; RLS helper functions restrict access to active members of trial/active/grace tenants and require AAL2 for owners and platform admins. Platform-level plans/admins are global by design.

Important production hardening still required: (1) create tenant + owner membership atomically in a trusted Edge Function; (2) provision owner/platform-admin roles only through trusted server-side code; (3) test composite tenant-aware foreign keys and role-specific RLS for all tenant roles; (4) validate status changes, billing, and every exposed operation against actual API grants. The starter schema restricts client updates to tenant profile fields, denies delete policies for operational records, and blocks direct client payment/order writes; these controls still require deployment testing. Never rely only on frontend filtering.

## Current production gate

`supabase-config.js` must contain the Supabase project URL and public publishable key before sign-in can work. The publishable key is not a service-role secret; never add a service-role key to any browser file. Configure email verification, password recovery, MFA for owners/platform administrators, redirect URLs, and rate limits in Supabase Auth. The database requires AAL2 for owner/platform-admin access, but this build does not include an MFA challenge screen; those roles remain unavailable until that flow is implemented and tested.

The current site verifies Supabase credentials and active role/tenant membership. However, the application’s POS, orders, reservations, customer, inventory, reporting, billing, and onboarding operations are not yet connected to production APIs. Those pages are intentionally locked and the public customer forms are disabled unless the runtime is explicitly switched to disposable `demo` mode. Do not remove that gate until the relevant server-side APIs and authorization tests are complete.

Direct client writes for orders, order lines, payments, tenant membership, subscriptions, and KOT creation are denied by the schema. Implement these workflows with trusted Edge Functions that validate all fields, recompute prices/taxes server-side, rate-limit public requests, and use idempotency keys. The SQL test `database/tests/rls_two_tenants.sql` exercises key tenant boundaries; run it only against a disposable development database after applying the schema.

Do not apply the clean-install schema over an existing live database. Read `database/MIGRATION_NOTES.md`, take a backup, map every old restaurant ID to a tenant ID, backfill each child table and verify cross-tenant integrity before cutover.

## Subscription and billing
The schema models plans, subscriptions, trial dates, renewal periods, grace dates, provider references and webhook event IDs. To activate auto-renewal, connect a payment provider (e.g. Razorpay/Stripe) from a secure backend, verify webhook signatures, make webhook processing idempotent and update entitlements server-side. Feature locking must be enforced by backend APIs/RLS or server functions, not by hiding buttons in JavaScript. No payment gateway is connected in this ZIP.

## GST / POS notes
`pos.html` is a local demo bill with indicative tax arithmetic. Actual GST invoices require correct registration status, place-of-supply, intra/inter-state CGST/SGST/IGST treatment, HSN/SAC, invoice numbering, credit notes, rounding and applicable tax rates. Configure these with an Indian GST professional before issuing real invoices. No tax invoice or payment is issued by the demo.

## Offline / slow internet
The service worker and localStorage workflows are available only in explicit demo mode; offline production writes are not supported. For safe production offline POS, implement an IndexedDB outbox, unique client-generated operation IDs, server idempotency, conflict resolution, encrypted device storage where appropriate, sync status, and explicit handling for payment/order state. Never claim a payment succeeded while offline.

## AWS hosting, HTTPS, backups, monitoring

`aws/cloudformation.yaml` provisions a private, encrypted, versioned S3 bucket behind CloudFront Origin Access Control, HTTPS-only viewer access, TLS 1.2+, and a restrictive Content Security Policy/security-header policy scoped to a Supabase project reference. Review the template and AWS costs, then deploy it with CloudFormation. Upload static assets with `aws/deploy.ps1`; it does not delete old bucket objects. Use AWS IAM Identity Center or another least-privilege AWS credential profile; never commit AWS credentials.

S3 versioning protects website assets only. Enable Supabase database backups/PITR according to the project plan, define retention, and perform a restore drill into a separate project. Configure alerts, uptime checks, incident contacts, and log retention before launch. The stack uses the CloudFront default domain; custom domains require an ACM certificate in `us-east-1` and a reviewed DNS change.

## Release checklist
- [ ] Separate development, staging and production projects
- [ ] RLS enabled and verified with two tenant test accounts
- [ ] Auth invite, email verification, reset, MFA, and all roles tested in staging
- [ ] Tenant creation and staff invitations use trusted server functions
- [ ] GST invoice calculation independently reviewed
- [ ] Payment webhooks verified, idempotent, and reconciled
- [ ] Subscription grace and suspension policy tested
- [ ] Offline order outbox and conflict recovery tested
- [ ] Daily backup policy, retention and restore drill configured
- [ ] HTTPS, uptime monitor, error logging and security headers configured
- [ ] Privacy notice, consent, data retention and deletion workflow reviewed
- [ ] WhatsApp number and help videos replaced with your official assets

## Security and privacy
Use least privilege, MFA for owners/platform operators, masked customer contact details, audit logs, retention limits and tested restore procedures. Do not put passwords, OTPs, API keys, database service-role keys or payment credentials in frontend code, URLs or the ZIP.


## Luxury role-based sign-in screens (repair update)

New entry points: `admin-login.html`, `manager-login.html`, `captain-login.html`, `kitchen-login.html` (KOT), and `cashier-login.html`. `login.html` remains as a general staff-entry alias. The role screens use a consistent luxury forest-green / warm-gold visual system in `premium.css`. The captain portal is `captain.html`.

The sign-in forms use Supabase Auth and load tenant choices from active `tenant_members` rows. The selected tenant and role are stored in `sessionStorage` for navigation; this browser state is not a security boundary. The RLS policies and future trusted APIs must independently authorize every data operation. Owner/platform-admin MFA must be enabled and verified in the Supabase project before production use.

## Repair notes

- Removed repeated navigation blocks from the admin sidebar.
- Removed the duplicate `feedback` element ID on the CSV import page.
- Added separate role sign-in entry points and a captain floor preview.
- Added responsive premium styling and consistent typography, spacing, cards and form states.
- Ran JavaScript syntax checks and static HTML reference/duplicate-ID checks after the repair.

## Quick regression checks

From the project folder run:

```powershell
node tests/supabase-auth-smoke.js
node tests/role-login-smoke.js
node tests/auth-guard-smoke.js
python tests/project-audit.py
```

The smoke test checks that each role is admitted only by a matching backend membership. It does not contact the configured Supabase project. Run `database/tests/rls_two_tenants.sql` against a disposable development Supabase database to exercise RLS; there is no production database connection in this repository.


## Reservation welcome messages

In demo mode, the reservation page shows a branded Namaste acknowledgement after a request is submitted. Production reservation submission is disabled until a trusted backend and optional notification provider are connected. See `NOTIFICATIONS_SETUP.md`; no provider credentials belong in browser code.


## Bug-fix release 3.1

This update preserves the existing Ansuya Cloud project and applies a targeted repair pass for local-date handling, reservation validation and duplicate submissions, browser-storage failures, invalid QR menu parameters, safer order rendering, CSV parsing, and stale service-worker caches. See `BUGFIX_LOG.md` and run the Supabase auth, role-login, auth-guard, and project audit checks listed above.


## Luxury typography, homepage glass and motion — release 3.2

The guest homepage now uses Cormorant Garamond for editorial display headings and Manrope for readable body/UI text. The homepage uses layered forest-green glass panels, responsive frosted cards, restrained hover effects and scroll-reveal motion. Motion respects the user's reduced-motion accessibility setting. `motion.js` is included in the service-worker cache.

## Implementing this in a restaurant

Read `RESTAURANT_IMPLEMENTATION_GUIDE.md` before using the project operationally. It covers preparation, private demo, menu/table setup, cloud database and tenant security, staff training, reservation notifications, deployment and launch checks. The current project remains a front-end starter: Supabase sign-in and page guards do not authorize business-data operations by themselves, and the operational pages remain locked until trusted APIs are implemented and tested.
