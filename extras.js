import { useState, useEffect } from "react";
import { chat, phone, email } from "./settings.mjs";
import { plans, naira } from "./shared.mjs";

const methods = ["Card", "Bank transfer", "Pay on contact"];

export function Payment() {
  const [method, pick] = useState(methods[0]),
    [note, say] = useState(""),
    [plan, setPlan] = useState("standard"),
    chosen = plans.find((p) => p.id === plan);
  useEffect(() => {
    const p = new URLSearchParams(location.search).get("plan");
    if (plans.some((x) => x.id === p)) setPlan(p);
  }, []);
  return (
    <>
      <p>Online payment is not active yet. No money will be taken.</p>
      <div className="split">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            say("Payment is not available yet. You have not been charged.");
          }}
        >
          <fieldset>
            <div className="chips">
              {methods.map((m) => (
                <label key={m} style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  <input style={{ width: "auto", minHeight: 0 }} type="radio" name="method" checked={method === m} onChange={() => (pick(m), say(""))} /> {m}
                </label>
              ))}
            </div>
            {method === "Card" && (
              <>
                <label>Card number<input disabled placeholder="0000 0000 0000 0000" /></label>
                <label>Expiry date<input disabled placeholder="MM / YY" /></label>
                <label>Security code<input disabled placeholder="CVV" /></label>
              </>
            )}
            {method === "Bank transfer" && <p>Bank account details are not available yet. Please do not send money.</p>}
            {method === "Pay on contact" && (
              <p>
                <a href={chat}>Message us on WhatsApp</a> to ask about listing your business.
              </p>
            )}
            <button>Pay {naira(chosen.price)}</button>
            <strong role="status">{note}</strong>
          </fieldset>
        </form>
        <article className="price">
          <h3>Order summary</h3>
          <p>{chosen.name} package</p>
          <strong>{naira(chosen.price)}</strong>
          <span>30 days. No automatic renewal.</span>
          <div className="chips">
            {plans.map((p) => (
              <button type="button" key={p.id} aria-pressed={plan === p.id} onClick={() => (setPlan(p.id), say(""))}>
                {p.name}
              </button>
            ))}
          </div>
        </article>
      </div>
    </>
  );
}

const legal = {
  privacy: [
    ["Who we are", "Canaan Spotlight is an independent campus advertising platform for the community in Canaanland, Nigeria. This policy explains what happens to information when you use this website."],
    ["Advert previews", "Details and photos you enter in the advert preview stay in your browser. They are not sent to us or saved, and they disappear when you leave or refresh the page."],
    ["Messages", "The contact form opens WhatsApp with your name and message. We receive them only if you send them, and WhatsApp handles them under its own privacy policy. We use what you send to reply to you and to deal with your request."],
    ["Technical information", "Our hosting provider, Vercel, may record technical information such as your IP address, browser type, the pages you request and words you search for, to run and protect the site."],
    ["Cookies and payments", "We do not use advertising or tracking cookies. We do not collect card or bank details."],
    ["Sharing and keeping information", "We do not sell personal information. We keep messages only as long as we need them to handle your request or meet a legal duty."],
    ["Your rights", "Under the Nigeria Data Protection Act 2023, you may ask to see, correct or delete personal information we hold about you, object to its use or withdraw your consent. You may also complain to the Nigeria Data Protection Commission."],
    ["Young people", "If you are under 18, ask a parent or guardian before sending us personal information."],
  ],
  terms: [
    ["Using this site", "By using Canaan Spotlight you agree to these terms. The platform is independent and is not run or endorsed by Covenant University."],
    ["Example listings", "Some listings are fictional examples. Their prices and details are not offers, and their contact buttons are switched off."],
    ["Fees and duration", "Listings start at ₦1,000 for 30 days, depending on the package, and do not renew automatically. Online payment is not active yet, so this website takes no money."],
    ["Approval", "We check each advert before it appears. We may refuse or remove an advert that breaks the advertising rules."],
    ["Refunds", "This website takes no payments at present. Refund terms will be published here before online payment starts."],
    ["Dealing with businesses", "Any purchase is between you and the business. Confirm the price, availability and seller before you pay. We do not guarantee their goods or services."],
    ["Our responsibility", "We try to keep the site accurate and available but cannot promise that it will always be. Nothing here removes a right or responsibility that the law does not allow us to remove."],
    ["Changes and law", "We may update these terms and will change the date on this page when we do. The laws of the Federal Republic of Nigeria apply."],
  ],
  rules: [
    ["Be accurate", "Give your real business name, correct prices, working contact details and current opening hours."],
    ["Use your own content", "Only upload words, logos and photos that you own or have permission to use."],
    ["Respect people", "No insulting, discriminatory or misleading content, and no personal details of other people without their permission."],
    ["Follow the rules that apply to you", "Your business must be allowed under Nigerian law and university rules."],
    ["Review and removal", "We review adverts and may ask for changes, refuse them or remove them."],
    ["Reporting", "If a listing looks wrong or unsafe, send us its link and your concern."],
  ],
};
const banned = ["Alcohol", "Tobacco", "Unapproved drugs and medicines", "Weapons", "Gambling", "Adult content", "Exam malpractice", "Scams", "Counterfeit goods", "Anything against university rules"];

export function Legal({ page }) {
  return (
    <>
      <p>Last updated: 17 December 2026</p>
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
      <p>
        Questions or requests: <a href={chat}>WhatsApp {phone}</a> or <a href={"mailto:" + email}>{email}</a>.
      </p>
    </>
  );
}
