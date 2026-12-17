import { useState, useEffect, useRef } from "react";
import {
  Heart,
  MapPin,
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  Search,
  ArrowRight,
  Utensils,
  Shirt,
  Scissors,
  Smartphone,
  WashingMachine,
  Printer,
  GraduationCap,
  LayoutGrid,
  X,
  Share2,
  Copy,
  Mail,
  ArrowUp,
  Target,
  Megaphone,
  MessagesSquare,
  TrendingUp,
  Store,
  MessageCircle,
  Users,
  Flame,
  Tag,
} from "lucide-react";
import { chat, community, email } from "./settings.mjs";
const business = (id) => "/businesses/" + id;
const category = (c) => "/businesses?category=" + encodeURIComponent(c);
function read(key) {
  try {
    return JSON.parse(localStorage.getItem("cs-" + key)) || [];
  } catch {
    return [];
  }
}
function put(key, list) {
  try {
    localStorage.setItem("cs-" + key, JSON.stringify(list));
    window.dispatchEvent(new Event("spot"));
  } catch {}
}
function useList(key) {
  const [list, set] = useState([]);
  useEffect(() => {
    const sync = () => set(read(key));
    sync();
    window.addEventListener("spot", sync);
    return () => window.removeEventListener("spot", sync);
  }, [key]);
  return list;
}
function remember(key, id) {
  put(key, [id, ...read(key).filter((x) => x !== id)].slice(0, 8));
}
function Save({ id, saved }) {
  return (
    <button
      className="save"
      aria-label={saved ? "Remove from saved" : "Save business"}
      aria-pressed={saved}
      onClick={() =>
        put(
          "saved",
          saved
            ? read("saved").filter((x) => x !== id)
            : [id, ...read("saved")],
        )
      }
    >
      <Heart fill={saved ? "currentColor" : "none"} />
    </button>
  );
}
export function Tools({ id }) {
  const saved = useList("saved"),
    [url, set] = useState(""),
    [msg, say] = useState("");
  useEffect(() => {
    remember("recent", id);
    set(location.origin + location.pathname);
  }, [id]);
  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      say("Link copied");
    } catch {
      say(url);
    }
  }
  return (
    <div className="tools">
      <Save id={id} saved={saved.includes(id)} />
      <button
        onClick={async () => {
          if (!navigator.share) return copy();
          try {
            await navigator.share({ url });
          } catch (e) {
            if (e.name !== "AbortError") copy();
          }
        }}
      >
        <Share2 />
        Share
      </button>
      <button onClick={copy}>
        <Copy />
        Copy link
      </button>
      <a href={"https://wa.me/?text=" + encodeURIComponent(url)}>WhatsApp</a>
      <a
        href={
          "https://www.facebook.com/sharer/sharer.php?u=" +
          encodeURIComponent(url)
        }
      >
        Facebook
      </a>
      <span role="status">{msg}</span>
    </div>
  );
}
const offers = [
  "15% off cupcake orders",
  "10% off sneakers",
  "Free nail art with a manicure",
  "20% off birthday boxes",
];
export function deal(a) {
  let i = ["local-0-0", "local-2-1", "local-7-0", "local-16-0"].indexOf(a.id);
  return a.sample && i >= 0 && Date.now() < Date.UTC(2027, 0, 31, 23)
    ? offers[i]
    : null;
}
export function Cards({ list, rail = false }) {
  const saved = useList("saved");
  return (
    <div className={"tiles " + (rail ? "rail" : "")}>
      {list.map((a, i) => (
        <article
          key={a.id}
          className="tile"
          style={{ "--delay": (i % 4) * 0.07 + "s" }}
        >
          <Save id={a.id} saved={saved.includes(a.id)} />
          <a href={business(a.id)}>
            <div className="cover">
              <img loading="lazy" src={a.photo} alt="" />
              {(a.featured || deal(a)) && (
                <span>{deal(a) ? "Special offer" : "★ Featured"}</span>
              )}
            </div>
            <div className="copy">
              <b>{a.category}</b>
              <h3>{a.name}</h3>
              <p>{a.description}</p>
              {deal(a) && <strong>{deal(a)} · Ends 31 Jan 2027</strong>}
              <div>
                <MapPin />
                {a.location}
              </div>
              <div className="price">{a.price}</div>
              <span>
                View Business <ArrowRight />
              </span>
            </div>
          </a>
        </article>
      ))}
    </div>
  );
}
const slides = [
  [
    0,
    "Discover what’s",
    "around you.",
    "Covenant University CDS Building",
    "Covenant University",
    "3.0",
  ],
  [
    3,
    "Your campus.",
    "Your marketplace.",
    "Covenant University Campus View",
    "Covenant University",
    "3.0",
  ],
  [
    5,
    "Everything you need,",
    "closer than you think.",
    "Covenant University Library",
    "Ambassador84",
    "3.0",
  ],
  [
    4,
    "Find products.",
    "Discover services.",
    "Covenant University Halls of residence",
    "Covenant University",
    "3.0",
  ],
  [
    1,
    "Shining a spotlight on",
    "campus businesses.",
    "A football stadium in covenant university",
    "Testimony N",
    "4.0",
  ],
];
const words = ["Food", "Fashion", "Gadgets", "Hair", "Laundry", "Printing"];
function Hero({ ads, categories }) {
  const [i, set] = useState(0),
    [paused, pause] = useState(false),
    [typing, focus] = useState(false),
    [q, type] = useState(""),
    start = useRef(),
    recent = useList("queries");
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) pause(true);
  }, []);
  useEffect(() => {
    if (!paused && !typing) {
      const t = setTimeout(() => set((i + 1) % 5), 6500);
      return () => clearTimeout(t);
    }
  }, [paused, i, typing]);
  const suggestions = [
    ...new Set(
      [
        ...recent,
        ...categories,
        ...ads
          .filter((a) =>
            [a.name, a.description, a.category]
              .join(" ")
              .toLowerCase()
              .includes(q.toLowerCase()),
          )
          .map((a) => a.name),
      ].filter(
        (x) =>
          x.toLowerCase().includes(q.toLowerCase()) ||
          ads.some((a) => a.name === x),
      ),
    ),
  ].slice(0, 7);
  return (
    <div
      className="vista"
      onTouchStart={(e) => (start.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        const dx = start.current - e.changedTouches[0].clientX;
        if (Math.abs(dx) > 65) set((i + (dx > 0 ? 1 : 4)) % 5);
      }}
    >
      {slides.map(([n], j) => (
        <img
          key={n}
          alt=""
          fetchPriority={j ? "low" : "high"}
          className={j === i ? "active" : ""}
          src={"/cu" + n + ".webp"}
        />
      ))}
      <div className="wrap">
        <small>
          <MapPin /> Covenant University · Canaanland, Ota
        </small>
        <h1 key={i}>
          {slides[i][1]}
          <br />
          <em>{slides[i][2]}</em>
        </h1>
        <a href="/businesses">
          Explore Businesses <ArrowRight />
        </a>
        <div className="pager">
          <button aria-label="Previous slide" onClick={() => set((i + 4) % 5)}>
            <ChevronLeft />
          </button>
          {slides.map((x, j) => (
            <button
              key={j}
              aria-label={"Slide " + (j + 1)}
              aria-pressed={i === j}
              onClick={() => set(j)}
            />
          ))}
          <button aria-label="Next slide" onClick={() => set((i + 1) % 5)}>
            <ChevronRight />
          </button>
          <button
            aria-label={paused ? "Play" : "Pause"}
            onClick={() => pause(!paused)}
          >
            {paused ? <Play /> : <Pause />}
          </button>
        </div>
        <form
          className="finder"
          action="/businesses"
          onSubmit={() => {
            if (q.trim()) remember("queries", q.trim());
          }}
        >
          <Search />
          <input
            name="q"
            aria-label="Search businesses"
            maxLength={100}
            value={q}
            onChange={(e) => type(e.target.value)}
            onFocus={() => focus(true)}
            onBlur={() => focus(false)}
            placeholder={
              typing
                ? "Search businesses or services"
                : "Search for " +
                  [
                    "food and snacks",
                    "hair stylists",
                    "phone accessories",
                    "fashion vendors",
                    "printing services",
                  ][i] +
                  "…"
            }
            list="matches"
          />
          <datalist id="matches">
            {suggestions.map((x) => (
              <option key={x}>{x}</option>
            ))}
          </datalist>
          <select name="category" aria-label="Category">
            <option value="">All categories</option>
            {categories.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
          <button aria-label="Search">
            Search <ArrowRight />
          </button>
        </form>
        <div className="quick">
          Popular searches{" "}
          {words.map((w) => (
            <a key={w} href={"/businesses?q=" + w}>
              {w}
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}
function Categories({ categories, ads }) {
  const dialog = useRef(),
    [term, set] = useState("");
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
  return (
    <section className="zone peach" id="categories">
      <h2>Browse by Category</h2>
      <div className="blocks">
        {[...categories.slice(0, 7), "More Categories"].map((c, i) => {
          const Icon = icons[i],
            Tag = i === 7 ? "button" : "a";
          return (
            <Tag
              key={c}
              style={{
                "--tone": [
                  "var(--gold)",
                  "#ce4582",
                  "#914bd2",
                  "#2872c0",
                  "#08857e",
                  "#b58f00",
                  "#6056c8",
                  "#429550",
                ][i],
              }}
              href={i === 7 ? undefined : category(c)}
              onClick={i === 7 ? () => dialog.current.showModal() : undefined}
            >
              <Icon />
              {c.replace(" and ", " & ")}
              <small>
                {i === 7
                  ? categories.length + " categories"
                  : ads.filter((a) => a.category === c).length +
                    " businesses"}{" "}
                <ArrowRight />
              </small>
            </Tag>
          );
        })}
      </div>
      <dialog ref={dialog} aria-label="All categories">
        <div className="row">
          <h2>All categories</h2>
          <button aria-label="Close" onClick={() => dialog.current.close()}>
            <X />
          </button>
        </div>
        <input
          placeholder="Find a category"
          aria-label="Find a category"
          value={term}
          onChange={(e) => set(e.target.value)}
        />
        <div className="catalog">
          {categories
            .filter((c) => c.toLowerCase().includes(term.toLowerCase()))
            .map((c) => (
              <a key={c} href={category(c)}>
                {c}
                <b>{ads.filter((a) => a.category === c).length}</b>
              </a>
            ))}
        </div>
      </dialog>
    </section>
  );
}
const faq = [
  [
    "How does Canaan Spotlight work?",
    "Search by name, product or category. Open a listing to compare prices, locations and hours.",
  ],
  [
    "How can I advertise my business?",
    "Select Advertise With Us, add your business details and a photo, then review your advert. The demo does not take payments.",
  ],
  [
    "How do I contact a business?",
    "Open a business and choose WhatsApp or Call. Contact is disabled for fictional listings.",
  ],
  [
    "How can I report a business?",
    "Copy its link and send it with a description of the issue through Contact Us.",
  ],
];
function Section({ title, list, id, tone = "", rail = false, children }) {
  return (
    <section id={id} className={"zone " + tone}>
      <div className="row">
        <h2>{title}</h2>
        <a href="/businesses">
          View all <ArrowRight />
        </a>
      </div>
      {children}
      <Cards list={list} rail={rail} />
    </section>
  );
}
export function Home({ ads, settings: { categories }, enabled }) {
  const [filter, pick] = useState("Featured"),
    saved = useList("saved"),
    recent = useList("recent");
  const byIds = (ids) =>
    ids.map((id) => ads.find((a) => a.id === id)).filter(Boolean);
  const featured = ads.filter((a) => a.featured),
    deals = ads.filter(deal),
    fresh = enabled
      ? ads
      : [...ads]
          .reverse()
          .sort(
            (a, b) => Number(b.id.endsWith("-2")) - Number(a.id.endsWith("-2")),
          );
  const popular = enabled
    ? byIds(recent)
    : [8, 5, 7, 4, 13, 15, 6, 14].map((i) => ads[i]).filter(Boolean);
  const filters = {
    "All Businesses": ads,
    Featured: featured,
    Newest: fresh,
    Popular: popular,
    "Special Offers": deals,
    Saved: byIds(saved),
  };
  const star = featured[Math.floor(Date.now() / 604800000) % featured.length];
  const [all, expand] = useState(false);
  return (
    <main className="market">
      <Hero ads={ads} categories={categories} />
      <Categories categories={categories} ads={ads} />
      <Section
        title={filter === "Featured" ? "Featured Businesses" : filter}
        id="featured"
        tone="cream"
        list={filters[filter].slice(
          0,
          all || filter === "Saved" ? undefined : 4,
        )}
      >
        <div className="tabs">
          {Object.keys(filters).map((k) => (
            <button
              key={k}
              aria-pressed={filter === k}
              onClick={() => {
                pick(k);
                expand(false);
              }}
            >
              {k}
            </button>
          ))}
        </div>
        {!filters[filter].length && (
          <p>
            {filter === "Saved"
              ? "Tap a heart on a listing to save it here."
              : "No listings here yet."}
          </p>
        )}
        {filters[filter].length > 4 && filter !== "Saved" && (
          <button className="more" onClick={() => expand(!all)}>
            {all ? "Show fewer" : "Show all " + filters[filter].length}
          </button>
        )}
      </Section>
      {star && (
        <section className="zone star">
          <img src={star.photo} alt="" />
          <div>
            <b>★ Business of the Week</b>
            <h2>{star.name}</h2>
            <p>{star.description}</p>
            <a className="btn" href={business(star.id)}>
              View Business <ArrowRight />
            </a>
          </div>
        </section>
      )}
      {popular.length > 0 && !enabled && (
        <Section
          rail
          id="trending"
          title={
            <>
              <Flame /> Trending on Campus
            </>
          }
          list={popular}
        />
      )}
      {deals.length > 0 && (
        <Section
          title={
            <>
              <Tag /> Campus Deals
            </>
          }
          list={deals}
          tone="lilac"
          id="deals"
        />
      )}
      <Section
        title="Fresh in the Spotlight"
        id="fresh"
        tone="cream"
        list={fresh.slice(0, 4)}
      />
      {!!byIds(recent).length && (
        <Section title="Recently Viewed" rail list={byIds(recent)} />
      )}
      <section className="zone mist" id="how">
        <h2>How It Works</h2>
        <div className="howsteps">
          {[
            [Search, "Discover", "Search for a product or service."],
            [Store, "Explore", "Compare prices, photos and locations."],
            [MessageCircle, "Connect", "Reach out to a vendor directly."],
          ].map(([Icon, title, body], i) => (
            <div key={title}>
              <Icon />
              <h3>
                0{i + 1} · {title}
              </h3>
              <p>{body}</p>
            </div>
          ))}
        </div>
      </section>
      <section className="zone pitch">
        <div>
          <b>FOR BUSINESS OWNERS</b>
          <h2>
            Put your business in the <em>spotlight.</em>
          </h2>
          <p>Reach students and staff looking for what you offer.</p>
          <div className="perks">
            {[
              [Target, "Reach your audience"],
              [Megaphone, "Get discovered"],
              [MessagesSquare, "Receive direct enquiries"],
              [TrendingUp, "Grow your business"],
            ].map(([Icon, k]) => (
              <div key={k}>
                <Icon />
                {k}
              </div>
            ))}
          </div>
          <a className="btn" href="/advertise">
            Get Featured <ArrowRight />
          </a>{" "}
          <a href="#how">See How It Works</a>
        </div>
        {star && (
          <div className="device" aria-hidden="true">
            <i />
            <img src="/logo.webp" alt="" />
            <img src={star.photo} alt="" />
            <h3>{star.name}</h3>
            <p>{star.price}</p>
            <span>View Business →</span>
            {featured.slice(1, 3).map((a, j) => (
              <div key={a.id}>
                <img src={a.photo} alt="" />
                {a.name}
              </div>
            ))}
          </div>
        )}
      </section>
      <section className="zone mist faq">
        <h2>Frequently Asked Questions</h2>
        {faq.map(([q, a]) => (
          <details key={q}>
            <summary>{q}</summary>
            <p>{a}</p>
          </details>
        ))}
        <a href="/contact#faq">View All FAQs →</a>
      </section>
    </main>
  );
}
export function Footer({ logo }) {
  useEffect(() => {
    if (innerWidth < 761)
      document
        .querySelectorAll(".links details")
        .forEach((d) => (d.open = false));
  }, []);
  const [done, set] = useState(false),
    [progress, scroll] = useState(0);
  useEffect(() => {
    const update = () =>
      scroll(
        (window.scrollY /
          Math.max(1, document.documentElement.scrollHeight - innerHeight)) *
          360,
      );
    window.addEventListener("scroll", update);
    return () => window.removeEventListener("scroll", update);
  }, []);
  return (
    <>
      <div className="letter">
        <div className="wrap">
          <div>
            <Mail />
            <h2>Stay in the Spotlight!</h2>
            <p>Discover new businesses and campus deals in your inbox.</p>
          </div>
          <div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                set(true);
                e.currentTarget.reset();
              }}
            >
              <input
                type="email"
                required
                aria-label="Newsletter email"
                placeholder="Your email address"
              />
              <button>
                Subscribe <ArrowRight />
              </button>
            </form>
            <small role="status">
              {done
                ? "Preview complete. Your email was not saved."
                : "Newsletter preview only · No email is collected or sent."}
            </small>
          </div>
        </div>
      </div>
      <footer>
        <div className="wrap">
          <div className="links">
            <div>
              {logo}
              <p>
                Discover businesses around Covenant University, Canaanland and
                Ota.
              </p>
              <a href={"mailto:" + email}>{email}</a>
              <div className="social">
                <a aria-label="WhatsApp" href={chat}>
                  <svg viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 1a11 11 0 0 0-9.6 16.4L1 23l5.8-1.5A11 11 0 1 0 12 1m0 2a9 9 0 1 1-4.9 16.6l-3.3.8.8-3.3A9 9 0 0 1 12 3M8 7q-3 2 0 6t7 4q3-1 2-3l-3-1-1 1q-2-1-3-3l1-1-1-3z" />
                  </svg>
                </a>
                <a aria-label="WhatsApp community" href={community}>
                  <Users />
                </a>
                <a aria-label="Email" href={"mailto:" + email}>
                  <Mail />
                </a>
              </div>
            </div>
            {Object.entries({
              Explore: {
                Home: "/",
                "All Businesses": "/businesses",
                Categories: "/#categories",
                Featured: "/#featured",
                "Latest Listings": "/#fresh",
              },
              "For Businesses": {
                "Advertise With Us": "/advertise",
                "Advertising Packages": "/advertise#packages",
                "How It Works": "/#how",
                "Advertising Rules": "/rules",
                "Manage My Advert": chat,
              },
              "Help & Support": {
                "Contact Us": "/contact",
                FAQs: "/contact#faq",
                "Report a Listing": "/contact",
                "Privacy Policy": "/privacy",
                Terms: "/terms",
              },
            }).map(([title, links]) => (
              <details key={title} open>
                <summary>{title}</summary>
                {Object.entries(links).map(([k, v]) => (
                  <a key={k} href={v}>
                    {k}
                  </a>
                ))}
              </details>
            ))}
          </div>
          <details className="credits">
            <summary>Campus photo credits</summary>Resized and cropped from
            Wikimedia Commons. Each photograph retains its original licence.
            {slides.map(([n, a, b, name, author, v]) => (
              <div key={n}>
                <a
                  href={
                    "https://commons.wikimedia.org/wiki/File:" +
                    name.replaceAll(" ", "_") +
                    ".jpg"
                  }
                >
                  {name}
                </a>{" "}
                · {author} ·{" "}
                <a
                  href={"https://creativecommons.org/licenses/by-sa/" + v + "/"}
                >
                  CC BY-SA {v}
                </a>
              </div>
            ))}
          </details>
          <div className="end">
            © {new Date().getFullYear()} Canaan Spotlight. All rights reserved.
            Independent platform, unaffiliated with Covenant University.
          </div>
        </div>
      </footer>
      {progress > 15 && (
        <button
          className="up"
          aria-label="Back to top"
          style={{ "--read": progress + "deg" }}
          onClick={() => window.scrollTo(0, 0)}
        >
          <ArrowUp />
        </button>
      )}
    </>
  );
}
