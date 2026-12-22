"use client";

import { useState } from "react";

/** The friend's code, big enough to read, with a button that copies it. */
export default function CopyCodeButton({ code }: { code: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="invite-code-row">
      <span className="invite-code-text">{code}</span>
      <button
        type="button"
        className="invite-copy-btn"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(code);
            setCopied(true);
          } catch {
            // e.g. the browser didn't allow it. The code is still there to copy by hand.
          }
        }}
      >
        {copied ? "Copied" : "Copy"}
      </button>
    </div>
  );
}
