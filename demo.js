import { useState } from "react";

export function DemoAdmin() {
  const [rows, set] = useState(
    [
      ["Snack Hub", "Food and Drinks", "Pending", 0, 0],
      ["Style Room", "Fashion", "Approved", 128, 17],
      ["Print Point", "Printing and Stationery", "Approved", 86, 9],
      ["Gadget Fix", "Phones and Gadgets", "Pending", 0, 0],
    ].map(([name, category, status, views, clicks]) => ({
      name,
      category,
      status,
      views,
      clicks,
      expires: status === "Approved" ? "Day 30" : "Not started",
    })),
  );
  const update = (i, status) =>
    set(
      rows.map((r, n) =>
        n === i
          ? {
              ...r,
              status,
              expires: status === "Approved" ? "Day 30" : "Not started",
            }
          : r,
      ),
    );
  const total = (k) => rows.reduce((s, r) => s + r[k], 0);
  const count = (s) => rows.filter((r) => r.status === s).length;
  return (
    <>
      <p>
        Dashboard preview with sample data. Changes reset when you refresh the
        page.
      </p>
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
            {r.category} · {r.views} views · {r.clicks} clicks · Expires:{" "}
            {r.expires}
          </div>
          <span className={"badge " + r.status}>{r.status}</span>
          <div className="actions">
            <button onClick={() => update(i, "Approved")}>Approve</button>
            <button className="gold" onClick={() => update(i, "Rejected")}>
              Reject
            </button>
          </div>
        </article>
      ))}
    </>
  );
}
