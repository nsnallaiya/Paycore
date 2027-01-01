# ADR-006: Managed hosting for PayCore Control Centre v0.2

- **Status:** Accepted as the implementation baseline; account provisioning and deployment remain pending.
- **Author:** Nallaiya Rajkumar S
- **Date:** 2027-01-02

## Context

The existing Control Centre is a static site deployed through GitHub Pages. It cannot safely hold GitHub or Linear credentials, and it cannot provide a trusted server-side integration layer. ChatGPT's GitHub and Linear connections do not automatically authorize the standalone Control Centre website.

## Decision

Retain **GitHub Pages** for the static frontend and use **Supabase** as the managed backend platform:

- Supabase Edge Functions for server-side API orchestration.
- Supabase Auth for Control Centre user authentication.
- Supabase Postgres for configuration, integration metadata, audit records and future workflow state.
- Supabase-managed function secrets for provider credentials.
- GitHub remains authoritative for source code, documentation and CI/CD.
- Linear remains authoritative for task status, priorities and dependencies.

Choose the closest suitable Supabase region to the primary operator and data residency needs when creating the project. Do not assume the region until confirmed in the dashboard.

## Security requirements

1. Never put GitHub or Linear access tokens in frontend code, browser storage, GitHub Pages assets or committed files.
2. Store provider credentials only as Supabase Edge Function secrets (or a future approved secret-vault integration).
3. Require authenticated requests and an explicit Control Centre owner/admin allowlist for privileged integration endpoints.
4. Apply least-privilege GitHub permissions and a restricted Linear API key.
5. Do not expose secrets, raw provider responses containing sensitive data, or stack traces to the browser.
6. Add request validation, rate limits, audit logging and safe error handling before enabling write operations.
7. Start with read-only GitHub and Linear integration. Add mutations only behind explicit approval and audit controls.

## Initial integration scope

- GitHub: repository metadata, latest commits and Actions workflow/deployment status.
- Linear: project issues, status, priority and dependencies.
- Control Centre: unified read-only overview, clear source timestamps and stale-data indicators.

## Consequences and constraints

- A Supabase project and deployment credentials must be provisioned by the owner; this repository change does not create or deploy a cloud project.
- Supabase Edge Functions are suited to short-lived API orchestration. Long-running payroll workloads and durable background processing are out of scope for this Control Centre backend.
- GitHub Pages remains a static frontend; secrets and privileged API calls stay server-side.
- Pricing, quotas, region availability and production suitability must be checked against the selected Supabase plan before launch.

## References

- Supabase Edge Functions: https://supabase.com/docs/guides/functions
- Supabase function secrets: https://supabase.com/docs/guides/functions/secrets
- Securing Edge Functions: https://supabase.com/docs/guides/functions/auth
- Supabase API key safety: https://supabase.com/docs/guides/getting-started/api-keys
