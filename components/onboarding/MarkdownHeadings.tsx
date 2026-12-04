import type { ReactNode } from "react";
import { slugify, textOf } from "@/lib/onboarding/markdown";

function H2({ children }: { children?: ReactNode }) {
  return (
    <h2 id={slugify(textOf(children))} className="scroll-mt-24">
      {children}
    </h2>
  );
}

function H3({ children }: { children?: ReactNode }) {
  return (
    <h3 id={slugify(textOf(children))} className="scroll-mt-24">
      {children}
    </h3>
  );
}

export const MD_COMPONENTS = { h2: H2, h3: H3 };
