import { niches, newAds } from "./catalogue.mjs";
export const phone = "09079165100",
  chat = "https://wa.me/2349079165100",
  community = "https://chat.whatsapp.com/IxlLZxJjmunDMSXK8ePWwT",
  email = "admin@canaanspotlight.com";
export const categories = [
  "Food and Drinks",
  "Fashion",
  "Beauty and Hair",
  "Phones and Gadgets",
  "Laundry",
  "Printing and Stationery",
  "Tutoring",
  "Photography",
  ...niches.map((n) => n[0]),
];
export const seed = {
  categories,
  bank: "",
  team: ["Ada Nori", "Tobi Ade", "Zina Kalu", "Emeka Obi"].map((name, i) => ({
    name,
    role: [
      "Founder",
      "Business partnerships",
      "Community manager",
      "Advert reviews",
    ][i],
    photo: "/avatar" + i + ".svg",
    sample: true,
  })),
};
const first = [
  "Bun & Bliss",
  "Thread Avenue",
  "Glow & Coils",
  "Pulse Gadgets",
  "FreshFold",
  "InkNest",
  "Study Sprout",
  "Frame Yard",
].map((name, i) => ({
  id: "sample" + i,
  name,
  category: categories[i],
  photo: "/" + (i + 1) + ".webp",
  description: [
    "Grilled burgers, crispy fries and cold drinks for lunch breaks.",
    "Casual shirts, campus outfits and accessories.",
    "Braiding, styling and natural hair care by appointment.",
    "Headphones, charging cables and phone accessories.",
    "Laundry pickup, washing and pressing.",
    "Colour printing, binding and stationery supplies.",
    "Small group maths tutorials and revision sessions.",
    "Portraits and graduation photography.",
  ][i],
  price:
    "From ₦" +
    [2500, 5000, 4000, 3000, 1500, 100, 2000, 8000][i].toLocaleString("en-US"),
  location: ["Canaanland", "Ota", "Canaanland", "Ota"][i % 4],
  hours: "Mon to Sat, 9am to 6pm",
  phone: "00000000000",
  sample: true,
  featured: i < 4,
  status: "approved",
  paid: true,
}));

const more = [
  [
    "Mama Tee Kitchen",
    0,
    "Jollof rice, fried rice and grilled chicken.",
    1800,
    "🍛",
  ],
  ["Chill Cup", 0, "Smoothies, zobo and fresh fruit drinks.", 800, "🥤"],
  [
    "Crumb Corner",
    0,
    "Cakes, small chops and pastries made to order.",
    1500,
    "🧁",
  ],
  ["Sole Street", 1, "Sneakers, sandals and corporate shoes.", 9000, "👟"],
  ["Tote & Thread", 1, "Handbags, tote bags and backpacks.", 4500, "👜"],
  ["Sharp Lines Barbers", 2, "Haircuts, line ups and beard trims.", 1500, "💈"],
  [
    "Polished by Ife",
    2,
    "Manicures, pedicures and simple nail art.",
    3500,
    "💅",
  ],
  ["ScreenCare", 3, "Phone screen and battery replacement.", 6000, "📱"],
  ["Byte Fix", 3, "Laptop repairs and software setup.", 5000, "💻"],
  ["Crisp Press", 4, "Ironing and folding for shirts and suits.", 500, "👔"],
  ["Suds Express", 4, "Same week washing for bedding and towels.", 2500, "🧺"],
  [
    "PagePrint Hub",
    5,
    "Project printing, photocopies and spiral binding.",
    150,
    "🖨️",
  ],
  [
    "Desk Supplies Co",
    5,
    "Notebooks, pens, calculators and lab coats.",
    300,
    "✏️",
  ],
  ["CodeCoach", 6, "Beginner programming and web design lessons.", 3000, "⌨️"],
  ["Ace Tutors", 6, "Revision classes for first year courses.", 2500, "📚"],
  ["Gift Nook", 24, "Gift boxes, souvenirs and surprise packages.", 3000, "🎁"],
  ["Stitch Point", 1, "Clothing alterations and quick repairs.", 1000, "🧵"],
  ["Lens Loft", 7, "Graduation portraits and group photographs.", 5500],
  ["Campus Aperture", 7, "Event photography and headshots.", 6000],
  ["Focus Studio", 7, "Product photography for campus businesses.", 7000],
].map(([name, c, description, cost], i) => ({
  id: "sample" + (i + 8),
  name,
  category: categories[c],
  photo: first[c]?.photo || first[0].photo,
  description,
  price: "From ₦" + cost.toLocaleString("en-US"),
  location: i % 2 ? "Ota" : "Canaanland",
  hours: "Mon to Sat, 9am to 6pm",
  phone: "00000000000",
  sample: true,
  featured: false,
  status: "approved",
  paid: true,
}));
export const demos = [
  ...first,
  ...more.map((a, i) => ({
    ...a,
    photo:
      i === 15
        ? "/market/17.webp"
        : i < 8
          ? "/market/" + [22, 22, 1, 3, 4, 7, 8, 12][i] + ".webp"
          : "/" + (categories.indexOf(a.category) + 1) + ".webp",
  })),
  ...newAds,
];
