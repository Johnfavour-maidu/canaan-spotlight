import { useEffect } from "react";
import "@fontsource-variable/outfit/index.css";
import "../style.css";
import "../demo.css";
import "../market.css";
import "../premium.css";
import "../premium-pages.css";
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
              e.target.classList.add("in");
              io.unobserve(e.target);
            }
          }),
        { threshold: 0.12, rootMargin: "0px 0px -6% 0px" },
      ),
      seen = new WeakSet(),
      scan = () =>
        document.querySelectorAll("[data-rv]").forEach((el) => {
          if (!seen.has(el)) (seen.add(el), io.observe(el));
        });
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
