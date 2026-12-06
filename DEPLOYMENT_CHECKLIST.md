# Production deployment checklist

## Current release gate

- [ ] Keep `supabase-config.js` in production mode. The checked-in config has no Supabase URL/key and the application must remain locked until configured.
- [ ] Do not enter real customer, staff, order, inventory, or payment data. POS, reservations, orders, onboarding, billing, and reports are not connected to production APIs.
- [ ] Do not disable the runtime production gate to make a deployment appear operational.

## Supabase

- [ ] Use separate development, staging, and production projects.
- [ ] Review the clean-install `database/saas_schema.sql`; never run it blindly over a live schema.
- [ ] Apply it first to a disposable development project, then run `database/tests/rls_two_tenants.sql` and verify the denied operations fail.
- [ ] Check actual grants, RLS policies, composite foreign keys, Auth settings, email verification, password recovery, MFA challenge/AAL2 enforcement, redirect URLs, and rate limits in Supabase.
- [ ] Configure `supabase-config.js` with the project URL and publishable key only. Never expose a service-role key.
- [ ] Implement and test trusted Edge Functions for tenant onboarding/invitations, public reservations, guest orders, menu pricing/tax calculation, order/KOT creation, and payment recording/webhooks.
- [ ] Move operational pages to those APIs before enabling data entry. Every function must validate tenant membership/role and derive tenant IDs from verified identity, not request-supplied values.
- [ ] Verify owner/platform-admin MFA and role revocation. Test with two tenants and every role.

## AWS S3 + CloudFront

- [ ] Review and deploy `aws/cloudformation.yaml` with the correct 20-character `SupabaseProjectRef` (set `$projectRef` first), for example `aws cloudformation deploy --template-file aws/cloudformation.yaml --stack-name ansuya-site --parameter-overrides "SupabaseProjectRef=$projectRef"`.
- [ ] Confirm S3 public access is blocked, bucket versioning/encryption are enabled, CloudFront uses OAC, redirects HTTP to HTTPS, and response headers include the intended CSP/HSTS.
- [ ] Configure AWS CLI using a least-privilege profile. Deploy with `.\aws\deploy.ps1 -BucketName $bucketName -DistributionId $distributionId`; review the target before upload.
- [ ] Confirm the CloudFront URL serves every page over HTTPS and test CSP reports/browser console errors.
- [ ] For a custom domain, create the ACM certificate in `us-east-1`, review DNS changes, and set HSTS only after all subdomains support HTTPS.
- [ ] Enable CloudFront access logging or equivalent monitoring with an approved retention policy.

## Backups and operations

- [ ] Enable Supabase daily backups/PITR as available, set retention, and complete a restore drill into a separate project.
- [ ] Treat S3 versioning as website asset recovery only; it is not a database backup.
- [ ] Configure uptime checks, database/auth alerts, error reporting, incident contacts, and a documented recovery procedure.
- [ ] Review privacy notice, consent, data retention/deletion, GST calculations, refunds, and payment-provider webhook verification.
- [ ] Do not launch until Edge Function tests, the two-tenant RLS test, role tests, browser tests, restore test, and security-header checks all pass in staging.
