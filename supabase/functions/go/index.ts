import { createClient } from "npm:@supabase/supabase-js@2.55.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
};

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
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "GET") return new Response("Method not allowed", { status: 405, headers: corsHeaders });

  const slug = new URL(req.url).searchParams.get("slug")?.trim();
  if (!slug || slug.length > 140) return new Response("Offer not found", { status: 404, headers: corsHeaders });

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!supabaseUrl || !serviceKey) return new Response("Service unavailable", { status: 503, headers: corsHeaders });

  const supabase = createClient(supabaseUrl, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const { data: product, error } = await supabase
    .from("affiliate_products")
    .select("id, marketplace, affiliate_url, campaign_id")
    .eq("slug", slug)
    .eq("status", "published")
    .maybeSingle();

  if (error || !product) return new Response("Offer not found", { status: 404, headers: corsHeaders });

  let destination: URL;
  try {
    destination = new URL(product.affiliate_url);
  } catch {
    return new Response("Offer unavailable", { status: 404, headers: corsHeaders });
  }
  const roots = allowedHosts[product.marketplace] ?? [];
  if (destination.protocol !== "https:" || !hostAllowed(destination.hostname, roots)) {
    return new Response("Offer destination not allowed", { status: 400, headers: corsHeaders });
  }

  const referrer = req.headers.get("referer");
  let referrerDomain: string | null = null;
  try { if (referrer) referrerDomain = new URL(referrer).hostname.slice(0, 180); } catch { /* ignore malformed referrer */ }

  const ua = (req.headers.get("user-agent") ?? "").toLowerCase();
  const userAgentFamily = /mobile|android|iphone/.test(ua) ? "mobile" : ua ? "desktop_or_other" : null;

  await supabase.from("affiliate_clicks").insert({
    product_id: product.id,
    campaign_id: product.campaign_id,
    referrer_domain: referrerDomain,
    user_agent_family: userAgentFamily,
  });

  return new Response(null, {
    status: 302,
    headers: { ...corsHeaders, "Location": destination.toString(), "Cache-Control": "no-store" },
  });
});