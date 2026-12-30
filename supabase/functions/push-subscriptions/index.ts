import { createClient } from "npm:@supabase/supabase-js@2.45.4";

const allowedOrigin = (origin: string | null) =>
  origin === "https://kr1stall1992.github.io" ||
  Boolean(origin && /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin));

const corsHeaders = (origin: string) => ({
  "Access-Control-Allow-Origin": origin,
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Vary": "Origin",
});

const jsonResponse = (body: unknown, status: number, headers: Record<string, string>) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...headers, "Content-Type": "application/json" },
  });

Deno.serve(async (request) => {
  const origin = request.headers.get("Origin");
  if (!allowedOrigin(origin)) return new Response("Forbidden", { status: 403 });
  const headers = corsHeaders(origin!);
  if (request.method === "OPTIONS") return new Response("ok", { headers });

  try {
    const publicKey = Deno.env.get("VAPID_PUBLIC_KEY");
    if (request.method === "GET") {
      if (!publicKey) return jsonResponse({ error: "Push-Schlüssel sind nicht eingerichtet." }, 503, headers);
      return jsonResponse({ publicKey }, 200, headers);
    }
    if (request.method !== "POST") return jsonResponse({ error: "Methode nicht unterstützt." }, 405, headers);

    let body: { action?: string; subscription?: { endpoint?: string; keys?: { p256dh?: string; auth?: string } } };
    try {
      body = await request.json();
    } catch (error) {
      if (!(error instanceof SyntaxError)) throw error;
      return jsonResponse({ error: "Ungültige Anfrage." }, 400, headers);
    }
    if (!body || typeof body !== "object") {
      return jsonResponse({ error: "Ungültige Anfrage." }, 400, headers);
    }

    const endpoint = body.subscription?.endpoint;
    let endpointUrl: URL | null = null;
    if (typeof endpoint === "string" && endpoint.length <= 2048) {
      try {
        endpointUrl = new URL(endpoint);
      } catch (error) {
        if (!(error instanceof TypeError)) throw error;
      }
    }
    if (
      !endpointUrl || endpointUrl.protocol !== "https:" ||
      endpointUrl.username || endpointUrl.password || (endpointUrl.port && endpointUrl.port !== "443") ||
      !["fcm.googleapis.com", "updates.push.services.mozilla.com", "web.push.apple.com"].includes(endpointUrl.hostname)
    ) {
      return jsonResponse({ error: "Ungültiger Push-Endpunkt." }, 400, headers);
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    if (!supabaseUrl || !serviceRoleKey) {
      console.error("Supabase service credentials are not configured.");
      return jsonResponse({ error: "Push-Dienst ist nicht korrekt eingerichtet." }, 500, headers);
    }
    const admin = createClient(supabaseUrl, serviceRoleKey);

    if (body.action === "subscribe") {
      const { p256dh, auth } = body.subscription?.keys || {};
      if (
        typeof p256dh !== "string" || !/^[A-Za-z0-9_-]{80,100}$/.test(p256dh) ||
        typeof auth !== "string" || !/^[A-Za-z0-9_-]{16,40}$/.test(auth)
      ) {
        return jsonResponse({ error: "Ungültige Push-Schlüssel." }, 400, headers);
      }
      const { error } = await admin.from("push_subscriptions").upsert(
        { endpoint, p256dh, auth, updated_at: new Date().toISOString() },
        { onConflict: "endpoint" },
      );
      if (error) {
        console.error("Could not store a push subscription:", error.message);
        return jsonResponse({ error: "Push-Anmeldung konnte nicht gespeichert werden." }, 500, headers);
      }
      return jsonResponse({ ok: true }, 200, headers);
    }

    if (body.action === "unsubscribe") {
      const { error } = await admin.from("push_subscriptions").delete().eq("endpoint", endpoint);
      if (error) {
        console.error("Could not remove a push subscription:", error.message);
        return jsonResponse({ error: "Push-Abmeldung konnte nicht gespeichert werden." }, 500, headers);
      }
      return jsonResponse({ ok: true }, 200, headers);
    }

    return jsonResponse({ error: "Aktion nicht unterstützt." }, 400, headers);
  } catch (error) {
    console.error("Push subscription request failed:", error);
    return jsonResponse({ error: "Push-Anfrage konnte nicht verarbeitet werden." }, 500, headers);
  }
});
