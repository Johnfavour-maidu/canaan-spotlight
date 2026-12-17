import { useState, useEffect } from "react";
import { MapPin, Clock, Tag, Share2, Search, ArrowRight, LayoutGrid } from "lucide-react";
import { phone, chat, community } from "./settings.mjs";

const ask = (text) => chat + "?text=" + encodeURIComponent(text);

export function Cards({ list }) {
  return (
    <div className="grid grid-cols-2 gap-3 md:gap-5 lg:grid-cols-4">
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
  );
}

export function Directory({ ads, settings, q, category }) {
  const [text, type] = useState(q),
    [cat, pick] = useState(category),
    [sort, order] = useState("Newest");
  const cost = (a) => Number(a.price.replace(/[^0-9]/g, "")) || 0;
  const list = ads.filter(
    (a) =>
      (!cat || a.category === cat) &&
      [a.name, a.description, a.category, a.location]
        .join(" ")
        .toLowerCase()
        .includes(text.trim().toLowerCase()),
  );
  if (sort !== "Newest")
    list.sort((a, b) => (sort === "Price: low" ? 1 : -1) * (cost(a) - cost(b)));
  return (
    <>
      <p>Find food, services and more around campus.</p>
      <form className="search" action="/businesses">
        <Search />
        <input aria-label="Search businesses" name="q" value={text} onChange={(e) => type(e.target.value)} placeholder="Search for businesses, products or services..." />
        <label>
          <LayoutGrid />
          <select name="category" aria-label="Category" value={cat} onChange={(e) => pick(e.target.value)}>
            <option value="">All Categories</option>
            {settings.categories.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </label>
        <button>
          Search <ArrowRight />
        </button>
      </form>
      <div className="chips">
        {["", ...settings.categories].map((c) => (
          <button type="button" key={c} aria-pressed={cat === c} onClick={() => pick(c)}>
            {c || "All"}
          </button>
        ))}
      </div>
      <div className="row wraps">
        <strong role="status">
          {list.length} {list.length === 1 ? "business" : "businesses"}
          {cat && " in " + cat}
        </strong>
        <div className="chips">
          {["Newest", "Price: low", "Price: high"].map((s) => (
            <button type="button" key={s} aria-pressed={sort === s} onClick={() => order(s)}>
              {s}
            </button>
          ))}
        </div>
      </div>
      <Cards list={list} />
      {!list.length && (
        <div className="empty">
          <Search />
          <p>No businesses found. Try another word or category.</p>
          <a href="/businesses">Clear filters</a>
        </div>
      )}
    </>
  );
}

function openNow() {
  const now = new Date(Date.now() + 3600000);
  const day = now.getUTCDay(),
    hour = now.getUTCHours();
  return day > 0 && hour >= 9 && hour < 18;
}

export function SampleProfile({ a, ads }) {
  const [note, say] = useState(""),
    [open, check] = useState(null);
  useEffect(() => check(openNow()), []);
  const similar = ads.filter((x) => x.id !== a.id).slice(0, 4);
  async function share() {
    try {
      if (navigator.share) await navigator.share({ title: a.name, url: location.href });
      else {
        await navigator.clipboard.writeText(location.href);
        say("Link copied");
      }
    } catch {}
  }
  return (
    <>
      <div className="profile">
        <div>
          <img src={a.photo} alt={a.name} />
        </div>
        <article>
          <a href="/businesses">← Businesses</a>
          <h1>{a.name}</h1>
          <span className="badge">{a.category}</span> <span className="badge alt">Sample</span>
          {open !== null && (
            <span className="badge alt">
              {open ? "Open now" : "Closed now"}
            </span>
          )}
          <p>{a.description}</p>
          <ul className="facts">
            <li><Tag /> {a.price}</li>
            <li><MapPin /> {a.location}</li>
            <li><Clock /> {a.hours}</li>
          </ul>
          <div className="actions">
            <button disabled>WhatsApp (disabled in demo)</button>
            <button disabled>Call (disabled in demo)</button>
            <button className="gold" onClick={share}>
              <Share2 /> Share
            </button>
          </div>
          <strong role="status">{note}</strong>
        </article>
      </div>
      <section>
        <h2>You may also like</h2>
        <Cards list={similar} />
      </section>
    </>
  );
}

export function HomeExtras() {
  return (
    <>
      <section>
        <h2>Why advertise here</h2>
        <div className="grid gap-5 md:grid-cols-3">
          {[
            ["9,000+", "students in the community we want to serve"],
            ["1,000+", "faculty and staff"],
            ["₦1,000", "proposed price for 30 days"],
          ].map(([n, t]) => (
            <article key={n} className="stat">
              <strong>{n}</strong>
              {t}
            </article>
          ))}
        </div>
      </section>
      <section>
        <h2>How it works</h2>
        <div className="grid gap-5 md:grid-cols-2">
          {[
            ["Looking for something?", ["Search by name or category", "Check prices, hours and location", "Call or WhatsApp the business"]],
            ["Own a business?", ["Add your business details and photo", "We review your advert", "Your listing goes live for 30 days"]],
          ].map(([title, steps]) => (
            <article key={title}>
              <h3>{title}</h3>
              <ol className="steps">
                {steps.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ol>
            </article>
          ))}
        </div>
      </section>
      <section className="band">
        <h2>Put your business in the spotlight</h2>
        <p>See how your advert would look in under two minutes.</p>
        <a className="btn gold" href="/advertise">Preview Your Advert</a>
      </section>
    </>
  );
}

const stepNames = ["Business", "Photo", "Package", "Review"];

export function DemoAdvert({ settings }) {
  const [step, go] = useState(0),
    [error, warn] = useState(""),
    [d, set] = useState({ name: "", category: settings.categories[0], description: "", location: "", price: "", hours: "", photo: "" });
  const input = (k) => ({ name: k, value: d[k], onChange: (e) => set({ ...d, [k]: e.target.value }) });
  function next(e) {
    e.preventDefault();
    if (step === 0 && ["name", "description", "location"].some((k) => !d[k].trim()))
      return warn("Please add a business name, description and location.");
    warn("");
    go(Math.min(step + 1, 3));
  }
  return (
    <>
      <p>This is a student project demo. Use made-up details. Nothing is sent, saved or charged.</p>
      <div className="grid gap-4 md:grid-cols-3">
        {["Be easy to find in search and categories", "Show your photo, prices and opening hours", "Let customers reach you by call or WhatsApp"].map((t) => (
          <article key={t}>{t}</article>
        ))}
      </div>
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
                <label>Business name<input {...input("name")} maxLength={80} /></label>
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
                <label>Location<input {...input("location")} maxLength={120} /></label>
                <label>Prices (optional)<input {...input("price")} maxLength={60} placeholder="From ₦2,000" /></label>
                <label>Opening hours (optional)<input {...input("hours")} maxLength={60} placeholder="Mon to Sat, 9am to 6pm" /></label>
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
              <div className="price">
                <h3>Monthly listing</h3>
                <strong>₦1,000</strong>
                <span>Proposed price for 30 days. No automatic renewal. This demo takes no payments.</span>
              </div>
            )}
            {step === 3 && (
              <div id="preview">
                <h3>Your preview is ready</h3>
                <p>In the full service, an admin would now check your advert and payment before publishing it.</p>
                <a href="/admin">See the demo admin dashboard</a>
              </div>
            )}
            <strong role="alert">{error}</strong>
            <div className="actions">
              {step > 0 && (
                <button type="button" className="gold" onClick={() => go(step - 1)}>Back</button>
              )}
              {step < 3 && <button>Continue</button>}
            </div>
          </fieldset>
        </form>
        <aside aria-label="Live preview">
          <b>Live preview</b>
          <div className="card">
            {d.photo ? <img src={d.photo} alt="Your advert" /> : <div className="blank">Your photo</div>}
            <article>
              <b>{d.category}</b>
              <h3>{d.name || "Your business name"}</h3>
              <p>{d.description || "Your description appears here."}</p>
              {[d.location, d.price, d.hours].filter(Boolean).join(" · ")}
            </article>
          </div>
        </aside>
      </div>
    </>
  );
}

export function DemoAdmin() {
  const [rows, set] = useState([
    ["Sample Snack Hub", "Food and Drinks", "Pending", 0, 0],
    ["Sample Style Room", "Fashion", "Approved", 128, 17],
    ["Sample Print Point", "Printing and Stationery", "Approved", 86, 9],
    ["Sample Gadget Fix", "Phones and Gadgets", "Pending", 0, 0],
  ].map(([name, category, status, views, clicks]) => ({ name, category, status, views, clicks, expires: status === "Approved" ? "Day 30" : "Not started" })));
  const update = (i, status) =>
    set(rows.map((r, n) => (n === i ? { ...r, status, expires: status === "Approved" ? "Day 30" : "Not started" } : r)));
  const total = (k) => rows.reduce((s, r) => s + r[k], 0);
  const count = (s) => rows.filter((r) => r.status === s).length;
  return (
    <>
      <p>Demo dashboard with made-up data. Changes reset when you refresh the page.</p>
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {[
          ["Pending", count("Pending")],
          ["Approved", count("Approved")],
          ["Profile views", total("views")],
          ["WhatsApp clicks", total("clicks")],
        ].map(([t, n]) => (
          <article key={t} className="stat">
            <strong>{n}</strong>
            {t}
          </article>
        ))}
      </div>
      {rows.map((r, i) => (
        <article key={r.name} className="advert">
          <div>
            <h3>{r.name}</h3>
            {r.category} · {r.views} views · {r.clicks} clicks · Expires: {r.expires}
          </div>
          <span className={"badge " + r.status}>{r.status}</span>
          <div className="actions">
            <button onClick={() => update(i, "Approved")}>Approve</button>
            <button className="gold" onClick={() => update(i, "Rejected")}>Reject</button>
          </div>
        </article>
      ))}
    </>
  );
}

export function About({ team }) {
  return (
    <>
      <div className="band photo-band">
        <h2>Helping campus businesses get seen</h2>
        <p>One place to discover offers in Canaanland, Ota.</p>
      </div>
      <div className="grid gap-5 md:grid-cols-2">
        {[
          ["The problem", "Finding a nearby business often means searching through many group chats, and small businesses are easy to miss."],
          ["Our solution", "A simple directory that brings local offers into one place for students, faculty and staff."],
          ["Our mission", "To connect businesses with the Covenant University community through an affordable and trusted advertising platform that increases their visibility and helps students, faculty and staff easily find the products and services they need."],
          ["Our vision", "To become the leading campus advertising platform in Nigeria, where every business, big or small, has the opportunity to be seen and to grow."],
        ].map(([t, body]) => (
          <article key={t}>
            <h3>{t}</h3>
            {body}
          </article>
        ))}
      </div>
      <h2>Our team</h2>
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {team.map((m, i) => (
          <article key={i}>
            <img width="112" src={m.photo} alt="" />
            <h3>{m.name}</h3>
            {m.role} {m.sample && "· Sample"}
          </article>
        ))}
      </div>
      <p><a className="btn" href={community}>Join our community</a></p>
    </>
  );
}

export function Contact({ enabled, rules }) {
  const [name, setName] = useState(""),
    [message, setMessage] = useState("");
  return (
    <div className="split">
      <div>
        <article>
          <h3>Talk to us</h3>
          Canaanland, Ota, Nigeria
          <div className="actions pad">
            <a className="btn" href={"tel:" + phone}>Call {phone}</a>
            <a className="btn gold" href={chat}>WhatsApp</a>
          </div>
          <a href={community}>Join our community ↗</a>
        </article>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            location.assign(ask("Hello, my name is " + name + ". " + message));
          }}
        >
          <fieldset>
            <label>Your name<input required value={name} onChange={(e) => setName(e.target.value)} maxLength={60} /></label>
            <label>Message<textarea required value={message} onChange={(e) => setMessage(e.target.value)} maxLength={500} /></label>
            <button>Continue on WhatsApp</button>
          </fieldset>
        </form>
      </div>
      <div>
        <h2>Frequently asked questions</h2>
        {[
          ["How much does an advert cost?", enabled ? "₦1,000 for 30 days. Renew manually by WhatsApp." : "Proposed price: ₦1,000 for 30 days. This demo does not take payments."],
          ["How do I get listed?", enabled ? "Complete the Advertise form. Our team checks your payment and reviews the advert." : "You can preview an advert on the Advertise page. Public submissions are not open in this demo."],
          ["What can I advertise?", rules],
          ["How do I report a listing?", "Send its link and your concern to us on WhatsApp."],
        ].map(([q, a]) => (
          <details key={q}>
            <summary>{q}</summary>
            <p>{a}</p>
          </details>
        ))}
      </div>
    </div>
  );
}

const legal = {
  privacy: [
    ["What this demo collects", "The advert preview stays in your browser and is not sent to us. Search words appear in the web address and may be logged by the hosting provider."],
    ["WhatsApp", "If you continue to WhatsApp, your message is handled by WhatsApp and reaches our team when you send it."],
    ["Planned full service", "Business details would be shown on approved listings. Contact details used for payment checks would be kept private."],
    ["Your choices", "Contact us to ask for correction or deletion of anything you have sent us."],
  ],
  terms: [
    ["Demo status", "This is a student project. Listings are fictional and no orders, subscriptions or payments are accepted."],
    ["Listing approval", "In the planned service, an admin checks each advert before it appears."],
    ["Duration and renewal", "A listing would run for 30 days with no automatic renewal."],
    ["Refunds and disputes", "Rules will be agreed and published before any payment is accepted."],
  ],
  rules: [
    ["Be accurate", "Give correct prices, contact details and opening hours."],
    ["Use your own photos", "Only upload pictures you have permission to use."],
    ["Removal and reporting", "Adverts that break these rules may be removed. Report a concern through the Contact page."],
  ],
};
const banned = ["Alcohol", "Tobacco", "Unapproved drugs and medicines", "Weapons", "Gambling", "Adult content", "Exam malpractice", "Scams", "Counterfeit goods", "Anything against university rules"];

export function Legal({ page }) {
  return (
    <>
      <b>Draft for review</b>
      {legal[page].map(([t, body]) => (
        <section key={t} className="doc">
          <h3>{t}</h3>
          <p>{body}</p>
        </section>
      ))}
      {page === "rules" && (
        <>
          <h3>Not allowed</h3>
          <ul className="banned">
            {banned.map((b) => (
              <li key={b}>✕ {b}</li>
            ))}
          </ul>
        </>
      )}
      <a href="/contact">Contact us</a>
    </>
  );
}
