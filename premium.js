import { useState, useEffect, useMemo, useRef } from "react";
import {
  MapPin,
  Clock,
  Tag,
  Search,
  ArrowRight,
  LayoutGrid,
  SlidersHorizontal,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Check,
  X,
  Phone,
  Mail,
  MessageCircle,
  Users,
  Images,
  Truck,
  ShieldCheck,
  Target,
  Eye,
  Sparkles,
  Rocket,
  BadgeCheck,
  Store,
  Heart,
  Lightbulb,
  Quote,
  ClipboardCheck,
  Camera,
  CalendarClock,
} from "lucide-react";
import { Cards, deal, Stars, Count, HowItWorks, shopperSteps, ownerSteps, Tools } from "./market";
import { phone, chat, community, email, demos } from "./settings.mjs";
import {
  plans,
  naira,
  team,
  rating,
  reviewsFor,
  gallery,
  delivers,
  cost,
} from "./shared.mjs";

const ask = (text) => chat + "?text=" + encodeURIComponent(text);
const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
function week(text) {
  const m = /^(?:Mon(?:day)? to Sat(?:urday)?,?\s*)?(.+)$/i.exec(String(text || "")),
    t = (m && m[1]) || "9am to 6pm";
  return days.map((d, i) => [d, i === 6 ? "Closed" : t]);
}
function openNow() {
  const now = new Date(Date.now() + 3600000),
    day = now.getUTCDay(),
    hour = now.getUTCHours();
  return day > 0 && hour >= 9 && hour < 18;
}
export function PageHero({ eyebrow, title, lead, children, tall, compact }) {
  return (
    <section className={"pghero" + (tall ? " tall" : "") + (compact ? " compact" : "")}>
      <i className="orb one" />
      <i className="orb two" />
      <div className="wrap">
        <b className="eyebrow">{eyebrow}</b>
        <h1>{title}</h1>
        {lead && <p>{lead}</p>}
        {children}
      </div>
    </section>
  );
}

const sorts = ["Newest", "Top rated", "Most reviewed", "Price: low to high", "Price: high to low", "A to Z"];
const prices = [
  ["", "Any price"],
  ["u2", "Under ₦2,000"],
  ["2-5", "₦2,000 to ₦5,000"],
  ["5-10", "₦5,000 to ₦10,000"],
  ["10+", "Over ₦10,000"],
];
const fresh = { sort: "Newest", price: "", rate: "", offers: false, featured: false, open: false, delivery: false };
export function Directory({ ads, settings, q, category }) {
  const [text, type] = useState(q),
    [cat, pick] = useState(category),
    [f, setF] = useState(fresh),
    [show, more] = useState(30),
    [panel, toggle] = useState(false),
    [open, check] = useState(false),
    bar = useRef(null);
  useEffect(() => check(openNow()), []);
  useEffect(() => {
    const away = (e) => bar.current && !bar.current.contains(e.target) && toggle(false),
      esc = (e) => e.key === "Escape" && toggle(false);
    document.addEventListener("mousedown", away);
    document.addEventListener("keydown", esc);
    return () => (document.removeEventListener("mousedown", away), document.removeEventListener("keydown", esc));
  }, []);
  useEffect(() => more(30), [text, cat, f]);
  const base = useMemo(() => (ads.every((a) => a.sample) ? [...ads].reverse() : ads), [ads]);
  const rated = useMemo(() => new Map(ads.map((a) => [a.id, rating(a)])), [ads]);
  const set = (k, v) => setF({ ...f, [k]: v });
  const within = (c) =>
    ({ "": true, u2: c < 2000, "2-5": c >= 2000 && c <= 5000, "5-10": c > 5000 && c <= 10000, "10+": c > 10000 })[f.price];
  let list = base.filter(
    (a) =>
      (!cat || a.category === cat) &&
      [a.name, a.description, a.category, a.location].join(" ").toLowerCase().includes(text.trim().toLowerCase()) &&
      within(cost(a)) &&
      (!f.rate || rated.get(a.id).avg >= Number(f.rate)) &&
      (!f.offers || deal(a)) &&
      (!f.featured || a.featured) &&
      (!f.open || open) &&
      (!f.delivery || delivers(a)),
  );
  const by = {
    "Top rated": (a, b) => rated.get(b.id).avg - rated.get(a.id).avg,
    "Most reviewed": (a, b) => rated.get(b.id).total - rated.get(a.id).total,
    "Price: low to high": (a, b) => cost(a) - cost(b),
    "Price: high to low": (a, b) => cost(b) - cost(a),
    "A to Z": (a, b) => a.name.localeCompare(b.name),
  }[f.sort];
  if (by) list = [...list].sort(by);
  const active = ["price", "rate"].filter((k) => f[k]).length + ["offers", "featured", "open", "delivery"].filter((k) => f[k]).length + (f.sort !== "Newest" ? 1 : 0) + (cat ? 1 : 0);
  const clear = () => (setF(fresh), pick(""), type(""));
  const names = useMemo(() => [...settings.categories, ...ads.map((a) => a.name)], [ads, settings]);
  return (
    <>
      <PageHero
        eyebrow="BUSINESS DIRECTORY"
        title="Discover businesses in Canaanland"
        lead="Food, fashion, beauty, repairs and more, all around campus."
      >
        <form
          className="finder"
          id="categories"
          action="/businesses"
          onSubmit={(e) => {
            e.preventDefault();
            history.replaceState(null, "", "/businesses" + (text ? "?q=" + encodeURIComponent(text) : ""));
            document.getElementById("results").scrollIntoView({ behavior: "smooth" });
          }}
        >
          <Search />
          <input
            name="q"
            aria-label="Search businesses"
            maxLength={100}
            value={text}
            onChange={(e) => type(e.target.value)}
            placeholder="Search for businesses, products or services…"
            list="names"
          />
          <datalist id="names">
            {names.map((n) => (
              <option key={n}>{n}</option>
            ))}
          </datalist>
          <select name="category" aria-label="Category" value={cat} onChange={(e) => pick(e.target.value)}>
            <option value="">All categories</option>
            {settings.categories.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
          <button aria-label="Search">
            Search <ArrowRight />
          </button>
        </form>
        <div className="quick">
          Popular searches{" "}
          {["Food", "Fashion", "Gadgets", "Hair", "Laundry", "Printing"].map((w) => (
            <button type="button" key={w} onClick={() => type(w)}>
              {w}
            </button>
          ))}
        </div>
      </PageHero>
      <section className="zone cream results" id="results">
        <div className="fbar" ref={bar}>
          <button type="button" className="ftoggle" aria-expanded={panel} onClick={() => toggle(!panel)}>
            <SlidersHorizontal /> Filter by{active ? " (" + active + ")" : ""} <ChevronDown />
          </button>
          <div className={"filters" + (panel ? " open" : "")} role="group" aria-label="Filter by">
            <label>
              Sort by
              <select value={f.sort} onChange={(e) => set("sort", e.target.value)}>
                {sorts.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </label>
            <label>
              Price
              <select value={f.price} onChange={(e) => set("price", e.target.value)}>
                {prices.map(([v, t]) => (
                  <option key={v} value={v}>
                    {t}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Rating
              <select value={f.rate} onChange={(e) => set("rate", e.target.value)}>
                <option value="">Any rating</option>
                <option value="4.5">4.5 stars and up</option>
                <option value="4">4 stars and up</option>
                <option value="3.5">3.5 stars and up</option>
              </select>
            </label>
            <div className="toggles">
              {[
                ["offers", "Special offers"],
                ["featured", "Featured"],
                ["open", "Open now"],
                ["delivery", "Delivers to hostels"],
              ].map(([k, t]) => (
                <button type="button" key={k} aria-pressed={f[k]} onClick={() => set(k, !f[k])}>
                  {f[k] && <Check />} {t}
                </button>
              ))}
            </div>
          </div>
        </div>
        <div className="row wraps tally">
          <strong role="status">
            Showing {Math.min(show, list.length)} of {list.length} {list.length === 1 ? "business" : "businesses"}
            {cat && " in " + cat}
          </strong>
          {(active > 0 || text) && (
            <button type="button" className="clear" onClick={clear}>
              <X /> Clear all
            </button>
          )}
        </div>
        <Cards list={list.slice(0, show)} />
        {show < list.length && (
          <div className="viewmore">
            <button type="button" onClick={() => more(show + 30)}>
              View {Math.min(30, list.length - show)} more <ChevronDown />
            </button>
            <small>
              Showing {show} of {list.length}
            </small>
          </div>
        )}
        {!list.length && (
          <div className="empty">
            <Search />
            <p>No businesses match. Try another word or loosen a filter.</p>
            <button type="button" onClick={clear}>
              Clear filters
            </button>
          </div>
        )}
      </section>
    </>
  );
}

export function SampleProfile({ a, ads }) {
  const [open, check] = useState(null),
    [mine, setMine] = useState([]),
    [pic, setPic] = useState(0),
    [today, setToday] = useState(-1),
    [form, setForm] = useState({ name: "", stars: 0, text: "" }),
    [err, warn] = useState(""),
    [thanks, say] = useState(false),
    box = useRef();
  useEffect(() => {
    check(openNow());
    setToday((new Date(Date.now() + 3600000).getUTCDay() + 6) % 7);
    try {
      setMine(JSON.parse(localStorage.getItem("cs-rev-" + a.id)) || []);
    } catch {}
  }, [a.id]);
  const r = rating(a),
    pics = gallery(a),
    list = [...mine, ...reviewsFor(a)],
    counts = r.counts.map((c, i) => c + mine.filter((m) => m.stars === i + 1).length),
    total = counts.reduce((s, c) => s + c, 0),
    avg = Math.round((counts.reduce((s, c, i) => s + c * (i + 1), 0) / total) * 10) / 10,
    similar = ads
      .filter((x) => x.id !== a.id)
      .sort((x, y) => (y.category === a.category) - (x.category === a.category))
      .slice(0, 4);
  function send(e) {
    e.preventDefault();
    if (!form.name.trim() || !form.stars || form.text.trim().length < 10)
      return warn("Please add your name, a star rating and a comment of at least 10 characters.");
    const next = [
      { id: "me" + Date.now(), name: form.name.trim().slice(0, 40), who: "You", stars: form.stars, text: form.text.trim().slice(0, 400), when: "Just now" },
      ...mine,
    ].slice(0, 20);
    try {
      localStorage.setItem("cs-rev-" + a.id, JSON.stringify(next));
    } catch {}
    setMine(next);
    setForm({ name: "", stars: 0, text: "" });
    warn("");
    say(true);
  }
  const step = (n) => setPic((pic + n + pics.length) % pics.length);
  return (
    <>
      <section className="zone cream pf">
        <div className="crumbs" data-rv>
          <a href="/businesses">← All businesses</a>
          <Tools id={a.id} />
        </div>
        <div className="pfgrid">
          <div className="gal" data-rv="left">
            <button type="button" className="main" aria-label="Open photo gallery" onClick={() => box.current.showModal()}>
              <img src={pics[pic].src} alt={a.name + " " + pics[pic].label.toLowerCase()} decoding="async" fetchPriority="high" />
              <span>
                <Images /> {pic + 1} / {pics.length} · {pics[pic].label}
              </span>
            </button>
            <div className="thumbs">
              {pics.map((p, i) => (
                <button type="button" key={p.src} aria-label={"Show " + p.label} aria-pressed={i === pic} onClick={() => setPic(i)}>
                  <img src={p.src} alt="" loading="lazy" />
                </button>
              ))}
            </div>
          </div>
          <article className="info" data-rv="right">
            <div>
              <span className="badge">{a.category}</span>
              {a.featured && <span className="badge gold">★ Featured</span>}
              {open !== null && <span className={"badge " + (open ? "ok" : "alt")}>{open ? "Open now" : "Closed now"}</span>}
            </div>
            <h1>{a.name}</h1>
            <a className="score" href="#reviews">
              <Stars value={avg} />
              <b>{avg}</b>
              <small>
                {total} reviews
              </small>
            </a>
            <p>{a.description}</p>
            {deal(a) && <p className="offer">{deal(a)} · Ends 31 Jan 2027</p>}
            <ul className="facts">
              <li>
                <Tag /> {a.price}
              </li>
              <li>
                <MapPin /> {a.location}
              </li>
              <li>
                <Clock /> {a.hours}
              </li>
              {delivers(a) && (
                <li>
                  <Truck /> Delivers to hostels
                </li>
              )}
            </ul>
            <div className="actions">
              <button disabled>
                <MessageCircle /> WhatsApp
              </button>
              <button disabled>
                <Phone /> Call
              </button>
            </div>
            <small className="note">Contact buttons are switched off for example listings.</small>
          </article>
        </div>
        <div className="pfmore">
          <section className="hoursbox" data-rv>
            <h2>
              <CalendarClock /> Opening hours
            </h2>
            <table>
              <tbody>
                {week(a.hours).map(([day, t], i) => (
                  <tr key={day} className={today === i ? "today" : ""}>
                    <th scope="row">{day}</th>
                    <td>{t}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <small className="note">Hours are set by the business and may change on public holidays.</small>
          </section>
          <section className="gallerybox" data-rv="right">
            <h2>
              <Camera /> Photo gallery
            </h2>
            <div className="gridpics">
              {pics.map((p, i) => (
                <button type="button" key={p.src} aria-label={"Open " + p.label} onClick={() => { setPic(i); box.current.showModal(); }}>
                  <img src={p.src} alt="" loading="lazy" />
                  <span>{p.label}</span>
                </button>
              ))}
            </div>
          </section>
        </div>
        <dialog ref={box} className="lightbox" aria-label="Photo gallery" onClick={(e) => e.target === box.current && box.current.close()}>
          <button type="button" className="x" aria-label="Close" onClick={() => box.current.close()}>
            <X />
          </button>
          <img src={pics[pic].src} alt={a.name + " " + pics[pic].label.toLowerCase()} decoding="async" fetchPriority="high" />
          <div>
            <button type="button" aria-label="Previous photo" onClick={() => step(-1)}>
              <ChevronLeft />
            </button>
            <span>
              {pics[pic].label} · {pic + 1} / {pics.length}
            </span>
            <button type="button" aria-label="Next photo" onClick={() => step(1)}>
              <ChevronRight />
            </button>
          </div>
        </dialog>
      </section>
      <section className="zone mist revs" id="reviews">
        <h2 data-rv>Reviews and ratings</h2>
        <div className="revgrid">
          <aside className="sum" data-rv="left">
            <strong>{avg}</strong>
            <Stars value={avg} />
            <small>Based on {total} ratings</small>
            {[5, 4, 3, 2, 1].map((n) => (
              <div key={n} className="bar">
                <span>{n} ★</span>
                <i>
                  <u style={{ width: (counts[n - 1] / total) * 100 + "%" }} />
                </i>
                <small>{counts[n - 1]}</small>
              </div>
            ))}
          </aside>
          <div className="revlist" data-rv="right">
            {list.map((v) => (
              <article key={v.id} className={v.who === "You" ? "mine" : ""}>
                <header>
                  <span className="av">{v.name[0]}</span>
                  <div>
                    <b>{v.name}</b>
                    <small>
                      {v.who} · {v.when}
                    </small>
                  </div>
                  <Stars value={v.stars} />
                </header>
                <p>{v.text}</p>
              </article>
            ))}
            <form onSubmit={send} noValidate className="revform">
              <h3>Leave a review</h3>
              <label>
                Your name
                <input value={form.name} maxLength={40} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              </label>
              <fieldset className="starpick">
                <legend>Your rating</legend>
                {[1, 2, 3, 4, 5].map((n) => (
                  <button type="button" key={n} aria-label={n + (n === 1 ? " star" : " stars")} aria-pressed={form.stars >= n} onClick={() => setForm({ ...form, stars: n })}>
                    ★
                  </button>
                ))}
              </fieldset>
              <label>
                Your review
                <textarea value={form.text} maxLength={400} onChange={(e) => setForm({ ...form, text: e.target.value })} placeholder="How was your experience?" />
              </label>
              <strong role="alert">{err}</strong>
              {thanks && <strong role="status" className="thanks">Thank you. Your review is saved on this device.</strong>}
              <button>Post review</button>
              <small className="note">Other reviews on example listings are samples.</small>
            </form>
          </div>
        </div>
      </section>
      <section className="zone cream">
        <h2 data-rv>You may also like</h2>
        <Cards list={similar} />
      </section>
    </>
  );
}

const stepNames = ["Business", "Photo", "Package", "Review"];
const testimonials = [
  { name: "Adaeze N.", biz: "Bun & Bliss", text: "Three days after my advert went up, hostel orders doubled. Students now say they found me on Canaan Spotlight." },
  { name: "Tunde A.", biz: "Pulse Gadgets", text: "The Standard package paid for itself in one week. My WhatsApp enquiries are steadier than any group chat post I used to make." },
  { name: "Grace O.", biz: "Glow & Coils", text: "I like that my page looks professional with real reviews. New clients book braiding appointments straight from the listing." },
  { name: "Ifeanyi U.", biz: "InkNest", text: "Printing is busy near deadlines, and now people find me first. The team replied quickly and fixed my photo for free." },
];
const reviewSteps = [
  [ClipboardCheck, "Details check", "We confirm your business name, category, price and contact details are clear and accurate."],
  [ShieldCheck, "Rules check", "We make sure the advert follows our Advertising Rules, with no banned items or misleading claims."],
  [Camera, "Photo check", "Photos must be yours, sharp and honest about what you sell. We may ask you to swap a photo."],
  [BadgeCheck, "Approved and live", "Once approved, your advert goes live for 30 days with a Reviewed badge shoppers can trust."],
];
export function DemoAdvert({ settings }) {
  const [step, go] = useState(0),
    [plan, choose] = useState("standard"),
    [error, warn] = useState(""),
    [d, set] = useState({ name: "", category: settings.categories[0], description: "", location: "Canaanland", price: "", hours: "", photo: "" });
  const input = (k) => ({ name: k, value: d[k], onChange: (e) => set({ ...d, [k]: e.target.value }) });
  const picked = plans.find((p) => p.id === plan);
  useEffect(() => {
    const p = new URLSearchParams(location.search).get("plan");
    if (plans.some((x) => x.id === p)) choose(p);
  }, []);
  function next(e) {
    e.preventDefault();
    if (step === 0 && ["name", "description", "location"].some((k) => !d[k].trim()))
      return warn("Please add a business name, description and location.");
    warn("");
    go(Math.min(step + 1, 3));
  }
  return (
    <>
      <section className="adhero">
        <i className="orb one" />
        <i className="orb two" />
        <div className="wrap">
          <div data-rv="left">
            <b className="eyebrow">
              <Sparkles /> FOR BUSINESS OWNERS
            </b>
            <h1>
              Put Your Business in the <em>Spotlight</em>
            </h1>
            <p>Reach thousands of students and staff in Canaanland, right when they are looking for what you sell.</p>
            <div className="actions">
              <a className="btn" href="#packages">
                See Our Packages <ArrowRight />
              </a>
              <a className="btn ghost" href="/rules">
                Read the Advertising Rules
              </a>
            </div>
          </div>
          <div className="mock" aria-hidden="true" data-rv="right">
            <div className="mockcard">
              <img src="/api/store?id=local-0-0" alt="" />
              <b>Cakes &amp; Pastries</b>
              <h3>Sweet Crumbs</h3>
              <Stars value={4.8} />
              <p>From ₦1,500</p>
            </div>
            <span className="float one">
              <Eye /> 128 views today
            </span>
            <span className="float two">
              <MessageCircle /> New enquiry
            </span>
          </div>
        </div>
      </section>
      <section className="zone cream plans" id="packages">
        <h2 data-rv>Choose your package</h2>
        <div className="planrow">
          {plans.map((p, i) => (
            <article key={p.id} className={"plan" + (p.popular ? " pop" : "") + (plan === p.id ? " on" : "")} data-rv style={{ "--d": i * 0.12 + "s" }}>
              <span className="ptag">{p.tag}</span>
              <h3>{p.name}</h3>
              <strong>
                {naira(p.price)}
                <small> / 30 days</small>
              </strong>
              <p>{p.blurb}</p>
              <ul>
                {p.perks.map((x) => (
                  <li key={x}>
                    <Check /> {x}
                  </li>
                ))}
              </ul>
              <a className="planbtn" href={"/pay?plan=" + p.id}>
                Choose {p.name}
              </a>
            </article>
          ))}
        </div>
        <p className="lead" data-rv>
          Not sure what is allowed? <a href="/rules">Read the Advertising Rules</a>
        </p>
      </section>
      <section className="zone cream voices" id="stories">
        <h2 data-rv>What advertisers say</h2>
        <p className="lead" data-rv>
          Business owners across Canaanland on getting seen by students and staff.
        </p>
        <div className="voicegrid">
          {testimonials.map((t, i) => (
            <figure key={t.name} className="voice" data-rv style={{ "--d": i * 0.1 + "s" }}>
              <Quote />
              <blockquote>{t.text}</blockquote>
              <Stars value={5} />
              <figcaption>
                <span className="av">{t.name[0]}</span>
                <span>
                  <b>{t.name}</b>
                  <small>{t.biz}</small>
                </span>
              </figcaption>
            </figure>
          ))}
        </div>
      </section>
      <section className="zone mist review" id="review">
        <h2 data-rv>How we review adverts</h2>
        <p className="lead" data-rv>
          Every advert is checked by a person before it goes live, so shoppers can trust what they see.
        </p>
        <ol className="checks">
          {reviewSteps.map(([Icon, t, body], i) => (
            <li key={t} data-rv style={{ "--d": i * 0.1 + "s" }}>
              <span className="ico">
                <Icon />
              </span>
              <small>Step {i + 1}</small>
              <h3>{t}</h3>
              <p>{body}</p>
            </li>
          ))}
        </ol>
        <p className="lead" data-rv>
          Most adverts are reviewed within one working day. <a href="/rules">Read the Advertising Rules</a>
        </p>
      </section>
      <section className="zone mist" id="build">
        <h2 data-rv>Build your advert</h2>
        <ol className="progress">
          {stepNames.map((s, i) => (
            <li key={s} aria-current={i === step ? "step" : undefined}>
              {i + 1}. {s}
            </li>
          ))}
        </ol>
        <div className="split">
          <form onSubmit={next} noValidate>
            <fieldset>
              {step === 0 && (
                <>
                  <label>
                    Business name
                    <input {...input("name")} maxLength={80} />
                  </label>
                  <label>
                    Category
                    <select {...input("category")}>
                      {settings.categories.map((c) => (
                        <option key={c}>{c}</option>
                      ))}
                    </select>
                  </label>
                  <label>
                    Description ({d.description.length}/300)
                    <textarea {...input("description")} maxLength={300} />
                  </label>
                  <label>
                    Location
                    <input {...input("location")} maxLength={120} />
                  </label>
                  <label>
                    Prices (optional)
                    <input {...input("price")} maxLength={60} placeholder="From ₦2,000" />
                  </label>
                  <label>
                    Opening hours (optional)
                    <input {...input("hours")} maxLength={60} placeholder="Mon to Sat, 9am to 6pm" />
                  </label>
                </>
              )}
              {step === 1 && (
                <label>
                  Photo (optional, stays on your device)
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={(e) => {
                      const f = e.target.files[0];
                      if (d.photo) URL.revokeObjectURL(d.photo);
                      set({ ...d, photo: f ? URL.createObjectURL(f) : "" });
                    }}
                  />
                </label>
              )}
              {step === 2 && (
                <div className="picks">
                  {plans.map((p) => (
                    <label key={p.id} className={"planpick" + (plan === p.id ? " on" : "")}>
                      <input type="radio" name="plan" checked={plan === p.id} onChange={() => choose(p.id)} />
                      <span>
                        <b>{p.name}</b>
                        <small>{p.perks[1]}</small>
                      </span>
                      <strong>{naira(p.price)}</strong>
                    </label>
                  ))}
                  <small>30 days. No automatic renewal. Online payment is not active yet.</small>
                </div>
              )}
              {step === 3 && (
                <div id="preview">
                  <h3>Your preview is ready</h3>
                  <p>
                    {picked.name} package · {naira(picked.price)} for 30 days. Next, look over the payment step.
                  </p>
                  <a className="btn" href={"/pay?plan=" + plan}>
                    Continue to payment options
                  </a>
                </div>
              )}
              <strong role="alert">{error}</strong>
              <div className="actions">
                {step > 0 && (
                  <button type="button" className="gold" onClick={() => go(step - 1)}>
                    Back
                  </button>
                )}
                {step < 3 && <button>Continue</button>}
              </div>
            </fieldset>
          </form>
          <aside aria-label="Live preview">
            <b>Live preview</b>
            <div className="tile">
              <div className="cover">{d.photo ? <img src={d.photo} alt="Your advert" /> : <div className="blank">Your photo</div>}</div>
              <div className="copy">
                <b>{d.category}</b>
                <h3>{d.name || "Your business name"}</h3>
                <p>{d.description || "Your description appears here."}</p>
                <div className="price">{[d.location, d.price, d.hours].filter(Boolean).join(" · ")}</div>
              </div>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}

export function About() {
    const shots = ["sample0", "local-9-0", "sample3", "local-6-1"];
  const card = (m, i) => (
    <article key={m.role + i} className="member" style={{ "--d": (i % 4) * 0.1 + "s" }} data-rv>
      <span className="face">{m.photo ? <img src={m.photo} alt={m.name} /> : <Users />}</span>
      <h3>{m.name}</h3>
      <small>{m.role}</small>
    </article>
  );
  return (
    <>
      <section className="abhero">
        <i className="orb one" />
        <i className="orb two" />
        <div className="wrap">
          <div data-rv="left">
            <b className="eyebrow">
              <Sparkles /> ABOUT CANAAN SPOTLIGHT
            </b>
            <h1>
              Helping campus businesses <em>get seen</em>
            </h1>
            <p>
              We bring every student-friendly shop, service and creator in Canaanland into one place, so businesses grow and the community always knows who to call.
            </p>
            <div className="actions">
              <a className="btn" href="/businesses">
                Explore Businesses <ArrowRight />
              </a>
              <a className="btn ghost" href="/advertise">
                Advertise With Us
              </a>
            </div>
            <div className="facts3">
              {[
                [9000, "+", "students"],
                [1000, "+", "faculty and staff"],
                [demos.length, "", "businesses listed"],
              ].map(([n, x, t]) => (
                <div key={t}>
                  <strong>
                    <Count to={n} suffix={x} />
                  </strong>
                  {t}
                </div>
              ))}
            </div>
          </div>
          <div className="collage" aria-hidden="true" data-rv="right">
            {shots.map((id, i) => (
              <img key={id} src={"/api/store?id=" + id} alt="" style={{ "--i": i }} />
            ))}
            <span className="float one">
              <BadgeCheck /> Reviewed adverts
            </span>
            <span className="float two">
              <Heart /> Loved by students
            </span>
          </div>
        </div>
      </section>
      <section className="zone cream story">
        <div className="duo">
          {[
            [Lightbulb, "The problem", "Finding a nearby business often means searching through many group chats, and small businesses are easy to miss."],
            [Store, "Our solution", "A simple directory that brings local offers into one place for students, faculty and staff."],
          ].map(([Icon, t, body], i) => (
            <article key={t} data-rv style={{ "--d": i * 0.12 + "s" }}>
              <span className="ico">
                <Icon />
              </span>
              <h3>{t}</h3>
              <p>{body}</p>
            </article>
          ))}
        </div>
        <div className="duo big">
          {[
            [Target, "Our mission", "To connect businesses with the Covenant University community through an affordable and trusted advertising platform that increases their visibility and helps students, faculty and staff easily find the products and services they need."],
            [Eye, "Our vision", "To become the leading campus advertising platform in Nigeria, where every business, big or small, has the opportunity to be seen and to grow."],
          ].map(([Icon, t, body], i) => (
            <article key={t} data-rv style={{ "--d": i * 0.12 + "s" }}>
              <span className="ico">
                <Icon />
              </span>
              <h3>{t}</h3>
              <p>{body}</p>
            </article>
          ))}
        </div>
      </section>
      <HowItWorks id="how" title="How it works for shoppers" note="Find what you need and reach out in minutes." steps={shopperSteps} />
      <HowItWorks title="How it works for business owners" note="From idea to live listing in four simple steps." steps={ownerSteps} tone="cream" />
      <section className="zone mist teamzone">
        <h2 data-rv>Meet the team</h2>
        <p className="lead" data-rv>
          Twelve students building a better way for campus to discover local businesses.
        </p>
        <div className="teamgrid">{[...team.lead, ...team.more].map(card)}</div>
      </section>
      <section className="zone cta">
        <h2 data-rv>Be part of the Canaan Spotlight community</h2>
        <p data-rv>Join our WhatsApp community for new listings and campus offers.</p>
        <div className="actions" data-rv>
          <a className="btn" href={community}>
            Join our community
          </a>
          <a className="btn ghost" href="/contact">
            Contact us
          </a>
        </div>
      </section>
    </>
  );
}

const subjects = ["Advertise with us", "Question about a business", "Report a listing", "Partnership", "Something else"];
export function Contact({ enabled, rules }) {
  const [name, setName] = useState(""),
    [subject, pick] = useState(subjects[0]),
    [message, setMessage] = useState("");
  const faqs = [
    ["How much does an advert cost?", enabled ? "₦1,000 for 30 days. Renew manually by WhatsApp." : "Packages start at ₦1,000 for 30 days. Online payment is not active yet."],
    ["How do I get listed?", enabled ? "Complete the Advertise form. Our team checks your payment and reviews the advert." : "Preview your advert on the Advertise page, then message us on WhatsApp."],
    ["What can I advertise?", rules],
    ["How do I report a listing?", "Choose “Report a listing” in the form on this page, or send its link to us on WhatsApp."],
  ];
  return (
    <>
      <PageHero compact eyebrow="CONTACT US" title="Let’s talk" lead="Questions, ideas or a listing to report? WhatsApp is the fastest way to reach us." />
      <section className="zone cream reachzone">
        <div className="reach">
          {[
            [MessageCircle, "WhatsApp", "Chat with us now", chat, "main"],
            [Phone, "Call", phone, "tel:" + phone],
            [Mail, "Email", email, "mailto:" + email],
            [Users, "Community", "Join our WhatsApp group", community],
          ].map(([Icon, t, sub, href, k], i) => (
            <a key={t} href={href} className={k || ""} data-rv style={{ "--d": i * 0.1 + "s" }}>
              <span>
                <Icon />
              </span>
              <b>{t}</b>
              <small>{sub}</small>
            </a>
          ))}
        </div>
      </section>
      <section className="zone mist">
        <div className="split">
          <form
            className="contactform"
            data-rv="left"
            onSubmit={(e) => {
              e.preventDefault();
              location.assign(ask("Hello, my name is " + name + ". Subject: " + subject + ". " + message));
            }}
          >
            <h2>Send us a message</h2>
            <p>It opens WhatsApp with your message ready to send.</p>
            <label>
              Your name
              <input required value={name} onChange={(e) => setName(e.target.value)} maxLength={60} />
            </label>
            <label>
              Subject
              <select value={subject} onChange={(e) => pick(e.target.value)}>
                {subjects.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </label>
            <label>
              Message
              <textarea required value={message} onChange={(e) => setMessage(e.target.value)} maxLength={500} />
            </label>
            <button>
              Continue on WhatsApp <ArrowRight />
            </button>
          </form>
          <div data-rv="right">
            <h2 id="faq">Frequently asked questions</h2>
            {faqs.map(([q, a]) => (
              <details key={q}>
                <summary>{q}</summary>
                <p>{a}</p>
              </details>
            ))}
            <article className="find">
              <MapPin />
              <div>
                <b>Find us</b>
                <p>Canaanland, Nigeria. We serve the whole Covenant University community.</p>
              </div>
            </article>
          </div>
        </div>
      </section>
    </>
  );
}
