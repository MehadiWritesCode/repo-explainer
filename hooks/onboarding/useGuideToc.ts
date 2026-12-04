"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { extractToc } from "@/lib/onboarding/markdown";

export function useGuideToc(markdown: string) {
  const [activeId, setActiveId] = useState("");
  const articleRef = useRef<HTMLDivElement>(null);

  const toc = useMemo(() => extractToc(markdown), [markdown]);

  // Scroll-spy
  useEffect(() => {
    const root = articleRef.current;
    if (!root || toc.length === 0) return;

    const headings = toc
      .map((t) => root.querySelector<HTMLElement>(`[id="${CSS.escape(t.id)}"]`))
      .filter((el): el is HTMLElement => !!el);

    if (headings.length === 0) return;
    setActiveId(headings[0].id);

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActiveId(visible[0].target.id);
      },
      { rootMargin: "-90px 0px -70% 0px", threshold: 0 },
    );

    headings.forEach((h) => observer.observe(h));
    return () => observer.disconnect();
  }, [toc]);

  const jumpTo = useCallback((id: string) => {
    document
      .getElementById(id)
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
    setActiveId(id);
  }, []);

  return { toc, activeId, articleRef, jumpTo };
}
