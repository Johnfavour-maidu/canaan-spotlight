import { Home, Footer, Tools } from "../market";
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
  Sun,
  Moon,
} from "lucide-react";
import { phone, chat, community } from "../settings.mjs";
import { load } from "../server";
import { Advert, Admin } from "../forms";
import { DemoAdmin } from "../demo";
import { Directory, SampleProfile, DemoAdvert, About, Contact } from "../premium";
import { Legal, Payment } from "../extras";
export async function getServerSideProps({ params, res, req, query }) {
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
  const shared = ["", "businesses", "about", "advertise", "contact"].includes(page) && data.ads.every((a) => a.sample);
  res.setHeader(
    "Cache-Control",
    shared ? "public, s-maxage=300, stale-while-revalidate=86400" : "private,no-store",
  );
  if (id && shared) {
    const me = data.ads.find((a) => a.id === id);
    data.ads = [me, ...data.ads.filter((a) => a.id !== id && a.category === me.category), ...data.ads.filter((a) => a.id !== id && a.category !== me.category)].slice(0, 12);
  }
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
  pay: "Payment",
};
const rules =
  "We prohibit alcohol, tobacco, drugs and medicines without proper approval, weapons, gambling, adult content, exam malpractice services, scams, counterfeit goods and anything against university rules.";
const docs = {
  rules:
    rules +
    " Provide accurate prices and contact information. Only upload photos you have permission to use. We review each advert and may remove violations. Report concerns via Contact.",
  terms:
    "Listings start at ₦1,000 for 30 days, with no automatic renewal. Contact us to discuss corrections, refunds or disputes. Confirm the seller, availability and price before paying. Purchases are directly between you and the seller. Example businesses are fictional.",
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
        <b>{a.category}</b>
        <p>{a.description}</p>
        <p>{a.price}</p>
        <p>
          {a.location} · {a.hours}
        </p>
        {a.sample ? (
          <>
            <p>Contact unavailable</p>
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
    [open, set] = useState(false),
    [dark, setDark] = useState(false),
    flip = () => {
      const next = !dark;
      setDark(next);
      document.documentElement.dataset.theme = next ? "dark" : "light";
      try {
        localStorage.setItem("cs-theme", next ? "dark" : "light");
      } catch {}
    },
    full =
      ["businesses", "advertise", "about", "contact"].includes(page) &&
      (!id || ads.find((a) => a.id === id)?.sample);
  useEffect(() => setDark(document.documentElement.dataset.theme === "dark"), []);
  const logo = (
    <a href="/">
      <img className="logo" src="/api/asset?n=logo" alt="Canaan Spotlight" />
    </a>
  );
  return (
    <>
      <Head>
        <title>{`${ads.find((a) => a.id === id)?.name || routes[page]} | Canaan Spotlight`}</title>
        <link rel="icon" href="/icon.webp" />
        <link rel="apple-touch-icon" href="/icon.webp" />
        <script
          dangerouslySetInnerHTML={{
            __html:
              'try{var t=localStorage.getItem("cs-theme");if(t==="dark"||false)document.documentElement.dataset.theme="dark"}catch(e){}',
          }}
        />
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
            Advertise<span className="wide"> With Us</span>
          </a>
          <button type="button" className="themebtn" aria-label={dark ? "Switch to light mode" : "Switch to dark mode"} aria-pressed={dark} onClick={flip}>
            {dark ? <Sun /> : <Moon />}
          </button>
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
      {home && <Home {...props} />}
      <main className={home ? "emptyMain" : full ? "market" : "wrap inside"}>
        {!home && !id && !full && <h1>{routes[page]}</h1>}
        {id && !full && <Tools id={id} />}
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
        {page === "pay" && !props.enabled && <Payment />}
        {page === "about" && <About />}
        {page === "contact" && (
          <Contact enabled={props.enabled} rules={rules} />
        )}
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
      <Footer logo={logo} />
    </>
  );
}
