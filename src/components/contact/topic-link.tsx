"use client";

import type { ReactNode } from "react";

/** Link na formu s unaprijed izabranom temom (?tema=…#poruka), bez ponovnog učitavanja stranice. */
export function TopicLink({ topic, className, children }: { topic: string; className?: string; children: ReactNode }) {
  return (
    <a
      href={`?tema=${topic}#poruka`}
      className={className}
      onClick={(e) => {
        e.preventDefault();
        history.replaceState(null, "", `?tema=${topic}#poruka`);
        window.dispatchEvent(new Event("bt:topic"));
        document.getElementById("poruka")?.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
        document.getElementById("ct-message")?.focus({ preventScroll: true });
      }}
    >
      {children}
    </a>
  );
}
