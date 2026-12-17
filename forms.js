import { useEffect, useState } from "react";
import { phone, chat } from "./settings.mjs";
function Form({ op, children, label = "Save changes" }) {
  const [msg, set] = useState(""),
    [busy, wait] = useState(false);
  async function send(e) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const action = e.nativeEvent.submitter?.value || op;
    if (
      action === "remove" &&
      !confirm("Permanently remove this listing and its images?")
    )
      return;
    let total = 0;
    for (const f of data.values())
      if (f.size && (f.size > 1500000 || (total += f.size) > 4000000))
        return set("Use up to 1.5 MB per image and 4 MB in total.");
    wait(true);
    try {
      const r = await fetch("/api/action?op=" + action, {
        method: "POST",
        headers: { "x-site": "spotlight" },
        body: data,
      });
      const result = await r.json();
      if (result.url) {
        location.assign(result.url);
        return;
      }
      set(result.message);
      if (r.ok && op === "submit") e.target.reset();
    } catch {
      set("Request interrupted. Please check with us before retrying.");
    }
    wait(false);
  }
  return (
    <form onSubmit={send}>
      <fieldset disabled={busy}>
        {children}
        <div className="actions">
          <button>{busy ? "Please wait…" : label}</button>
          {op === "edit" && (
            <button className="gold" value="remove" formNoValidate>
              Remove
            </button>
          )}
        </div>
        <strong role="status">{msg}</strong>
      </fieldset>
    </form>
  );
}
function Photo({ name, children, required = false }) {
  return (
    <label>
      {children}
      <input
        type="file"
        name={name}
        required={required}
        accept="image/png,image/jpeg,image/webp"
      />
    </label>
  );
}
function Fields({ categories, a = {} }) {
  return (
    <>
      {Object.entries({
        name: "Business name",
        phone: "WhatsApp and call number",
        location: "Location",
        hours: "Opening hours",
        price: "Prices",
      }).map(([k, v]) => (
        <label key={k}>
          {v}
          <input
            required
            name={k}
            type={k === "phone" ? "tel" : "text"}
            readOnly={k === "phone" && a.sample}
            pattern={
              k === "phone" && !a.sample ? "0[789][01][0-9]{8}" : undefined
            }
            defaultValue={a[k]}
            maxLength={
              { name: 80, hours: 100, location: 140, price: 120 }[k] || 11
            }
          />
        </label>
      ))}
      <label>
        Category
        <select name="category" defaultValue={a.category}>
          {categories.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
      </label>
      <label>
        Description
        <textarea
          required
          name="description"
          maxLength={800}
          defaultValue={a.description}
        />
      </label>
      <b>JPEG, PNG or WebP · 1.5 MB each, 4 MB total</b>
      <Photo required={!a.id} name="photo">
        {a.id ? "Replace main photo" : "Main photo"}
      </Photo>
      <Photo name="second">Second photo (optional)</Photo>
    </>
  );
}
function Preview({ categories }) {
  const [listing, show] = useState(null);
  return (
    <>
      <h2>Preview a sample listing</h2>
      <p>
        This is a non-commercial demo. Use fictional details. Your preview stays
        on this device and disappears when you leave the page. No payments or
        publication.
      </p>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const data = Object.fromEntries(new FormData(e.currentTarget));
          if (listing?.photo) URL.revokeObjectURL(listing.photo);
          show({
            ...data,
            photo: data.photo.size ? URL.createObjectURL(data.photo) : null,
          });
          requestAnimationFrame(() =>
            document.getElementById("preview")?.focus(),
          );
        }}
      >
        <fieldset>
          <label>
            Business name
            <input name="name" required maxLength={80} />
          </label>
          <label>
            Category
            <select name="category">
              {categories.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </label>
          <label>
            Description
            <textarea name="description" required maxLength={800} />
          </label>
          <label>
            Location
            <input name="location" required maxLength={120} />
          </label>
          <Photo name="photo">Sample photo (optional)</Photo>
          <button>Preview listing</button>
        </fieldset>
      </form>
      {listing && (
        <article id="preview" tabIndex={-1} className="max-w-lg break-words">
          <b>Sample · {listing.category}</b>
          {listing.photo && (
            <img
              src={listing.photo}
              alt="Listing preview"
              className="max-h-64 rounded-xl"
            />
          )}
          <h3>{listing.name}</h3>
          <p>{listing.description}</p>
          {listing.location}
        </article>
      )}
    </>
  );
}
export function Advert({ settings, enabled, test, reference }) {
  const [method, choose] = useState("Pay on contact");
  if (!enabled) return <Preview categories={settings.categories} />;
  return (
    <>
      <h2>₦1,000 for 30 days</h2>
      <p>
        Reach over 9,000 students and over 1,000 faculty and staff. Show your
        products in search and take enquiries directly by phone and WhatsApp.
        Your 30 days start on approval. No automatic renewal.
      </p>
      {reference && (
        <Form op="verify" label="Verify Paystack test transaction">
          <input type="hidden" name="reference" value={reference} />
        </Form>
      )}
      {!enabled && (
        <p>
          Online submissions are awaiting setup. Contact us directly to request
          an advert.
        </p>
      )}
      <Form op="submit" label="Request advert">
        <label>
          Contact email (private)
          <input name="email" type="email" required />
        </label>
        <Fields categories={settings.categories} />
        <label>
          Payment choice
          <select
            value={method}
            onChange={(e) => choose(e.target.value)}
            name="method"
          >
            <option>Pay on contact</option>
            <option disabled={!settings.bank} value="Bank transfer">
              Bank transfer {!settings.bank && "· awaiting account details"}
            </option>
            <option value="Paystack" disabled={!test}>
              Paystack · test only {!test && "(unavailable)"}
            </option>
          </select>
        </label>
        {method === "Bank transfer" ? (
          <>
            <b>{settings.bank}</b>
            <Photo required name="proof">
              Transfer receipt (private)
            </Photo>
          </>
        ) : method === "Paystack" ? (
          <b>
            Test only. Return here to verify your transaction. Real payment is
            still required.
          </b>
        ) : (
          <>
            <b>Payment pending</b>
            <div className="actions">
              <a className="btn" href={"tel:" + phone}>
                Call {phone}
              </a>
              <a className="btn gold" href={chat}>
                WhatsApp
              </a>
            </div>
          </>
        )}
        <label>
          <input type="checkbox" required name="rules" />
          <span>
            I accept the{" "}
            <a href="/terms" target="_blank">
              terms
            </a>{" "}
            and{" "}
            <a href="/rules" target="_blank">
              advertising rules
            </a>{" "}
            and have read the{" "}
            <a href="/privacy" target="_blank">
              privacy policy
            </a>
            .
          </span>
        </label>
      </Form>
    </>
  );
}
export function Admin({ manager, ads, settings: s, enabled }) {
  if (!enabled)
    return <p>Admin access is disabled in this non-commercial demo.</p>;
  if (!manager)
    return (
      <>
        {!enabled && <p>Admin sign-in is awaiting Supabase setup.</p>}
        <Form op="login" label="Sign in">
          <label>
            Email
            <input type="email" name="email" required />
          </label>
          <label>
            Password
            <input type="password" name="password" required />
          </label>
        </Form>
      </>
    );
  return (
    <>
      <Form op="logout" label="Sign out" />
      <h2>Adverts</h2>
      {ads.map((a) => (
        <details key={a.id}>
          <summary>
            {a.name} ·{" "}
            {a.sample ? "Sample" : a.paid ? "Paid" : "Payment pending"} ·{" "}
            {Date.parse(a.expires) < Date.now() ? "Expired" : a.status} ·{" "}
            {a.views} views · {a.clicks} WhatsApp clicks
          </summary>
          <p>
            {a.email} · {a.method} {a.verified && "· Test verified only"}
          </p>
          {a.proof && (
            <a href={a.proof} target="_blank">
              Review private transfer receipt
            </a>
          )}
          {[a.photo, a.second].filter(Boolean).map((src) => (
            <img key={src} width="220" src={src} alt="Advert" />
          ))}
          <Form op="edit">
            <input name="id" type="hidden" value={a.id} />
            <input name="revision" type="hidden" value={a.revision} />
            <label>
              Status
              <select name="status" defaultValue={a.status}>
                <option>pending</option>
                <option>approved</option>
                <option>rejected</option>
              </select>
            </label>
            <label>
              <input type="checkbox" name="paid" defaultChecked={a.paid} />
              {a.sample ? "Sample payment" : "I confirm real payment received"}
            </label>
            <label>
              <input
                type="checkbox"
                name="featured"
                defaultChecked={a.featured}
              />
              Feature on homepage
            </label>
            {!a.sample && (
              <label>
                Expiry in Lagos (blank starts 30 days on first approval)
                <input
                  type="date"
                  name="expires"
                  defaultValue={
                    a.expires
                      ? new Date(Date.parse(a.expires) + 3600000)
                          .toISOString()
                          .slice(0, 10)
                      : ""
                  }
                />
              </label>
            )}
            <Fields categories={s.categories} a={a} />
          </Form>
        </details>
      ))}
      <details>
        <summary>Bank details, categories and team</summary>
        <Form op="settings">
          <label>
            Public transfer instructions (leave blank to disable)
            <textarea name="bank" defaultValue={s.bank} maxLength={250} />
          </label>
          {s.categories.map((c, i) => (
            <label key={i}>
              Category {i + 1}
              <input required name={"cat" + i} defaultValue={c} />
            </label>
          ))}
          <label>
            New category
            <input name="extra" />
          </label>
          {s.team.map((m, i) => (
            <div key={i}>
              <img src={m.photo} alt="" width="90" />
              <label>
                Name
                <input required name={"name" + i} defaultValue={m.name} />
              </label>
              <label>
                Role
                <input required name={"role" + i} defaultValue={m.role} />
              </label>
              <Photo name={"avatar" + i}>Replace avatar</Photo>
              <label>
                Sample
                <input
                  name={"sample" + i}
                  type="checkbox"
                  defaultChecked={m.sample}
                />
              </label>
            </div>
          ))}
        </Form>
      </details>
    </>
  );
}
