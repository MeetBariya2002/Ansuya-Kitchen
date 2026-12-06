# Ansuya Cloud — Step-by-step restaurant implementation guide

This guide separates a safe demo/pilot from a real production rollout. The ZIP is currently a front-end starter with demo browser storage; it is not yet a live multi-device restaurant system. Do not use it as the system of record for live orders, payments, tax invoices or customer data until the production checklist below is complete.

## Phase 1 — Prepare your restaurant

1. Nominate one owner/admin who approves menu, pricing, staff access and refunds.
2. Collect the restaurant name, logo, address, opening hours, phone, email and official customer-support details.
3. Finalise menu data in a spreadsheet: category, item name, description, vegetarian marker, portion/variant, selling price, availability and any allergen note. Export a UTF-8 CSV for the included importer. The included importer is CSV-oriented; XLSX upload is not included.
4. Make a table register: table number, seating capacity, area (indoor/outdoor), and a unique QR code destination. Physically label each table only after testing its QR code.
5. Decide reservation rules: operating hours, slot duration, maximum party size, buffer time, cancellation policy, and who approves requests.
6. Confirm your GST configuration and invoice requirements with your accountant. The demo POS tax arithmetic is indicative and is not an approved tax-invoice engine.

## Phase 2 — Run a private demo

1. Extract the ZIP to a dedicated folder on the restaurant's admin computer. Keep an untouched backup copy.
2. Install a current version of Google Chrome or Microsoft Edge. For local testing, install the VS Code Live Server extension, open the project folder, right-click `index.html`, and choose **Open with Live Server**. Alternatively, serve the folder using a local static web server. Do not open pages by double-clicking when testing service-worker/PWA behaviour.
3. Open `index.html` and check the guest homepage on desktop and mobile widths. Confirm menu, table games and reservation links work.
4. Open `admin-login.html`, `manager-login.html`, `captain-login.html`, `kitchen-login.html` and `cashier-login.html` to understand each demo workspace. These are navigation previews, not secure sign-in.
5. Add sample menu items and sample tables only. Use fictitious guest names and phone numbers during testing.
6. Submit a test reservation. Check the on-screen acknowledgement and the reservation status. A displayed acknowledgement is not proof that WhatsApp/SMS/email was sent.
7. Run the included checks from the project directory:
   - `node tests/role-login-smoke.js`
   - `python tests/project-audit.py`
8. Test Chrome and Edge, Android and iPhone screen sizes, keyboard-only navigation, and a slow/offline network. Record defects before pilot.

## Phase 3 — Configure the restaurant data model

1. Create separate Supabase projects for development, staging and production. Do not experiment against production.
2. Review `database/saas_schema.sql` and `database/MIGRATION_NOTES.md` with a developer. Apply the schema only to a new development database first. It is not a safe drop-in migration for an existing live database.
3. Implement Supabase Auth and server-side tenant membership. A restaurant/branch must be resolved from the authenticated user's membership, not trusted from a browser-selected tenant ID.
4. Complete and test Row Level Security (RLS) for every tenant-owned table and every operation. Add tenant-aware foreign-key integrity checks and prevent users from assigning themselves owner or platform-admin roles.
5. Seed one test restaurant, one branch, tables, menu categories/items and staff memberships. Keep development and production data separate.
6. Connect the frontend modules to authenticated backend APIs. Replace demo localStorage/sessionStorage workflows with database-backed reads/writes and server-side authorization.
7. Test two separate restaurant tenants. Confirm a user from Restaurant A cannot read, change, export or delete Restaurant B's records, even by editing requests or browser storage.

## Phase 4 — Prepare staff and daily workflows

1. Create named staff accounts through the secure invitation flow. Assign only the minimum role needed: owner, manager, captain, kitchen or cashier.
2. Train the captain: table assignment, reservation arrival, seating, QR assistance and order status.
3. Train the kitchen: incoming KOT, accept/start/ready states, item availability and escalation when an item is unavailable.
4. Train the cashier: bill review, discounts/void approvals, payment reconciliation and end-of-day closing.
5. Train the manager: menu availability, inventory counts, stock adjustments, reports and shift handover.
6. Run a full rehearsal: reservation → arrival → table QR → order → KOT → preparation → bill → payment record → close table. Use test data and do not collect real card details.

## Phase 5 — Real reservations and guest notifications

1. Store reservation requests in the backend with a unique reference, tenant ID, branch ID, requested time, party size, contact preference and consent record.
2. Decide whether reservations are auto-confirmed or manually approved. Show **Request received** until the backend confirms availability; show **Confirmed** only after a successful server-side confirmation.
3. Choose an approved messaging provider for WhatsApp Business, SMS or email. Create and approve the required WhatsApp template where applicable.
4. Send notifications only from a trusted backend function after checking consent and reservation status. Keep provider API keys and database service-role keys on the server, never in HTML/JavaScript or the ZIP.
5. Record provider message IDs and delivery states. Handle failures, retries, duplicate webhooks and opt-outs. Provide a non-digital contact method for guests.

## Phase 6 — Deploy for real use

1. Choose a static hosting provider for the frontend and a managed database/backend. Create staging first.
2. Configure environment variables in the hosting dashboard. Never commit secrets into source files.
3. Connect your domain, enforce HTTPS, configure security headers and restrict database/API access.
4. Enable database backups and point-in-time recovery where available. Perform a restore drill before launch.
5. Add uptime monitoring, centralized error logging and alerts to the responsible manager.
6. Test production build using staff test accounts and a small pilot group. Validate reservation, order, KOT, inventory, billing, exports, permissions and recovery.
7. Go live only after sign-off from the restaurant owner, accountant (for tax settings) and developer/security reviewer. Keep a rollback plan and a way to record orders manually during an outage.

## Phase 7 — First-week operating checklist

- [ ] Opening menu and item availability verified
- [ ] Every table QR code scanned and checked
- [ ] Staff accounts and roles verified
- [ ] Reservation requests monitored and confirmed by staff
- [ ] Kitchen ticket routing rehearsed
- [ ] Cash/card/UPI reconciliation process documented
- [ ] Inventory opening balances counted
- [ ] Daily close and report totals reconciled
- [ ] Backup and restore process verified
- [ ] Customer notification consent and opt-out process checked
- [ ] Staff feedback and incident log reviewed daily

## What this ZIP does not yet provide

- Production authentication and complete server-side role enforcement
- A deployed cloud database or live multi-device synchronisation
- Production-grade tenant isolation until RLS and backend checks are completed and tested
- Live payment processing or verified GST invoice issuance
- Real WhatsApp/SMS/email delivery until a provider and backend are configured
- A complete offline order queue with conflict-safe synchronisation
- A completed XLSX importer (CSV is the included import path)

Treat the project as a design and workflow starter until these production items are implemented and independently tested.
