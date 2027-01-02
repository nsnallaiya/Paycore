// Authenticated, owner-only, read-only Linear project status endpoint.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const OWNER_ID = "971c60a2-cf7b-4b31-be6b-f0559eccb374";
const OWNER_EMAIL = "ns.nallaiya@gmail.com";
const ALLOWED_ORIGIN = "https://nsnallaiya.github.io";

const corsHeaders = {
  "Access-Control-Allow-Origin": ALLOWED_ORIGIN,
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
  "Vary": "Origin",
  "Content-Type": "application/json",
};

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "GET") return new Response(JSON.stringify({ error: "Method not allowed" }), { status: 405, headers: corsHeaders });

  const authHeader = req.headers.get("Authorization");
  if (!authHeader?.startsWith("Bearer ")) return new Response(JSON.stringify({ error: "Authentication required" }), { status: 401, headers: corsHeaders });

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
  const linearToken = Deno.env.get("LINEAR_READ_TOKEN");
  if (!supabaseUrl || !anonKey || !linearToken) return new Response(JSON.stringify({ error: "Server integration is not configured" }), { status: 503, headers: corsHeaders });

  const supabase = createClient(supabaseUrl, anonKey, { global: { headers: { Authorization: authHeader } } });
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user || user.id !== OWNER_ID || user.email?.toLowerCase() !== OWNER_EMAIL) {
    return new Response(JSON.stringify({ error: "Not authorised" }), { status: 403, headers: corsHeaders });
  }

  const query = `
    query PayCoreIssues($after: String) {
      issues(first: 50, after: $after, filter: { team: { key: { eq: "PAY" } } }) {
        nodes {
          id
          identifier
          title
          url
          priority
          updatedAt
          state { name type }
          assignee { name }
          project { name }
        }
        pageInfo { hasNextPage endCursor }
      }
    }
  `;

  try {
    const response = await fetch("https://api.linear.app/graphql", {
      method: "POST",
      headers: {
        "Authorization": linearToken,
        "Content-Type": "application/json",
        "Accept": "application/json",
      },
      body: JSON.stringify({ query, variables: { after: null } }),
    });
    const payload = await response.json();
    if (!response.ok || payload.errors) {
      return new Response(JSON.stringify({ error: "Linear read request failed", status: response.status }), { status: 502, headers: corsHeaders });
    }
    const issues = payload.data?.issues?.nodes ?? [];
    const tasks = issues.map((issue: any) => ({
      id: issue.id,
      identifier: issue.identifier,
      title: issue.title,
      url: issue.url,
      priority: issue.priority,
      updated_at: issue.updatedAt,
      status: issue.state?.name ?? "Unknown",
      status_type: issue.state?.type ?? "unknown",
      assignee: issue.assignee?.name ?? null,
      project: issue.project?.name ?? null,
    }));
    const completed = tasks.filter((task: any) => task.status_type === "completed").length;
    const started = tasks.filter((task: any) => task.status_type === "started").length;
    return new Response(JSON.stringify({
      team: "PAY",
      total: tasks.length,
      completed,
      started,
      remaining: tasks.length - completed,
      progress_percent: tasks.length ? Math.round((completed / tasks.length) * 100) : 0,
      tasks,
      has_more: payload.data?.issues?.pageInfo?.hasNextPage ?? false,
      fetched_at: new Date().toISOString(),
      access: "read-only",
    }), { status: 200, headers: corsHeaders });
  } catch (_error) {
    return new Response(JSON.stringify({ error: "Unable to reach Linear" }), { status: 502, headers: corsHeaders });
  }
});
