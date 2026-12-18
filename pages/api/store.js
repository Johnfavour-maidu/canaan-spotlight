import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import {
  Utensils,
  Shirt,
  Scissors,
  Smartphone,
  WashingMachine,
  Printer,
  GraduationCap,
  Camera,
  CakeSlice,
  SprayCan,
  Footprints,
  ShoppingBag,
  Watch,
  Sparkles,
  Brush,
  PenTool,
  Code,
  Wrench,
  Mouse,
  BookOpen,
  Truck,
  Gift,
  PartyPopper,
  Dumbbell,
  BedDouble,
  ShoppingBasket,
  Music,
  Video,
  Palette,
  Laptop,
  Gem,
  Store,
} from "lucide-react";
import { demos } from "../../settings.mjs";
import { rng } from "../../shared.mjs";

const icons = {
  "Food and Drinks": Utensils,
  Fashion: Shirt,
  "Beauty and Hair": Scissors,
  "Phones and Gadgets": Smartphone,
  Laundry: WashingMachine,
  "Printing and Stationery": Printer,
  Tutoring: GraduationCap,
  Photography: Camera,
  "Cakes & Pastries": CakeSlice,
  "Perfumes & Fragrances": SprayCan,
  "Shoes & Sneakers": Footprints,
  "Bags & Accessories": ShoppingBag,
  "Jewellery & Watches": Watch,
  "Skincare & Cosmetics": Sparkles,
  "Barbing Services": Scissors,
  "Nail Technicians": Brush,
  "Printing & Photocopying": Printer,
  "Graphic Design": PenTool,
  "Web & App Development": Code,
  "Phone & Laptop Repairs": Wrench,
  "Computer Accessories": Mouse,
  "Books & Stationery": BookOpen,
  "Tutoring & Lessons": GraduationCap,
  "Delivery & Errands": Truck,
  "Gifts & Surprises": Gift,
  "Event Planning & Decoration": PartyPopper,
  "Fitness & Wellness": Dumbbell,
  "Room & Hostel Essentials": BedDouble,
  "Thrift & Pre-loved Items": Shirt,
  "Groceries & Provisions": ShoppingBasket,
  "Music & Entertainment": Music,
  "Video Editing & Content Creation": Video,
};
// wall, trim, awning a, awning b, sign, sky
const palettes = [
  ["#f6e7c8", "#d9b878", "#fdb402", "#ffffff", "#101c35", "#cfe6ff"],
  ["#e9f0fb", "#b4c7e6", "#2b5fb4", "#ffffff", "#10294f", "#ffe9c2"],
  ["#fbe3e1", "#e3aaa4", "#c8433d", "#fff4ee", "#4a1514", "#d9ecff"],
  ["#e2f3e8", "#a2cfb2", "#1f8a5b", "#ffffff", "#0d3b2a", "#fff0d0"],
  ["#efe5fa", "#c3acea", "#6d3fc0", "#ffffff", "#2a1650", "#ffe3ef"],
  ["#fff0d6", "#f0bb62", "#e8710a", "#ffffff", "#3d1d03", "#d5eaff"],
  ["#e3f4f6", "#97ccd3", "#0f8b99", "#ffffff", "#073d44", "#fde6d3"],
  ["#f5e1ec", "#e0a0c0", "#cc3f86", "#fff5fa", "#4b1331", "#dff0ff"],
  ["#ececec", "#b8b8b8", "#222b3f", "#fdb402", "#222b3f", "#fff1d0"],
  ["#e9efdc", "#b5ca86", "#5f7f1c", "#ffffff", "#27360a", "#fff1d6"],
  ["#f9ebe0", "#e0b693", "#9a4f1c", "#fff7ee", "#35190a", "#d8ecff"],
  ["#e0e8f4", "#a2b4d2", "#101c35", "#fdb402", "#101c35", "#ffe9c8"],
];
const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const dark = (hex) => {
  const n = parseInt(hex.slice(1), 16);
  return ((n >> 16) * 299 + ((n >> 8) & 255) * 587 + (n & 255) * 114) / 1000 < 140;
};
function icon(Icon, x, y, size, color, width = 1.6, opacity = 1) {
  const svg = renderToStaticMarkup(createElement(Icon, { size, color, strokeWidth: width }));
  return `<g transform="translate(${x} ${y})" opacity="${opacity}">${svg}</g>`;
}
function plant(x, y, s = 1) {
  return `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-22 0 L22 0 L16 -34 L-16 -34Z" fill="#b2603a"/><rect x="-24" y="-40" width="48" height="8" rx="3" fill="#c97a4f"/><circle cx="-14" cy="-58" r="17" fill="#2f8f4e"/><circle cx="12" cy="-62" r="19" fill="#3aa05d"/><circle cx="0" cy="-76" r="16" fill="#46b36b"/></g>`;
}
function front(a) {
  const r = rng("front" + a.id),
    p = palettes[Math.floor(r() * palettes.length)],
    [wall, trim, aw1, aw2, signC] = p,
    night = r() < 0.25,
    layout = Math.floor(r() * 3),
    awning = Math.floor(r() * 3),
    shape = Math.floor(r() * 3),
    font = ["Georgia,serif", "Trebuchet MS,Arial,sans-serif", "Verdana,Arial,sans-serif"][Math.floor(r() * 3)],
    Icon = icons[a.category] || Store,
    sky = night ? ["#0f1b3d", "#46427f"] : [p[5], "#ffffff"],
    ground = night ? "#2c3148" : "#d8d4cb",
    name = a.name,
    sw = Math.min(560, Math.max(250, name.length * 24 + 90)),
    fs = Math.min(40, (sw - 56) / (name.length * 0.56)),
    signText = dark(signC) ? "#ffffff" : "#101c35";
  let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 520" width="800" height="520"><defs><linearGradient id="sk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sky[0]}"/><stop offset="1" stop-color="${sky[1]}"/></linearGradient><linearGradient id="gl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${night ? "#ffe9a8" : "#f7fbff"}"/><stop offset="1" stop-color="${night ? "#ffc861" : "#bcd6ea"}"/></linearGradient><linearGradient id="sh" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".28"/><stop offset="1" stop-color="#000" stop-opacity="0"/></linearGradient></defs><rect width="800" height="520" fill="url(#sk)"/>`;
  if (night) for (let i = 0; i < 26; i++) s += `<circle cx="${r() * 800}" cy="${r() * 80}" r="${0.8 + r() * 1.4}" fill="#fff" opacity=".8"/>`;
  else {
    s += `<circle cx="${80 + r() * 640}" cy="52" r="26" fill="#ffd45e" opacity=".9"/>`;
    for (let i = 0; i < 2; i++) {
      const cx = 80 + r() * 640;
      s += `<g fill="#fff" opacity=".85"><circle cx="${cx}" cy="40" r="16"/><circle cx="${cx + 20}" cy="36" r="20"/><circle cx="${cx + 42}" cy="42" r="14"/></g>`;
    }
  }
  for (let i = 0; i < 6; i++) {
    const h = 120 + r() * 150;
    s += `<rect x="${i * 140 - 20}" y="${430 - h}" width="${100 + r() * 40}" height="${h}" fill="${night ? "#242a4d" : "#b9c6d8"}" opacity=".55"/>`;
  }
  s += `<rect y="430" width="800" height="90" fill="${ground}"/><rect y="430" width="800" height="8" fill="#000" opacity=".1"/>`;
  for (let i = 0; i < 9; i++) s += `<rect x="${i * 100 + 20}" y="470" width="60" height="4" rx="2" fill="#000" opacity=".07"/>`;
  s += `<rect x="60" y="100" width="680" height="330" fill="${wall}"/><rect x="60" y="100" width="680" height="330" fill="url(#sh)" opacity=".3"/><rect x="48" y="86" width="704" height="26" rx="4" fill="${trim}"/><rect x="48" y="108" width="704" height="5" fill="#000" opacity=".12"/>`;
  if (r() < 0.45) {
    s += `<path d="M70 124 Q ${400} 168 730 124" fill="none" stroke="#333" stroke-width="2" opacity=".5"/>`;
    for (let i = 0; i <= 14; i++) {
      const x = 70 + i * 47.1, y = 124 + 33 * Math.sin((i / 14) * Math.PI);
      s += `<circle cx="${x}" cy="${y + 4}" r="5" fill="${["#ffd45e", "#ff8a65", "#7ad7f0", "#fff"][i % 4]}" ${night ? "" : 'opacity=".9"'}/>`;
    }
  }
  const sx = 400 - sw / 2;
  s += `<g><rect x="${sx + 4}" y="${134}" width="${sw}" height="64" rx="${shape === 1 ? 32 : 10}" fill="#000" opacity=".18"/>`;
  s += shape === 2
    ? `<path d="M${sx} 198 L${sx} 160 Q${sx} 128 ${sx + 36} 128 L${sx + sw - 36} 128 Q${sx + sw} 128 ${sx + sw} 160 L${sx + sw} 198Z" fill="${signC}"/>`
    : `<rect x="${sx}" y="130" width="${sw}" height="64" rx="${shape === 1 ? 32 : 10}" fill="${signC}"/>`;
  s += `<rect x="${sx + 8}" y="${shape === 2 ? 138 : 138}" width="${sw - 16}" height="${shape === 2 ? 52 : 48}" rx="${shape === 1 ? 24 : 6}" fill="none" stroke="${signText}" stroke-width="1.5" opacity=".35"/><text x="400" y="${shape === 2 ? 174 : 170}" font-family="${font}" font-size="${fs.toFixed(1)}" font-weight="700" text-anchor="middle" fill="${signText}">${esc(name)}</text></g>`;
  const n = 10, w = 640 / n;
  for (let i = 0; i < n; i++) {
    const c = i % 2 ? aw2 : aw1, x = 80 + i * w;
    s += `<rect x="${x}" y="204" width="${w}" height="40" fill="${c}"/>`;
    if (awning === 0) s += `<path d="M${x} 244 a${w / 2} ${w / 2} 0 0 0 ${w} 0Z" fill="${c}"/>`;
    else if (awning === 1) s += `<path d="M${x} 244 L${x + w / 2} 262 L${x + w} 244Z" fill="${c}"/>`;
    else s += `<rect x="${x}" y="244" width="${w}" height="8" fill="${c}"/>`;
  }
  s += `<rect x="72" y="198" width="656" height="8" rx="3" fill="${aw1}"/><rect x="72" y="198" width="656" height="8" fill="#000" opacity=".12"/><rect x="80" y="266" width="640" height="22" fill="url(#sh)" opacity=".5"/>`;
  const doorX = [100, 350, 600][layout],
    wins = layout === 0 ? [[225, 230], [475, 225]] : layout === 1 ? [[100, 220], [480, 220]] : [[100, 225], [345, 225]];
  const win = (x, w2, k) => {
    let g = `<rect x="${x}" y="292" width="${w2}" height="124" rx="6" fill="${trim}"/><rect x="${x + 8}" y="300" width="${w2 - 16}" height="108" rx="3" fill="url(#gl)"/>`;
    g += icon(Icon, x + w2 / 2 - 28, 316, 56, aw1 === "#222b3f" ? "#222b3f" : aw1, 1.5, night ? 0.95 : 0.85);
    g += `<rect x="${x + 8}" y="376" width="${w2 - 16}" height="5" fill="${trim}"/>`;
    for (let i = 0; i < 5; i++) {
      const bx = x + 20 + i * ((w2 - 56) / 4), hh = 10 + r() * 16;
      g += `<rect x="${bx}" y="${376 - hh}" width="20" height="${hh}" rx="3" fill="${[aw1, aw2, signC, "#ffd45e", "#7ad7f0"][Math.floor(r() * 5)]}" opacity=".85"/>`;
    }
    g += `<path d="M${x + 14} 304 L${x + 60} 304 L${x + 14} 350Z" fill="#fff" opacity=".28"/>`;
    return g;
  };
  wins.forEach(([x, w2], k) => (s += win(x, w2, k)));
  s += `<rect x="${doorX}" y="270" width="100" height="160" rx="5" fill="${trim}"/><rect x="${doorX + 10}" y="280" width="80" height="150" fill="${signC}" opacity=".92"/><rect x="${doorX + 18}" y="288" width="64" height="86" rx="3" fill="url(#gl)"/><circle cx="${doorX + 78}" cy="380" r="4.5" fill="#ffd45e"/><rect x="${doorX + 26}" y="322" width="48" height="20" rx="4" fill="#fff" opacity=".95"/><text x="${doorX + 50}" y="336" font-family="Arial,sans-serif" font-size="12" font-weight="700" text-anchor="middle" fill="#0d6b3a">OPEN</text>`;
  if (r() < 0.55) s += plant(layout === 0 ? 215 : 90, 432);
  if (r() < 0.55) s += plant(layout === 2 ? 585 : 712, 432, 0.9);
  if (r() < 0.5) {
    const lx = r() < 0.5 ? 28 : 772;
    s += `<rect x="${lx - 3}" y="250" width="6" height="182" fill="#2a2f3f"/><circle cx="${lx}" cy="246" r="13" fill="${night ? "#ffe9a8" : "#fff"}"/><circle cx="${lx}" cy="246" r="26" fill="#ffe9a8" opacity="${night ? 0.35 : 0.1}"/>`;
  }
  if (r() < 0.5) {
    const bx = r() < 0.5 ? 150 : 650;
    s += `<g transform="translate(${bx} 436)"><path d="M-26 70 L0 0 L26 70Z" fill="#7a5a3a" opacity=".0"/><path d="M-30 52 L-12 0 L12 0 L30 52Z" fill="#fff" stroke="${signC}" stroke-width="4"/>${icon(Icon, -13, 14, 26, signC, 2)}</g>`;
  }
  return s + "</svg>";
}
function inside(a) {
  const r = rng("inside" + a.id),
    p = palettes[Math.floor(r() * palettes.length)],
    Icon = icons[a.category] || Store,
    wall = p[0], tone = p[2], signC = p[4],
    colours = [p[2], p[4], "#ffd45e", "#e46a6a", "#4aa3df", "#46b36b"];
  let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 520" width="800" height="520"><defs><linearGradient id="fl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c79a62"/><stop offset="1" stop-color="#a97b46"/></linearGradient><radialGradient id="lg" cx=".5" cy="0" r="1"><stop offset="0" stop-color="#fff3b8" stop-opacity=".9"/><stop offset="1" stop-color="#fff3b8" stop-opacity="0"/></radialGradient></defs><rect width="800" height="520" fill="${wall}"/><rect y="400" width="800" height="120" fill="url(#fl)"/>`;
  for (let i = 0; i < 10; i++) s += `<rect x="${i * 80}" y="400" width="2" height="120" fill="#000" opacity=".08"/>`;
  for (let k = 0; k < 3; k++) {
    const x = 50 + k * 240;
    s += `<rect x="${x}" y="110" width="220" height="270" rx="6" fill="#00000012"/><rect x="${x + 6}" y="116" width="208" height="258" rx="4" fill="#fffdf6" opacity=".7"/>`;
    for (let row = 0; row < 3; row++) {
      const y = 190 + row * 88;
      s += `<rect x="${x + 6}" y="${y}" width="208" height="8" fill="${p[1]}"/>`;
      for (let c = 0; c < 3; c++) {
        const col = colours[Math.floor(r() * colours.length)], ix = x + 18 + c * 66;
        s += `<rect x="${ix}" y="${y - 54}" width="54" height="54" rx="9" fill="${col}"/>` + icon(Icon, ix + 13, y - 41, 28, "#ffffff", 1.8, 0.95);
      }
    }
  }
  for (let i = 0; i < 3; i++) {
    const x = 160 + i * 240 + (r() * 40 - 20);
    s += `<rect x="${x}" y="0" width="3" height="${40 + r() * 20}" fill="#333"/><path d="M${x - 24} 78 Q${x + 1} 52 ${x + 26} 78Z" fill="${signC}"/><ellipse cx="${x + 1}" cy="120" rx="64" ry="48" fill="url(#lg)"/>`;
  }
  s += `<rect x="40" y="396" width="720" height="86" rx="10" fill="${signC}"/><rect x="40" y="388" width="720" height="14" rx="6" fill="${tone}"/>`;
  s += `<rect x="520" y="414" width="212" height="52" rx="8" fill="#fff" opacity=".95"/><text x="626" y="438" font-family="Trebuchet MS,Arial,sans-serif" font-size="15" font-weight="700" text-anchor="middle" fill="${signC}">${esc(a.name.length > 22 ? a.name.slice(0, 21) + "…" : a.name)}</text><text x="626" y="457" font-family="Arial,sans-serif" font-size="13" text-anchor="middle" fill="#555">${esc(a.price)}</text>`;
  s += icon(Icon, 70, 410, 44, "#ffffff", 1.6, 0.9);
  return s + "</svg>";
}
export default function handler(req, res) {
  const a = demos.find((x) => x.id === String(req.query.id || ""));
  if (!a) return res.status(404).end("Not found");
  res.setHeader("Content-Type", "image/svg+xml");
  res.setHeader("Cache-Control", "public, max-age=3600, s-maxage=86400");
  res.status(200).send(req.query.view === "inside" ? inside(a) : front(a));
}
