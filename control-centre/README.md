# PayCore Control Centre

A responsive first-release dashboard prototype for the PayCore project.

## Open locally
Open `index.html` in a modern browser, or serve the `control-centre` folder using any static web server.

## GitHub Pages deployment
1. In GitHub, open **Settings → Pages**.
2. Under **Build and deployment**, select **GitHub Actions** as the source.
3. The workflow `.github/workflows/deploy-control-centre.yml` publishes the contents of `control-centre/` after a change to that folder or a manual workflow run.
4. Open the deployment URL shown in the workflow run.

## Current scope
- Responsive overview, tasks, documents, source, workflow and activity views.
- Links to the PayCore GitHub repository and Linear workspace.
- Initial task and document register.

## Important limitation
This is a static prototype. It does not authenticate to GitHub or Linear, read live task status, mutate tasks, upload files, or run automatic task progression. Do not place access tokens or secrets in browser code. Live integration requires a secure backend (or a trusted server-side integration service) with OAuth/token storage, scoped permissions, audit logs and approval gates.

The dashboard deliberately labels its displayed progress as baseline snapshot data rather than live status.
