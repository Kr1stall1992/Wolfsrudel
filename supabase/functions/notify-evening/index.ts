import { createClient } from "npm:@supabase/supabase-js@2.45.4";
import webpush from "npm:web-push@3.6.7";

const allowedOrigin = (origin: string | null) =>
  origin === "https://kr1stall1992.github.io" ||
  Boolean(origin && /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin));

const corsHeaders = (origin: string) => ({
  "Access-Control-Allow-Origin": origin,
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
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
  if (request.method !== "POST") return jsonResponse({ error: "Methode nicht unterstützt." }, 405, headers);

  try {
    const authorization = request.headers.get("Authorization");
    if (!authorization?.startsWith("Bearer ")) {
      return jsonResponse({ error: "Anmeldung erforderlich." }, 401, headers);
    }
    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    if (!supabaseUrl || !anonKey || !serviceRoleKey) {
      console.error("Supabase credentials are not configured.");
      return jsonResponse({ error: "Push-Dienst ist nicht korrekt eingerichtet." }, 500, headers);
    }
    const userClient = createClient(supabaseUrl, anonKey, {
      global: { headers: { Authorization: authorization } },
    });
    const accessToken = authorization.slice("Bearer ".length);
    const { data: { user }, error: userError } = await userClient.auth.getUser(accessToken);
    if (userError || !user) return jsonResponse({ error: "Anmeldung erforderlich." }, 401, headers);

    let body: { eveningId?: string | number };
    try {
      body = await request.json();
    } catch (error) {
      if (!(error instanceof SyntaxError)) throw error;
      return jsonResponse({ error: "Ungültige Anfrage." }, 400, headers);
    }
    if (!body || typeof body !== "object") {
      return jsonResponse({ error: "Ungültige Anfrage." }, 400, headers);
    }
    if (
      (typeof body.eveningId !== "string" && typeof body.eveningId !== "number") ||
      !String(body.eveningId).trim() || String(body.eveningId).length > 128
    ) {
      return jsonResponse({ error: "Ungültige Abend-ID." }, 400, headers);
    }

    const admin = createClient(supabaseUrl, serviceRoleKey);
    const { data: evening, error: eveningError } = await admin
      .from("evenings")
      .select("id,date,place")
      .eq("id", body.eveningId)
      .maybeSingle();
    if (eveningError) {
      console.error("Could not load evening for push notification:", eveningError.message);
      return jsonResponse({ error: "Abend konnte für die Benachrichtigung nicht geladen werden." }, 500, headers);
    }
    if (!evening) return jsonResponse({ error: "Abend nicht gefunden." }, 404, headers);

    const { data: subscriptions, error: subscriptionError } = await admin
      .from("push_subscriptions")
      .select("endpoint,p256dh,auth");
    if (subscriptionError) {
      console.error("Could not load push subscriptions:", subscriptionError.message);
      return jsonResponse({ error: "Push-Anmeldungen konnten nicht geladen werden." }, 500, headers);
    }
    if (!subscriptions.length) return jsonResponse({ sent: 0, failed: 0 }, 200, headers);

    const publicKey = Deno.env.get("VAPID_PUBLIC_KEY");
    const privateKey = Deno.env.get("VAPID_PRIVATE_KEY");
    const subject = Deno.env.get("VAPID_SUBJECT");
    if (!publicKey || !privateKey || !subject) {
      console.error("VAPID secrets are not configured.");
      return jsonResponse({ error: "Push-Schlüssel sind nicht eingerichtet." }, 503, headers);
    }
    webpush.setVapidDetails(subject, publicKey, privateKey);

    const [year, month, day] = String(evening.date).split("-");
    const date = `${day}.${month}.${year}`;
    const place = typeof evening.place === "string" && evening.place.trim()
      ? ` in ${evening.place.trim().slice(0, 120)}`
      : "";
    const payload = JSON.stringify({
      title: "Neuer Knobelabend eingetragen",
      body: `Am ${date} wurde ein Knobelabend${place} eingetragen.`,
      url: "https://kr1stall1992.github.io/Wolfsrudel/#abende",
    });
    const results = await Promise.allSettled(subscriptions.map((subscription) =>
      webpush.sendNotification({
        endpoint: subscription.endpoint,
        keys: { p256dh: subscription.p256dh, auth: subscription.auth },
      }, payload, { TTL: 60 })
    ));

    let sent = 0;
    let failed = 0;
    for (const [index, result] of results.entries()) {
      if (result.status === "fulfilled") {
        sent++;
        continue;
      }
      const statusCode = result.reason?.statusCode;
      if (statusCode === 404 || statusCode === 410) {
        const { error } = await admin.from("push_subscriptions").delete().eq("endpoint", subscriptions[index].endpoint);
        if (error) console.error("Could not remove an expired push subscription:", error.message);
      } else {
        console.error("Push delivery failed with status:", statusCode ?? "unknown");
      }
      failed++;
    }

    return jsonResponse({ sent, failed }, 200, headers);
  } catch (error) {
    console.error("Evening push notification failed:", error);
    return jsonResponse({ error: "Push-Nachricht konnte nicht gesendet werden." }, 500, headers);
  }
});
