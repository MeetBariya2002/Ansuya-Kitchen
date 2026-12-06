# Ansuya Cloud — bug-fix release 3.1

This release keeps the existing Ansuya Cloud multi-restaurant starter, role entry pages, sidebar structure, glassmorphism styling, customer pages, reservation acknowledgement, and SaaS module flow. It is a repair pass, not a replacement project.

## Fixes applied

- Hardened browser demo storage reads against malformed JSON, missing collections, blocked storage, and storage quota failures.
- Fixed reservation date defaults to use the visitor's local calendar date instead of UTC, which could incorrectly mark today as yesterday in some time zones.
- Validated Indian mobile numbers, reservation dates, and party size before saving a request.
- Prevented duplicate reservation submissions and generated stronger unique demo reference IDs.
- Kept the reservation request acknowledgement, while making external notification delivery conditional on guest consent and a configured HTTPS backend endpoint. The browser never stores messaging-provider secrets.
- Added a timeout and clearer status handling for the optional notification endpoint.
- Guarded invalid QR/menu query parameters so an unknown menu item cannot crash the ordering page.
- Escaped order status/reference values before rendering the customer order tracker and kitchen queue.
- Prevented an order redirect when browser storage cannot save the order.
- Replaced the fragile CSV row splitter with a quoted-field-aware parser; invalid rows and non-CSV files are rejected with a useful message.
- Updated the service-worker cache version and deletes older Ansuya static caches during activation so users receive the repaired files.
- Added a repeatable HTML/reference/service-worker asset audit.

## Verification

Run from this folder:

```bash
node --check app.js
node --check saas.js
node --check customer.js
node --check auth.js
node --check offline.js
node --check service-worker.js
node tests/role-login-smoke.js
python tests/project-audit.py
```

These checks validate syntax, role-route smoke behavior, HTML IDs/local references, and service-worker asset paths. They do not prove production authentication, cloud database isolation, payment processing, WhatsApp/SMS delivery, or multi-device synchronization.

## Still required before production

- Deploy a trusted backend and database; the browser demo still uses localStorage and is not shared across devices.
- Enforce tenant membership and role permissions in backend/database policies.
- Connect a verified notification provider through the HTTPS endpoint; implement provider webhook verification, consent logging, rate limits, idempotency, and delivery receipts server-side.
- Complete browser-based testing on current Chrome, Edge, Firefox, Safari, and mobile devices.


## Whole-site repair pass

- Escaped editable dashboard, menu, kitchen, and SaaS data before rendering; role sign-in now inserts remembered restaurant names as text instead of HTML.
- Prevented spreadsheet formula execution when exporting untrusted order values to CSV.
- Fixed Memory Match so matched pairs no longer block subsequent turns, and fixed Rock Paper Scissors ties being recorded as wins.
- Kept bill and inventory changes in memory only when browser storage fails; CSV import rejects files over 5 MB and tax rates over 100%.
- Updated the service worker to cache only successful same-origin responses and to use the cached guest homepage, rather than an unrelated SaaS dashboard, when a navigation request is offline.
- Restricted tenant-profile update columns, removed delete access from operational RLS write policies, and made payment rows insert-only in the SaaS starter schema.

These are static-demo and starter-schema improvements, not a production security certification. See the README security notes and complete the deployment checklist before entering real data.
