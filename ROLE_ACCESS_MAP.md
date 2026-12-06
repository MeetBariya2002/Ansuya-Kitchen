# Role access map

| Role | Intended landing page | Intended capabilities |
|---|---|---|
| Owner / Admin | `admin.html` | Restaurant settings, staff, billing, reports, all tenant operations |
| Manager | `admin.html` | Daily operations, menu, inventory, staff workflow, reports; no platform billing controls unless explicitly granted |
| Captain | `captain.html` | Floor, assigned tables, reservations, guest orders |
| Kitchen | `kitchen.html` | KOT queue and preparation state only |
| Cashier | `pos.html` | POS, bill, payment and receipt workflow |
| Platform admin | `platform-admin.html` | Cross-tenant SaaS support only with MFA, audited approval and least privilege |

Sign-in verifies the selected role and tenant against Supabase `tenant_members`; protected pages re-check membership before displaying content. This only protects page navigation. The production data operations are intentionally locked until implemented. Every future API operation must enforce this matrix server-side, with PostgreSQL RLS as the tenant boundary. Hiding a link, redirecting a page, or trusting browser `sessionStorage` is not access control.
