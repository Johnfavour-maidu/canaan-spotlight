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
export const demos = [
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
  hours: "Mon – Sat, 9am – 6pm",
  phone: "00000000000",
  sample: true,
  featured: i < 4,
  status: "approved",
  paid: true,
}));
