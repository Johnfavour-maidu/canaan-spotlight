import Head from "next/head";
import { useState, useEffect } from "react";
import {
  Search,
  Megaphone,
  MapPin,
  ArrowRight,
  Menu,
  Utensils,
  Shirt,
  Scissors,
  Smartphone,
  WashingMachine,
  Printer,
  GraduationCap,
  LayoutGrid,
  ChevronDown,
  MessageCircle,
} from "lucide-react";
import { phone, chat, email, community } from "../settings.mjs";
import { load } from "../server";
import { Advert, Admin } from "../forms";
export async function getServerSideProps({ params, res, req, query }) {
  res.setHeader("Cache-Control", "private,no-store");
  const [page = "", id, extra] = params.path || [];
  if (
    extra ||
    !(page in routes) ||
    !Object.hasOwn(routes, page) ||
    (id && page !== "businesses")
  )
    return { notFound: true };
  const data = await load(page, req);
  if (id && !data.ads.some((a) => a.id === id)) return { notFound: true };
  return {
    props: {
      ...data,
      page,
      id: id || "",
      q: String(query.q || "").slice(0, 100),
      category: String(query.category || ""),
      reference: String(query.reference || ""),
    },
  };
}
const routes = {
  "": "Home",
  businesses: "Businesses",
  advertise: "Advertise",
  about: "About",
  contact: "Contact",
  privacy: "Privacy policy",
  terms: "Terms of use",
  rules: "Advertising rules",
  admin: "Admin",
};
const rules =
  "We prohibit alcohol, tobacco, drugs and medicines without proper approval, weapons, gambling, adult content, exam malpractice services, scams, counterfeit goods and anything against university rules.";
const docs = {
  rules:
    rules +
    " Provide accurate prices and contact information. Only upload photos you have permission to use. We review each advert and may remove violations. Report concerns via Contact.",
  terms:
    "Each approved placement costs ₦1,000 for 30 days, with no automatic renewal. Contact us to discuss corrections, refunds or disputes. Confirm the seller, availability and price before paying. Purchases are directly between you and the seller. Sample businesses are fictional.",
  privacy:
    "We use your business details and images to display approved listings. Your phone number is public once approved. Email and transfer evidence are used for administration and payment checks. We count views and WhatsApp clicks and use hashed network identifiers for abuse prevention. Vercel and Supabase process site data. Paystack handles card payments and WhatsApp handles chats. Contact us to request access, correction or deletion.",
};
const icons = [
  Utensils,
  Shirt,
  Scissors,
  Smartphone,
  WashingMachine,
  Printer,
  GraduationCap,
  LayoutGrid,
];
export function Contacts() {
  return (
    <div className="actions">
      <a className="btn" href={"tel:" + phone}>
        Call {phone}
      </a>
      <a className="btn gold" href={chat}>
        <MessageCircle />
        WhatsApp
      </a>
    </div>
  );
}
const date = (v) =>
  new Date(v).toLocaleDateString("en-GB", {
    timeZone: "Africa/Lagos",
    dateStyle: "medium",
  });
function Profile({ a }) {
  useEffect(() => {
    if (!a.sample) navigator.sendBeacon("/api/action?view=" + a.id);
  }, [a.id]);
  return (
    <div className="profile">
      <div>
        {[a.photo, a.second].filter(Boolean).map((src) => (
          <img key={src} src={src} alt={a.name} />
        ))}
      </div>
      <article>
        <a href="/businesses">← Businesses</a>
        <h1>{a.name}</h1>
        <b>
          {a.sample ? "Sample · " : ""}
          {a.category}
        </b>
        <p>{a.description}</p>
        <p>{a.price}</p>
        <p>
          {a.location} · {a.hours}
        </p>
        {a.sample ? (
          <>
            <p>Sample contact · 00000000000</p>
            <button disabled>WhatsApp</button> <button disabled>Call</button>
          </>
        ) : (
          <>
            <div className="actions">
              <a className="btn" href={"/api/action?chat=" + a.id}>
                WhatsApp
              </a>
              <a className="btn gold" href={"tel:" + a.phone}>
                Call {a.phone}
              </a>
            </div>
            <p>Expires {date(a.expires)}</p>
            <a
              className="btn"
              href={
                chat +
                "?text=" +
                encodeURIComponent(
                  "I would like to renew " +
                    a.name +
                    " for 30 days. Listing " +
                    a.id,
                )
              }
            >
              Renew
            </a>
          </>
        )}
      </article>
    </div>
  );
}
export default function Site(props) {
  const {
    page,
    id,
    ads,
    settings: { categories, team },
    category,
    q,
  } = props;
  const home = !page,
    [open, set] = useState(false);
  const cards = (title, list) => (
    <section>
      <div className="row">
        <h2>{title}</h2>
        {home && (
          <a href="/businesses">
            View all <ArrowRight />
          </a>
        )}
      </div>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {list.map((a) => (
          <a key={a.id} className="card" href={"/businesses/" + a.id}>
            <img loading="lazy" src={a.photo} alt="" />
            {a.sample && <small>Sample</small>}
            <article>
              <b>{a.category}</b>
              <h3>{a.name}</h3>
              {a.location} · {a.price}
            </article>
          </a>
        ))}
      </div>
      {!list.length && (
        <p>
          No businesses found. <a href="/businesses">Clear filters</a>
        </p>
      )}
    </section>
  );
  const logo = (
    <a href="/">
      <img className="logo" src="/logo.webp" alt="Canaan Spotlight" />
    </a>
  );
  return (
    <>
      <Head>
        <title>{routes[page]} | Canaan Spotlight</title>
        <link rel="icon" href="/icon.webp" />
        <link rel="apple-touch-icon" href="/icon.webp" />
      </Head>
      <header>
        <div className="wrap row">
          {logo}
          <nav className={open ? "open" : ""}>
            {Object.keys(routes)
              .slice(0, 5)
              .map((k) => (
                <a
                  key={k}
                  aria-current={page === k ? "page" : undefined}
                  href={"/" + k}
                >
                  {routes[k]}
                </a>
              ))}
          </nav>
          <a className="btn" href="/advertise">
            <Megaphone />
            {props.enabled ? "List Your Business" : "Try a Listing"}
          </a>
          <button
            className="menu"
            aria-expanded={open}
            aria-label="Menu"
            onClick={() => set(!open)}
          >
            <Menu />
          </button>
        </div>
      </header>
      {home && (
        <div className="hero">
          <div className="photo" />
          <div className="wrap">
            <span className="tag">
              <MapPin />
              Covenant University, Canaanland{!props.enabled && " · Demo"}
            </span>
            <h1>
              Get Your
              <br />
              Business{" "}
              <em>
                Seen
                <svg viewBox="0 0 190 17">
                  <path
                    d="M1 14 Q80 -10 189 10 Q83 6 1 17"
                    fill="currentColor"
                  />
                </svg>
              </em>
            </h1>
            <p>
              Discover businesses around campus or put yours in front of
              students, faculty and staff.
            </p>
            <div className="actions">
              <a className="btn gold" href="/businesses">
                <Search />
                Find a Business
              </a>
              <a className="btn outline" href="/advertise">
                <Megaphone />
                {props.enabled ? "Advertise With Us" : "Preview a Listing"}
              </a>
            </div>
          </div>
        </div>
      )}
      <main className={"wrap " + (home ? "" : "inside")}>
        {!home && !id && <h1>{routes[page]}</h1>}
        {(home || (page === "businesses" && !id)) && (
          <form className="search" action="/businesses">
            <Search />
            <input
              aria-label="Search businesses"
              name="q"
              defaultValue={q}
              placeholder="Search for businesses, products or services..."
            />
            <label>
              <LayoutGrid />
              <select
                name="category"
                aria-label="Category"
                defaultValue={category}
              >
                <option value="">All Categories</option>
                {categories.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
              <ChevronDown />
            </label>
            <button>
              Search <ArrowRight />
            </button>
          </form>
        )}
        {home && (
          <>
            <section>
              <h2>Browse by Category</h2>
              <div className="cats">
                {categories.map((c, i) => {
                  let Icon = icons[i] || LayoutGrid;
                  return (
                    <a
                      key={c}
                      href={"/businesses?category=" + encodeURIComponent(c)}
                    >
                      <span>
                        <Icon />
                      </span>
                      {c.replace(" and ", " & ")}
                    </a>
                  );
                })}
              </div>
            </section>
            {cards(
              "Featured Businesses",
              ads.filter((a) => a.featured).slice(0, 4),
            )}
            {cards(
              "New Listings",
              [
                ...ads.filter((a) => !a.sample),
                ...ads.filter((a) => a.sample && !a.featured),
                ...ads.filter((a) => a.sample && a.featured),
              ].slice(0, 4),
            )}
            <section>
              <h2>How it works</h2>
              <div className="grid gap-6 md:grid-cols-3">
                {[
                  "Search by name or category.",
                  "Check prices, hours and location.",
                  "Call or WhatsApp the business.",
                ].map((t, i) => (
                  <article key={t}>
                    <h3>0{i + 1}</h3>
                    {t}
                  </article>
                ))}
              </div>
            </section>
          </>
        )}
        {page === "businesses" &&
          (id ? (
            <Profile a={ads.find((a) => a.id === id)} />
          ) : (
            cards(
              category || "All Businesses",
              ads.filter(
                (a) =>
                  (!category || a.category === category) &&
                  [a.name, a.description, a.category, a.location]
                    .join(" ")
                    .toLowerCase()
                    .includes(q.trim().toLowerCase()),
              ),
            )
          ))}
        {page === "advertise" && <Advert {...props} />}
        {page === "admin" && <Admin {...props} />}
        {page === "about" && (
          <>
            <p>
              Canaan Spotlight started with a simple question. How can someone
              in Canaanland, Ota find a nearby business without searching
              through group chats? Our directory brings local offers into one
              place for over 9,000 students and over 1,000 faculty and staff.
            </p>
            <h2>Our mission</h2>
            <p>
              To connect businesses with the Covenant University community
              through an affordable and trusted advertising platform that
              increases their visibility and helps students, faculty and staff
              easily find the products and services they need.
            </p>
            <h2>Our vision</h2>
            <p>
              To become the leading campus advertising platform in Nigeria,
              where every business, big or small, has the opportunity to be seen
              and to grow.
            </p>
            <h2>Our team</h2>
            <div className="grid gap-6 sm:grid-cols-4">
              {team.map((m, i) => (
                <article key={i}>
                  <img width="112" src={m.photo} alt="" />
                  <h3>{m.name}</h3>
                  {m.role} {m.sample && "· Sample"}
                </article>
              ))}
            </div>
          </>
        )}
        {page === "contact" && (
          <>
            <p>Canaanland, Ota, Nigeria</p>
            <Contacts />
            <p>{email} (coming soon)</p>
            <a href={community}>Join our community ↗</a>
            <h2>Frequently asked questions</h2>
            {[
              [
                "How much does an advert cost?",
                props.enabled
                  ? "₦1,000 for 30 days. Renew manually by WhatsApp."
                  : "This demo accepts no payments.",
              ],
              [
                "How do I get listed?",
                props.enabled
                  ? "Complete the Advertise form. Our team checks your payment and reviews the advert before publication."
                  : "Try a local preview from the Advertise page. Public submissions are disabled.",
              ],
              ["What can I advertise?", rules],
              [
                "How do I report a listing?",
                "Send its link and your concern to us on WhatsApp.",
              ],
            ].map(([q, a]) => (
              <details key={q}>
                <summary>{q}</summary>
                {a}
              </details>
            ))}
          </>
        )}
        {docs[page] && (
          <>
            <b>Draft for review</b>
            <p>
              {props.enabled
                ? docs[page]
                : page === "terms"
                  ? "This non-commercial demonstration contains fictional listings. No orders, subscriptions or payments are accepted."
                  : page === "privacy"
                    ? "Listing previews stay in your browser. Search terms appear in the URL and may be logged by the hosting provider. WhatsApp handles chats when you follow a WhatsApp link."
                    : rules}
            </p>
            <a href="/contact">Contact us</a>
          </>
        )}
      </main>
      <footer>
        <div className="wrap row">
          {logo}
          <a href={community}>Join our community</a>
          {["contact", "privacy", "terms", "rules"].map((k) => (
            <a key={k} href={"/" + k}>
              {routes[k]}
            </a>
          ))}
        </div>
        <div className="wrap">
          Independent campus advertising platform in Canaanland, Ota, Nigeria.
        </div>
      </footer>
    </>
  );
}
