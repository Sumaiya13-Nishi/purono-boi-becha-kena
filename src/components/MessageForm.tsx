"use client";

import { useActionState, useEffect, useRef } from "react";
import { sendMessage, type MessageState } from "@/app/actions/messages";
import { SubmitButton } from "./SubmitButton";

export function MessageForm({
  listingId,
  toUserId,
  placeholder = "Hi, is this book still available?",
  rows = 3,
}: {
  listingId: string;
  /** Required when the seller is replying to a buyer. */
  toUserId?: string;
  placeholder?: string;
  rows?: number;
}) {
  const [state, action] = useActionState<MessageState, FormData>(sendMessage, undefined);
  const ref = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state?.ok) ref.current?.reset();
  }, [state]);

  return (
    <form ref={ref} action={action} className="space-y-2">
      <input type="hidden" name="listingId" value={listingId} />
      {toUserId && <input type="hidden" name="toUserId" value={toUserId} />}
      <textarea
        name="body"
        rows={rows}
        maxLength={1000}
        required
        defaultValue={state?.error ? state.values?.body : ""}
        placeholder={placeholder}
        className="input resize-none"
      />
      {state?.error && <p className="text-sm text-red-600">{state.error}</p>}
      {state?.ok && <p className="text-sm text-brand-700">Message sent.</p>}
      <SubmitButton pendingText="Sending…">Send message</SubmitButton>
    </form>
  );
}
