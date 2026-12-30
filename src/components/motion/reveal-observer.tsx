"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

export function RevealObserver() {
  const pathname = usePathname();

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const seen = new WeakSet<Element>();
    const observer =
      typeof IntersectionObserver === "undefined"
        ? null
        : new IntersectionObserver(
            (entries) => {
              for (const entry of entries) {
                if (!entry.isIntersecting) continue;
                entry.target.classList.add("is-revealed");
                observer?.unobserve(entry.target);
              }
            },
            { rootMargin: "0px 0px -7% 0px", threshold: 0.12 },
          );

    const register = (root: ParentNode) => {
      root.querySelectorAll("[data-reveal], [data-reveal-media]").forEach((element) => {
        if (seen.has(element)) return;
        seen.add(element);
        if (observer) {
          observer.observe(element);
        } else {
          element.classList.add("is-revealed");
        }
      });
    };

    register(document);
    const mutationObserver =
      typeof MutationObserver === "undefined"
        ? null
        : new MutationObserver(() => register(document));

    mutationObserver?.observe(document.body, { childList: true, subtree: true });

    return () => {
      observer?.disconnect();
      mutationObserver?.disconnect();
    };
  }, [pathname]);

  return null;
}
