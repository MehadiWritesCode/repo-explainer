"use client";
import { useEffect } from "react";

interface MermaidRendererProps {
  diagram: string;
}

export function MermaidRenderer({ diagram }: MermaidRendererProps) {
  useEffect(() => {
    const script = document.createElement("script");
    script.src = "https://cdn.jsdelivr.net/npm/mermaid@10/dist/mermaid.min.js";
    script.async = true;

    script.onload = () => {
      window.mermaid?.contentLoaded?.();
    };

    document.body.appendChild(script);

    return () => {
      // Cleanup is optional - the script can remain loaded
    };
  }, [diagram]);

  return (
    <div className="bg-white rounded-xl border border-slate-200/60 p-6 sm:p-8 shadow-sm overflow-x-auto">
      <div className="mermaid flex justify-center">{diagram}</div>
    </div>
  );
}
