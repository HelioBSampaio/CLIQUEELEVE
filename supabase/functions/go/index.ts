import { createClient } from "npm:@supabase/supabase-js@2.55.0";

const allowedHosts: Record<string, string[]> = {
  "Mercado Livre": ["mercadolivre.com.br", "mercadolivre.com"],
  "Shopee": ["shopee.com.br", "shopee.com"],
  "TikTok Shop": ["tiktok.com"],
  "SHEIN": ["shein.com", "shein.com.br"],
};

function hostAllowed(host: string, roots: string[]) {
  const normalized = host.toLowerCase();
  return roots.some((root) => normalized === root || normalized.endsWith("." + root));
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok");
  if (req.method !== "GET") return new Response("Method not allowed", { status: 405 });
  const slug = new URL(req.url).searchParams.get("slug")?.trim();
  if (!slug || slug.length > 140) return new Response("Offer not found", { status: 404 });
  const projectUrl = Deno.env.get("SUPABASE_URL");
  const secret = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!projectUrl || !secret) return new Response("Service unavailable", { status: 503 });
  const db = createClient(projectUrl, secret, { auth: { persistSession: false, autoRefreshToken: false } });
  const { data: product, error } = await db.from("affiliate_products")
    .select("id, marketplace, affiliate_url, campaign_id")
    .eq("slug", slug).eq("status", "published").maybeSingle();
  if (error || !product) return new Response("Offer not found", { status: 404 });
  let destination: URL;
  try { destination = new URL(product.affiliate_url); }
  catch { return new Response("Offer unavailable", { status: 404 }); }
  if (destination.protocol !== "https:" || !hostAllowed(destination.hostname, allowedHosts[product.marketplace] || [])) {
    return new Response("Offer destination not allowed", { status: 400 });
  }
  let referrerDomain: string | null = null;
  try { const ref = req.headers.get("referer"); if (ref) referrerDomain = new URL(ref).hostname.slice(0, 180); } catch { /* ignore */ }
  const ua = (req.headers.get("user-agent") || "").toLowerCase();
  await db.from("affiliate_clicks").insert({
    product_id: product.id, campaign_id: product.campaign_id, referrer_domain: referrerDomain,
    user_agent_family: /mobile|android|iphone/.test(ua) ? "mobile" : ua ? "desktop_or_other" : null,
  });
  return new Response(null, { status: 302, headers: { "Location": destination.toString(), "Cache-Control": "no-store" } });
});
