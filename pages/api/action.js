import {
  enabled,
  test,
  authorized,
  run,
  table,
  db,
  bucket,
  auth,
  config as settings,
  visible,
} from "../../server";
import { randomUUID, createHash } from "node:crypto";
import { unlink } from "node:fs/promises";
import formidable from "formidable";
import sharp from "sharp";
import { z } from "zod";
export const config = { api: { bodyParser: false } };
const string = (n) => z.string().trim().min(1).max(n);
const business = z.object({
  name: string(80),
  description: string(800),
  location: string(140),
  hours: string(100),
  price: string(120),
  phone: z.string().regex(/^0[789][01]\d{8}$/),
  category: string(70),
});
const adminId = process.env.ADMIN_UUID;
function check(condition, message = "Invalid request") {
  if (!condition) throw new Error(message);
}
async function paystack(path, body) {
  const r = await fetch("https://api.paystack.co/transaction/" + path, {
    method: body ? "POST" : "GET",
    headers: {
      Authorization: "Bearer " + process.env.PAYSTACK_SECRET_KEY,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });
  const data = await r.json();
  check(r.ok && data.status, "Payment service unavailable");
  return data.data;
}
export default async function action(req, res) {
  res.setHeader("Cache-Control", "no-store");
  const files = [],
    added = [];
  let saved = false;
  const ok = (message, url) => res.json({ message, url });
  try {
    if (!enabled)
      return res
        .status(503)
        .json({
          message:
            "Online requests are awaiting setup. Please contact us on WhatsApp.",
        });
    const { chat, view, op } = req.query;
    check(!op || typeof op === "string");
    const ip =
      req.headers["x-vercel-forwarded-for"] || req.socket.remoteAddress;
    async function rate(group, max) {
      const k = createHash("sha256")
        .update(group + ip + process.env.SUPABASE_SERVICE_ROLE_KEY)
        .digest("hex");
      return (await run(db.rpc("throttle", { k }))) <= max;
    }
    if (chat || view) {
      const id = z
        .string()
        .uuid()
        .parse(chat || view);
      const { info: a } = await run(
        table().select("info").eq("id", id).single(),
      );
      check(visible(a));
      if (await rate((chat ? "chat" : "view") + id, 10))
        await run(db.rpc("count_hit", { target: id, wa: !!chat }));
      return chat
        ? res.redirect(302, "https://wa.me/234" + a.phone.slice(1))
        : res.end();
    }
    check(
      req.method === "POST" &&
        req.headers.origin &&
        new URL(req.headers.origin).host === req.headers.host &&
        req.headers["x-site"] === "spotlight",
    );
    if (!["login", "submit", "verify"].includes(op) && !(await authorized(req)))
      return res.status(401).json({ message: "Please sign in again." });
    if (!(await rate(op, ["login", "submit"].includes(op) ? 6 : 100)))
      return res
        .status(429)
        .json({ message: "Too many attempts. Please wait 15 minutes." });
    const form = formidable({
      maxFiles: 4,
      maxFileSize: 1500000,
      maxTotalFileSize: 4000000,
      maxFieldsSize: 24000,
      allowEmptyFiles: true,
      minFileSize: 0,
    });
    form.on("fileBegin", (_, file) => files.push(file));
    const [fields, uploads] = await form.parse(req);
    const f = Object.fromEntries(
      Object.entries(fields).map(([k, v]) => [k, v[0]]),
    );
    async function image(key, old) {
      const file = uploads[key]?.[0];
      if (!file?.size) return old || "";
      const img = sharp(file.filepath, { limitInputPixels: 20000000 });
      check(
        ["jpeg", "webp", "png"].includes((await img.metadata()).format),
        "Choose a JPEG, WebP or PNG image.",
      );
      const data = await img
        .rotate()
        .resize({
          width: 1400,
          height: 1400,
          fit: "inside",
          withoutEnlargement: true,
        })
        .webp({ quality: 82 })
        .toBuffer();
      const path = randomUUID() + ".webp";
      await run(bucket().upload(path, data, { contentType: "image/webp" }));
      added.push(path);
      return path;
    }
    if (op === "login" || op === "logout") {
      let token = "";
      if (op === "login") {
        const { data } = await auth().signInWithPassword({
          email: z.email().parse(f.email),
          password: string(256).parse(f.password),
        });
        check(data.user?.id === adminId, "Login failed");
        token = data.session.access_token;
      }
      res.setHeader(
        "Set-Cookie",
        "session=" +
          token +
          "; Path=/; HttpOnly; SameSite=Strict; Max-Age=" +
          (token ? 3300 : 0) +
          (process.env.NODE_ENV === "production" ? "; Secure" : ""),
      );
      return ok("Done", "/admin");
    }
    if (op === "verify") {
      check(test);
      const id = z.uuid().parse(f.reference);
      const result = await paystack("verify/" + id);
      check(
        result.status === "success" &&
          result.reference === id &&
          result.amount === 100000 &&
          result.currency === "NGN" &&
          result.domain === "test",
        "Payment could not be verified.",
      );
      const { info, revision } = await run(
        table().select("*").eq("id", id).single(),
      );
      check(
        info.method === "Paystack" &&
          info.email.toLowerCase() === result.customer.email.toLowerCase(),
      );
      await run(
        table()
          .update({ info: { ...info, verified: true }, revision: revision + 1 })
          .eq("id", id)
          .eq("revision", revision)
          .select()
          .single(),
      );
      return ok(
        "Test payment verified. No real money was collected. Your request awaits review.",
      );
    }
    const s = await settings();
    if (op === "submit") {
      const id = randomUUID(),
        method = z
          .enum(["Bank transfer", "Paystack", "Pay on contact"])
          .parse(f.method);
      check(method !== "Paystack" || test);
      check(method !== "Bank transfer" || s.bank);
      const a = {
        ...business.parse(f),
        email: z.email().max(180).parse(f.email),
        method,
        status: "pending",
        paid: false,
        featured: false,
      };
      check(s.categories.includes(a.category) && f.rules);
      a.photo = await image("photo");
      check(a.photo);
      a.second = await image("second");
      if (method === "Bank transfer") {
        a.proof = await image("proof");
        check(a.proof);
      }
      let url;
      if (method === "Paystack") {
        const result = await paystack("initialize", {
          reference: id,
          email: a.email,
          amount: 100000,
          currency: "NGN",
          callback_url: new URL("/advertise", process.env.SITE_URL).href,
        });
        url = result.authorization_url;
        check(new URL(url).origin === "https://checkout.paystack.com");
      }
      await run(table().insert({ id, info: a }));
      saved = true;
      return ok(
        "Request received. Payment pending. We will review your advert before publication.",
        url,
      );
    }
    if (op === "settings") {
      s.bank = z.string().trim().max(250).parse(f.bank);
      const cats = s.categories.map((_, i) => string(70).parse(f["cat" + i]));
      if (f.extra?.trim()) cats.push(string(70).parse(f.extra));
      check(
        new Set(cats.map((c) => c.toLowerCase())).size === cats.length,
        "Each category must be unique.",
      );
      for (let i = 0; i < 4; i++) {
        const m = s.team[i];
        m.name = string(80).parse(f["name" + i]);
        m.role = string(80).parse(f["role" + i]);
        m.sample = !!f["sample" + i];
        m.photo = await image("avatar" + i, m.photo);
      }
      await run(
        db.rpc("save_settings", { payload: { ...s, categories: cats } }),
      );
      saved = true;
      return ok("Saved", "/admin");
    }
    const id = string(50).parse(f.id);
    check(id !== "settings");
    const { info: a, revision } = await run(
      table().select("*").eq("id", id).single(),
    );
    check(
      String(revision) === f.revision,
      "This record changed. Refresh before editing.",
    );
    if (op === "remove") {
      await run(
        table()
          .delete()
          .eq("id", id)
          .eq("revision", revision)
          .select()
          .single(),
      );
      const paths = [a.photo, a.second, a.proof].filter(
        (p) => p && !p.startsWith("/"),
      );
      if (paths.length) await bucket().remove(paths);
    } else {
      check(op === "edit");
      const data = business.parse({
        ...f,
        phone: a.sample ? "08000000000" : f.phone,
      });
      check(s.categories.includes(data.category));
      Object.assign(a, data, {
        phone: a.sample ? "00000000000" : data.phone,
        featured: !!f.featured,
        status: z.enum(["pending", "approved", "rejected"]).parse(f.status),
        paid: !!f.paid,
      });
      if (!a.sample) {
        a.expires = f.expires
          ? new Date(f.expires + "T23:59:59+01:00").toISOString()
          : a.expires || null;
        if (a.status === "approved") {
          check(a.paid, "Confirm real payment first.");
          if (!a.expires)
            a.expires = new Date(Date.now() + 30 * 86400000).toISOString();
        }
      }
      a.photo = await image("photo", a.photo);
      a.second = await image("second", a.second);
      await run(
        table()
          .update({ info: a, revision: revision + 1 })
          .eq("id", id)
          .eq("revision", revision)
          .select()
          .single(),
      );
    }
    saved = true;
    return ok("Saved", "/admin");
  } catch (e) {
    return res
      .status(400)
      .json({
        message:
          e instanceof z.ZodError
            ? "Check " + e.issues[0].path.join(".") + " and try again."
            : /^(Login failed|Confirm real|Payment |Choose |This record|Each category)/.test(
                  e.message,
                )
              ? e.message
              : "Unable to save. Check your details and image sizes, or contact us.",
      });
  } finally {
    await Promise.allSettled(files.map((f) => unlink(f.filepath)));
    if (!saved && added.length) await bucket().remove(added);
  }
}
