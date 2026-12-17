import { createClient } from "@supabase/supabase-js";
import { seed, demos } from "./settings.mjs";
const {
  SUPABASE_URL: url,
  SUPABASE_SERVICE_ROLE_KEY: key,
  SUPABASE_ANON_KEY: anon,
  ADMIN_UUID: admin,
  PAYSTACK_SECRET_KEY: pay,
} = process.env;
export const db =
  url && key
    ? createClient(url, key, { auth: { persistSession: false } })
    : null;
export const enabled = !!(
  process.env.ENABLE_PAID_ADVERTS === "true" &&
  db &&
  anon &&
  admin
);
export const test = !!(
  enabled &&
  pay?.startsWith("sk_test_") &&
  process.env.SITE_URL
);
export function auth() {
  return createClient(url, anon, {
    auth: { persistSession: false, autoRefreshToken: false },
  }).auth;
}
export async function authorized(req) {
  if (!enabled || !req.cookies.session) return false;
  return (await auth().getUser(req.cookies.session)).data.user?.id === admin;
}
export async function run(query) {
  const { data, error } = await query;
  if (error) throw Error("Database unavailable");
  return data;
}
export const table = () => db.from("spotlight");
export const bucket = () => db.storage.from("adverts");
export async function config() {
  return (await run(table().select("info").eq("id", "settings").single())).info;
}
export function visible(a) {
  return (
    a.status === "approved" &&
    a.paid &&
    (a.sample || Date.parse(a.expires) > Date.now())
  );
}
async function sign(path) {
  return !path || path.startsWith("/")
    ? path
    : (await run(bucket().createSignedUrl(path, 3600))).signedUrl;
}
export async function load(page, req) {
  const manager = page === "admin" && (await authorized(req));
  let settings = enabled ? await config() : seed,
    ads = [];
  if (manager || page === "" || page === "businesses") {
    if (enabled) {
      let query = table()
        .select("*")
        .neq("id", "settings")
        .order("created", { ascending: false });
      if (!manager)
        query = query.eq("info->>status", "approved").eq("info->>paid", "true");
      const rows = await run(query);
      ads = await Promise.all(
        rows
          .filter((r) => manager || visible(r.info))
          .map(async ({ info: a, id, views, clicks, revision }) => {
            const { email, proof, reference, method, verified, ...safe } = a;
            return {
              ...safe,
              id,
              ...(manager
                ? {
                    email: email || "",
                    method: method || "Sample",
                    verified: !!verified,
                    proof: (await sign(proof)) || "",
                    views,
                    clicks,
                    revision,
                  }
                : {}),
              photo: await sign(a.photo),
              second: (await sign(a.second)) || "",
            };
          }),
      );
    } else ads = demos;
  }
  settings.team = await Promise.all(
    settings.team.map(async (m) => ({ ...m, photo: await sign(m.photo) })),
  );
  return { manager, ads, settings, enabled, test };
}
