# PayCore Control Centre backend (v0.2)

The frontend remains on GitHub Pages. Supabase is the selected managed backend baseline for authentication, Edge Functions and Postgres.

## What is in this repository

- `config.toml`: Supabase CLI configuration.
- `functions/health`: public liveness endpoint; it does not expose secrets or business data.

The provider integration endpoints are deliberately not enabled yet. They must be implemented with authentication, owner authorization, least-privilege provider credentials, audit logging and safe error handling before use.

## Owner setup

1. Create a Supabase account and a new project at https://supabase.com/dashboard.
2. Choose a region suitable for the operator and applicable data residency needs (choose the nearest supported region shown in the dashboard; do not assume a region).
3. Save the project URL and project reference. Never commit secret keys.
4. Install Node.js LTS and the Supabase CLI on the Windows development machine.
5. Clone this repository and open it in a terminal.
6. Run `supabase login`.
7. Run `supabase link --project-ref <project-ref>`.
8. Start local validation with `supabase start` and `supabase functions serve health`.
9. Deploy the health endpoint with `supabase functions deploy health`.
10. Test the endpoint at `https://<project-ref>.supabase.co/functions/v1/health`.

## Provider credentials — later integration step

When the read-only GitHub and Linear connectors are implemented:

- Add credentials through Supabase Dashboard → Edge Functions → Secrets (or the Supabase CLI).
- Never paste tokens into chat, source files, frontend configuration or GitHub commits.
- Use a fine-grained GitHub token restricted to `nsnallaiya/Paycore` and read-only repository/actions permissions initially.
- Use a Linear API key with the minimum workspace/project access required.
- Configure an owner allowlist and enforce authenticated, owner-authorized requests before any provider API call.
- Do not enable write operations until explicit approval and audit logging are implemented.

## Deployment boundary

A successful GitHub Pages deployment does not deploy Supabase. Supabase provisioning, linking, secrets configuration and Edge Function deployment are separate owner-authorized steps.
