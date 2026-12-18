export const plans = [
  {
    id: "starter",
    name: "Starter",
    price: 1000,
    tag: "Get noticed",
    blurb: "A simple listing so students and staff can find you.",
    perks: [
      "30 days online",
      "1 photo",
      "Listed in your category",
      "Call and WhatsApp buttons",
      "Customer reviews and ratings",
    ],
  },
  {
    id: "standard",
    name: "Standard",
    price: 2500,
    tag: "Most popular",
    popular: true,
    blurb: "More photos and a better position, so more people see you.",
    perks: [
      "Everything in Starter",
      "Up to 5 gallery photos",
      "Top of your category",
      "Featured badge on your listing",
      "1 announcement in our WhatsApp community",
    ],
  },
  {
    id: "premium",
    name: "Premium",
    price: 5000,
    tag: "Best exposure",
    blurb: "The widest reach across the whole website.",
    perks: [
      "Everything in Standard",
      "Up to 10 gallery photos",
      "Home page featured spot",
      "Entered for Business of the Week",
      "3 announcements in our WhatsApp community",
    ],
  },
];
export const naira = (n) => "₦" + n.toLocaleString("en-US");

export const team = {
  lead: [
    { name: "Ezirim Daniel Chukwuebuka", role: "Project Coordinator" },
    { name: "Chiekweta Kosiso Angel", role: "Assistant Project Coordinator" },
    { name: "Edgal Blessing Aduragbemi", role: "Finance Officer" },
    { name: "John Favour", role: "Website and Technical Officer", photo: "/api/asset?n=john" },
  ],
  more: [
    { name: "Mariere Oghenetejiri", role: "Marketing and Publicity Officer" },
    { name: "Oni Oluwatobi", role: "Marketing and Publicity Officer" },
    { name: "Bunmi Akinola", role: "Marketing and Publicity Officer" },
    { name: "Olusoji Peculiar Fikeoluwa", role: "Content and Social Media Officer" },
    { name: "Oreoluwa Deborah Oguntade", role: "Content and Social Media Officer" },
    { name: "Ndikom Ngozi Eniola", role: "Sales and Client Relations Officer" },
    { name: "Ogunrinde Samuel", role: "Sales and Client Relations Officer" },
    { name: "Oginni Feyikemi Olamide", role: "Sales and Client Relations Officer" },
  ],
};

const hash = (s) => {
  let x = 2166136261;
  for (const c of String(s)) {
    x ^= c.charCodeAt(0);
    x = Math.imul(x, 16777619);
  }
  return x >>> 0;
};
export const rng = (seed) => {
  let a = hash(seed);
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

export function rating(a) {
  const r = rng("rating" + a.id),
    total = 8 + Math.floor(r() * 52),
    w = [1 + r() * 2, 2 + r() * 2, 6 + r() * 4, 22 + r() * 14, 28 + r() * 20],
    sum = w.reduce((s, x) => s + x, 0),
    counts = w.map((x) => Math.round((x / sum) * total));
  counts[4] += total - counts.reduce((s, x) => s + x, 0);
  const n = counts.reduce((s, x) => s + x, 0);
  const avg = counts.reduce((s, c, i) => s + c * (i + 1), 0) / n;
  return { avg: Math.round(avg * 10) / 10, total: n, counts };
}

const names = [
  "Ada O.",
  "Tobi A.",
  "Zina K.",
  "Emeka O.",
  "Chioma N.",
  "Seyi B.",
  "Damilola F.",
  "Ifeanyi U.",
  "Blessing E.",
  "Tunde R.",
  "Amaka C.",
  "Kelechi M.",
  "Funmi L.",
  "David P.",
  "Grace I.",
  "Samuel T.",
  "Hauwa Y.",
  "Joy A.",
];
const who = ["100 level", "200 level", "300 level", "400 level", "Staff member", "Postgraduate"];
const when = ["3 days ago", "1 week ago", "2 weeks ago", "3 weeks ago", "1 month ago"];
const service = new Set([
  "Beauty and Hair",
  "Phones and Gadgets",
  "Laundry",
  "Printing and Stationery",
  "Tutoring",
  "Photography",
  "Barbing Services",
  "Nail Technicians",
  "Printing & Photocopying",
  "Graphic Design",
  "Web & App Development",
  "Phone & Laptop Repairs",
  "Tutoring & Lessons",
  "Delivery & Errands",
  "Event Planning & Decoration",
  "Fitness & Wellness",
  "Music & Entertainment",
  "Video Editing & Content Creation",
]);
const said = {
  service: [
    "Professional and on time. I will book again.",
    "They explained everything clearly and the result was neat.",
    "Fair price for the quality of work, and very polite.",
    "Quick to reply and finished earlier than promised.",
    "Good experience from start to finish. I recommend them.",
    "Worth every naira. My friends are booking too.",
  ],
  goods: [
    "Good quality and exactly as described.",
    "Nicely packaged and very reasonably priced for students.",
    "Fast response and smooth ordering. Happy with it.",
    "Great value. I already ordered a second time.",
    "Friendly seller who was easy to reach.",
    "Fresh, tidy and well presented. Thank you!",
  ],
};
export function reviewsFor(a) {
  const r = rng("review" + a.id),
    pool = said[service.has(a.category) ? "service" : "goods"],
    start = Math.floor(r() * pool.length),
    stars = [5, 5, 4, 5, 4, 3];
  return Array.from({ length: 4 }, (_, i) => ({
    id: a.id + i,
    name: names[Math.floor(r() * names.length)],
    who: who[Math.floor(r() * who.length)],
    stars: stars[Math.floor(r() * stars.length)],
    text: pool[(start + i) % pool.length],
    when: when[i % when.length],
  }));
}

export function gallery(a) {
  const r = rng("gallery" + a.id);
  let other = 1 + Math.floor(r() * 24);
  const base = a.stock || a.photo;
  if (base === "/market/" + other + ".webp") other = (other % 24) + 1;
  return [
    { src: a.photo, label: "Storefront" },
    { src: a.photo + (a.photo.includes("?") ? "&" : "?") + "view=inside", label: "Inside the shop" },
    ...(a.stock ? [{ src: a.stock, label: "Products" }] : []),
    { src: "/market/" + other + ".webp", label: "More from campus" },
  ];
}

const delivery = new Set([
  "Food and Drinks",
  "Cakes & Pastries",
  "Groceries & Provisions",
  "Delivery & Errands",
  "Laundry",
  "Gifts & Surprises",
  "Perfumes & Fragrances",
  "Skincare & Cosmetics",
  "Printing and Stationery",
  "Printing & Photocopying",
  "Books & Stationery",
  "Room & Hostel Essentials",
  "Bags & Accessories",
]);
export const delivers = (a) => delivery.has(a.category);
export const cost = (a) => Number(String(a.price).replace(/[^0-9]/g, "")) || 0;
