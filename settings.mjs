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
  "Other Services",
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
const cover = (icon, a, b) =>
  "data:image/svg+xml," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 620 400"><linearGradient id="g" x2="1" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient><path fill="url(#g)" d="M0 0h620v400H0z"/><text x="310" y="255" font-size="160" text-anchor="middle">${icon}</text></svg>`,
  );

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

const colours = [
  ["#ffd9a0", "#f08a3c"],
  ["#e6d4ff", "#8a4fd0"],
  ["#ffd3e4", "#d9568c"],
  ["#cfe3ff", "#4b7fd6"],
  ["#c8f1ea", "#2f9e8f"],
  ["#fff0b8", "#e0a800"],
  ["#d9dcff", "#5b5fc7"],
  ["#dcefc8", "#5f9e3f"],
];
const more = [
  ["Mama Tee Kitchen", 0, "Jollof rice, fried rice and grilled chicken.", 1800, "🍛"],
  ["Chill Cup", 0, "Smoothies, zobo and fresh fruit drinks.", 800, "🥤"],
  ["Crumb Corner", 0, "Cakes, small chops and pastries made to order.", 1500, "🧁"],
  ["Sole Street", 1, "Sneakers, sandals and corporate shoes.", 9000, "👟"],
  ["Tote & Thread", 1, "Handbags, tote bags and backpacks.", 4500, "👜"],
  ["Sharp Lines Barbers", 2, "Haircuts, line ups and beard trims.", 1500, "💈"],
  ["Polished by Ife", 2, "Manicures, pedicures and simple nail art.", 3500, "💅"],
  ["ScreenCare", 3, "Phone screen and battery replacement.", 6000, "📱"],
  ["Byte Fix", 3, "Laptop repairs and software setup.", 5000, "💻"],
  ["Crisp Press", 4, "Ironing and folding for shirts and suits.", 500, "👔"],
  ["Suds Express", 4, "Same week washing for bedding and towels.", 2500, "🧺"],
  ["PagePrint Hub", 5, "Project printing, photocopies and spiral binding.", 150, "🖨️"],
  ["Desk Supplies Co", 5, "Notebooks, pens, calculators and lab coats.", 300, "✏️"],
  ["CodeCoach", 6, "Beginner programming and web design lessons.", 3000, "⌨️"],
  ["Ace Tutors", 6, "Revision classes for first year courses.", 2500, "📚"],
  ["Gift Nook", 7, "Gift boxes, souvenirs and surprise packages.", 3000, "🎁"],
  ["Stitch Point", 7, "Clothing alterations and quick repairs.", 1000, "🧵"],
].map(([name, c, description, cost, icon], i) => ({
  id: "sample" + (i + 8),
  name,
  category: categories[c],
  photo: cover(icon, ...colours[c]),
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
export const demos = [...first, ...more];
