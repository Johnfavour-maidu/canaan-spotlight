import { useEffect } from "react";
import "@fontsource-variable/outfit/index.css";
import "../style.css";
import "../demo.css";
import "../market.css";
import "../premium.css";
import "../premium-pages.css";
import "../round4.css";
export default function App({ Component, pageProps }) {
  useEffect(() => {
    if (
      !("IntersectionObserver" in window) ||
      matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    const root = document.documentElement,
      io = new IntersectionObserver(
        (list) =>
          list.forEach((e) => {
            if (e.isIntersecting) {
              const el = e.target,
                wait = parseFloat(el.style.getPropertyValue("--d")) || 0;
              el.classList.add("in");
              io.unobserve(el);
              setTimeout(() => el.removeAttribute("data-rv"), (wait + 1.3) * 1000);
            }
          }),
        { threshold: 0.12, rootMargin: "0px 0px -6% 0px" },
      ),
      seen = new WeakSet(),
      auto =
        ".zone > h2, .zone > .lead, .zone > .row, .plan, .member, .reach a, .duo article, .howsteps > div, .voice, .checks li, .payopt, .faq details, .hoursbox, .gallerybox, .cta .actions, .blocks > *, .foot .fgrid > *",
      scan = () => {
        document.querySelectorAll(auto).forEach((el) => {
          if (el.hasAttribute("data-rv") || seen.has(el) || el.getBoundingClientRect().top < innerHeight) return;
          el.setAttribute("data-rv", "");
          el.style.setProperty("--d", ([...el.parentNode.children].indexOf(el) % 4) * 0.08 + "s");
        });
        document.querySelectorAll("[data-rv]").forEach((el) => {
          if (!seen.has(el)) (seen.add(el), io.observe(el));
        });
      };
    root.classList.add("rv-on");
    scan();
    const watch = new MutationObserver(scan);
    watch.observe(document.body, { childList: true, subtree: true });
    return () => {
      watch.disconnect();
      io.disconnect();
      root.classList.remove("rv-on");
    };
  }, []);
  return <Component {...pageProps} />;
}
