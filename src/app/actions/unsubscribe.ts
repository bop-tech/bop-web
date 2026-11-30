"use server";

import { unsubscribe, verifyUnsubscribeToken } from "@/lib/unsubscribe";

export async function confirmUnsubscribe(token: unknown): Promise<{ ok: boolean }> {
  const id = verifyUnsubscribeToken(token);
  if (!id) return { ok: false };
  try {
    await unsubscribe(id);
    return { ok: true };
  } catch (err) {
    console.error("[unsubscribe] failed", err);
    return { ok: false };
  }
}
