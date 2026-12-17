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
} from "lucide-react";
import { phone, chat, community } from "../settings.mjs";
import { load } from "../server";
import { Advert, Admin } from "../forms";
import { Directory, SampleProfile, HomeExtras, DemoAdvert, DemoAdmin, About, Contact, Legal } from "../demo";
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
        <title>{`${ads.find((a) => a.id === id)?.name || routes[page]} | Canaan Spotlight`}</title>
        <link rel="icon" href="/icon.webp" />
        <link rel="apple-touch-icon" href="/icon.webp" />
      </Head>
      {!props.enabled && (
        <div className="notice">Student project demo. No real orders or payments.</div>
      )}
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
            {props.enabled ? "List Your Business" : "Preview Your Advert"}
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
                {props.enabled ? "Advertise With Us" : "Preview Your Advert"}
              </a>
            </div>
          </div>
        </div>
      )}
      <main className={"wrap " + (home ? "" : "inside")}>
        {!home && !id && <h1>{routes[page]}</h1>}
        {home && (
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
            <HomeExtras />
          </>
        )}
        {page === "businesses" &&
          (!id ? (
            <Directory {...props} />
          ) : ads.find((a) => a.id === id).sample ? (
            <SampleProfile a={ads.find((a) => a.id === id)} ads={ads} />
          ) : (
            <Profile a={ads.find((a) => a.id === id)} />
          ))}
        {page === "advertise" &&
          (props.enabled ? <Advert {...props} /> : <DemoAdvert {...props} />)}
        {page === "admin" &&
          (props.enabled ? <Admin {...props} /> : <DemoAdmin />)}
        {page === "about" && <About team={team} />}
        {page === "contact" && <Contact enabled={props.enabled} rules={rules} />}
        {docs[page] &&
          (props.enabled ? (
            <>
              <b>Draft for review</b>
              <p>{docs[page]}</p>
              <a href="/contact">Contact us</a>
            </>
          ) : (
            <Legal page={page} />
          ))}
      </main>
      <footer>
        <div className="wrap row">
          {logo}
          <a href={community}>Join our community</a>
          <a href={chat}>WhatsApp {phone}</a>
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
