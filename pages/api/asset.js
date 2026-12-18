import { logo, john } from "../../assets.mjs";

const files = { logo: [logo, "image/png"], john: [john, "image/webp"] };
export default function handler(req, res) {
  const file = files[req.query.n];
  if (!file) return res.status(404).end();
  res.setHeader("Content-Type", file[1]);
  res.setHeader("Cache-Control", "public, max-age=86400, s-maxage=604800, stale-while-revalidate=604800");
  res.send(Buffer.from(file[0], "base64"));
}
