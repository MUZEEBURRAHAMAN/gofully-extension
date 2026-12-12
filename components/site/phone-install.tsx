"use client";

import { useState } from "react";

/** Phones can't install a Chrome extension, so they get the link to open on a computer instead. */
export function PhoneInstall({ url, size }: { url: string; size: "md" | "lg" }) {
  const [copied, setCopied] = useState(false);
  const send = async () => {
    try {
      if (navigator.share) await navigator.share({ title: "GoFully for Chrome", url });
      else { await navigator.clipboard.writeText(url); setCopied(true); }
    } catch { /* the visitor closed the share sheet */ }
  };
  return (
    <button type="button" onClick={send} className={`gf-cta gf-cta--${size} gf-cta--dark gf-cta--plain gf-cta-phone`}>
      <span aria-live="polite">{copied ? "Link copied" : "Send to my computer"}</span>
    </button>
  );
}
