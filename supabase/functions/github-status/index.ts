// Authenticated, owner-only, read-only GitHub status endpoint.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const OWNER_ID = "971c60a2-cf7b-4b31-be6b-f0559eccb374";
const REPO = "nsnallaiya/Paycore";
const ALLOWED_ORIGIN = "https://nsnallaiya.github.io";

function headers(origin: string | null) {
  return {
    "Access-Control-Allow-Origin": origin === ALLOWED_ORIGIN ? ALLOWED_ORIGIN : ALLOWED_ORIGIN,
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
    "Access-Control-Allow-Methods": "GET, OPTIONS",
    "Vary": "Origin",
    "Content-Type": "application/json",
  };
}

Deno.serve(async (req: Request) => {
  const origin = req.headers.get("origin");
  const cors = headers(origin);
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "GET") return new Response(JSON.stringify({ error: "Method not allowed" }), { status: 405, headers: cors });

  const authHeader = req.headers.get("Authorization");
  if (!authHeader?.startsWith("Bearer ")) return new Response(JSON.stringify({ error: "Authentication required" }), { status: 401, headers: cors });

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
  const githubToken = Deno.env.get("GITHUB_READ_TOKEN");
  if (!supabaseUrl || !anonKey || !githubToken) return new Response(JSON.stringify({ error: "Server integration is not configured" }), { status: 503, headers: cors });

  const supabase = createClient(supabaseUrl, anonKey, { global: { headers: { Authorization: authHeader } } });
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user || user.id !== OWNER_ID || user.email?.toLowerCase() !== "ns.nallaiya@gmail.com") {
    return new Response(JSON.stringify({ error: "Not authorised" }), { status: 403, headers: cors });
  }

  const apiHeaders = {
    "Accept": "application/vnd.github+json",
    "Authorization": `Bearer ${githubToken}`,
    "X-GitHub-Api-Version": "2022-11-28",
  };

  try {
    const [repoResponse, commitsResponse, runsResponse] = await Promise.all([
      fetch(`https://api.github.com/repos/${REPO}`, { headers: apiHeaders }),
      fetch(`https://api.github.com/repos/${REPO}/commits?per_page=5`, { headers: apiHeaders }),
      fetch(`https://api.github.com/repos/${REPO}/actions/runs?per_page=5`, { headers: apiHeaders }),
    ]);
    if (![repoResponse, commitsResponse, runsResponse].every((r) => r.ok)) {
      return new Response(JSON.stringify({ error: "GitHub read request failed", status: Math.max(repoResponse.status, commitsResponse.status, runsResponse.status) }), { status: 502, headers: cors });
    }
    const [repo, commits, runs] = await Promise.all([repoResponse.json(), commitsResponse.json(), runsResponse.json()]);
    return new Response(JSON.stringify({
      repository: { full_name: repo.full_name, private: repo.private, default_branch: repo.default_branch, html_url: repo.html_url, updated_at: repo.updated_at },
      recent_commits: commits.map((c: any) => ({ sha: c.sha, message: c.commit?.message?.split("\n")[0], author: c.commit?.author?.name, date: c.commit?.author?.date, url: c.html_url })),
      workflow_runs: (runs.workflow_runs || []).map((w: any) => ({ name: w.name, status: w.status, conclusion: w.conclusion, head_branch: w.head_branch, updated_at: w.updated_at, url: w.html_url })),
      fetched_at: new Date().toISOString(),
      access: "read-only",
    }), { status: 200, headers: cors });
  } catch (_error) {
    return new Response(JSON.stringify({ error: "Unable to reach GitHub" }), { status: 502, headers: cors });
  }
});
