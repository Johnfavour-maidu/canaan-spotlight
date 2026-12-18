import { logo, john } from "../../assets.mjs";

const files = { logo, john };
export default function handler(req, res) {
  const data = files[req.query.n];
  if (!data) return res.status(404).end();
  res.setHeader("Content-Type", "image/webp");
  res.setHeader("Cache-Control", "public, max-age=86400, s-maxage=604800, stale-while-revalidate=604800");
  res.send(Buffer.from(data, "base64"));
}
