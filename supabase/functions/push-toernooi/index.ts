// Supabase Edge Function: verstuurt de toernooi-meldingen (jouw wedstrijd staat klaar / laatste kans / nieuwe week) via Firebase Cloud Messaging.
// Roept yippo_bracket_players_to_notify() aan (zie bracket.sql). Wordt door een schema aangeroepen om 08:00 en 18:00 Europe/Amsterdam (zie push-toernooi.md).
// Geheimen (Supabase -> Edge Functions -> Secrets): FCM_SERVICE_ACCOUNT = de hele JSON van het Firebase-servicesleutelbestand.
// SUPABASE_URL en SUPABASE_SERVICE_ROLE_KEY zijn er al automatisch.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
const sa = JSON.parse(Deno.env.get("FCM_SERVICE_ACCOUNT") || "{}");


const RN: Record<string, string[]> = {   // ronde 1, 2, 3
  nl: ["kwartfinale", "halve finale", "finale"],
  en: ["quarter-final", "semi-final", "final"],
  es: ["cuartos de final", "semifinal", "final"],
};
type Msg = { title: string; body: string };
const TEXT: Record<string, Record<string, (a: string, b: string) => Msg>> = {
  nl: {
    ready: (r, o) => ({ title: `🏆 Jouw ${r} staat klaar`, body: `Jij tegen ${o}. Je hebt tot 23:59.` }),
    last: (r) => ({ title: `⏰ Laatste kans`, body: `Speel je ${r} vandaag nog, anders wint je tegenstander.` }),
    week: () => ({ title: `🏆 Nieuwe toernooiweek`, body: `Speel de kwalificatie: de beste 8 gaan door naar de kwartfinale.` }),
  },
  en: {
    ready: (r, o) => ({ title: `🏆 Your ${r} is ready`, body: `You vs ${o}. You have until 23:59.` }),
    last: (r) => ({ title: `⏰ Last chance`, body: `Play your ${r} today, or your opponent wins.` }),
    week: () => ({ title: `🏆 New tournament week`, body: `Play the qualifier: the best 8 go through to the quarter-finals.` }),
  },
  es: {
    ready: (r, o) => ({ title: `🏆 Tu ${r} está lista`, body: `Tú contra ${o}. Tienes hasta las 23:59.` }),
    last: (r) => ({ title: `⏰ Última oportunidad`, body: `Juega tu ${r} hoy o ganará tu rival.` }),
    week: () => ({ title: `🏆 Nueva semana de torneo`, body: `Juega la clasificación: los 8 mejores pasan a cuartos.` }),
  },
};

const b64url = (b: ArrayBuffer | string) =>
  btoa(typeof b === "string" ? b : String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");

async function accessToken(): Promise<string> {
  const now = Math.floor(Date.now() / 1000);
  const head = b64url(JSON.stringify({ alg: "RS256", typ: "JWT" }));
  const claim = b64url(JSON.stringify({
    iss: sa.client_email, scope: "https://www.googleapis.com/auth/firebase.messaging",
    aud: "https://oauth2.googleapis.com/token", iat: now, exp: now + 3600,
  }));
  const pem = String(sa.private_key).replace(/-----[^-]+-----/g, "").replace(/\s+/g, "");
  const key = await crypto.subtle.importKey("pkcs8", Uint8Array.from(atob(pem), (c) => c.charCodeAt(0)),
    { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("RSASSA-PKCS1-v1_5", key, new TextEncoder().encode(`${head}.${claim}`));
  const r = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer", assertion: `${head}.${claim}.${b64url(sig)}` }),
  });
  return (await r.json()).access_token;
}

// Alleen op 08:00 (ochtend) en 18:00 (laatste kans) Nederlandse tijd; nooit 's nachts
function slot(): { hour: number; monday: boolean } {
  const d = new Date();
  const hour = Number(new Intl.DateTimeFormat("en-GB", { hour: "numeric", hour12: false, timeZone: "Europe/Amsterdam" }).format(d));
  const wd = new Intl.DateTimeFormat("en-GB", { weekday: "short", timeZone: "Europe/Amsterdam" }).format(d);
  return { hour, monday: wd === "Mon" };
}

async function send(token: string, d: { token: string }, m: Msg): Promise<boolean> {
  const r = await fetch(`https://fcm.googleapis.com/v1/projects/${sa.project_id}/messages:send`, {
    method: "POST", headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify({ message: { token: d.token, notification: m, android: { priority: "normal", notification: { channel_id: "tournament" } }, data: { type: "tournament" } } }),
  });
  if (r.status === 404 || r.status === 400) await sb.from("yippo_devices").delete().eq("token", d.token);   // telefoon bestaat niet meer
  return r.ok;
}

Deno.serve(async (req) => {
  if (!sa.client_email) return new Response("FCM_SERVICE_ACCOUNT ontbreekt", { status: 500 });
  const { hour, monday } = slot();
  // ?force=morning|evening|week om te testen (alleen met de service-sleutel in de Authorization-header, dus niet door spelers)
  const isService = req.headers.get("Authorization") === `Bearer ${Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")}`;
  const force = isService ? new URL(req.url).searchParams.get("force") : null;   // de publieke anon-sleutel mag dit niet
  const mode = force || (hour === 8 ? (monday ? "week" : "morning") : hour === 18 ? "evening" : "");
  if (!mode) return new Response("geen meldmoment");
  if (!force && (hour >= 22 || hour < 8)) return new Response("stille uren");
  let token: string | null = null;
  let sent = 0;
  if (mode === "week") {
    const { data: devices } = await sb.from("yippo_devices").select("*").limit(5000);
    for (const d of devices || []) {
      token = token || await accessToken();
      if (await send(token, d, (TEXT[d.lang] || TEXT.nl).week("", ""))) sent++;
    }
    return new Response(`nieuwe week verstuurd: ${sent}`);
  }
  const { data: todo, error } = await sb.rpc("yippo_bracket_players_to_notify");
  if (error) return new Response(error.message, { status: 500 });
  const list = (todo || []) as { player_id: string; round: number; opponent: string }[];
  if (!list.length) return new Response("niemand te melden");
  const { data: devices } = await sb.from("yippo_devices").select("*").in("player_id", list.map((x) => x.player_id)).limit(5000);
  const byPlayer = new Map(list.map((x) => [x.player_id, x]));
  for (const d of devices || []) {
    const x = byPlayer.get(d.player_id);
    if (!x) continue;
    const lang = TEXT[d.lang] ? d.lang : "nl";
    const r = (RN[lang] || RN.nl)[Math.max(0, Math.min(2, x.round - 1))];
    token = token || await accessToken();
    const m = mode === "morning" ? TEXT[lang].ready(r, x.opponent || "?") : TEXT[lang].last(r, "");
    if (await send(token, d, m)) sent++;
  }
  return new Response(`${mode} verstuurd: ${sent}`);
});
