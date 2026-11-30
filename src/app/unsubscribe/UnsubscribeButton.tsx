"use client";

import { useState, useTransition } from "react";
import { confirmUnsubscribe } from "@/app/actions/unsubscribe";

export default function UnsubscribeButton({ token }: { token: string }) {
  const [state, setState] = useState<"idle" | "done" | "error">("idle");
  const [pending, startTransition] = useTransition();

  if (state === "done") {
    return (
      <div role="status" className="unsub-done">
        <p>
          <strong>You’re unsubscribed.</strong> We won’t email you again.
        </p>
        <p lang="ko">수신 거부가 완료되었습니다.</p>
      </div>
    );
  }

  return (
    <>
      <button
        type="button"
        className="unsub-btn"
        disabled={pending}
        onClick={() =>
          startTransition(async () => {
            const result = await confirmUnsubscribe(token).catch(() => ({ ok: false }));
            setState(result.ok ? "done" : "error");
          })
        }
      >
        {pending ? "Unsubscribing…" : "Unsubscribe · 수신거부"}
      </button>
      {state === "error" && (
        <p role="alert" className="unsub-err">
          Something went wrong. Please try again, or write to tech@bop.global.
        </p>
      )}
    </>
  );
}
