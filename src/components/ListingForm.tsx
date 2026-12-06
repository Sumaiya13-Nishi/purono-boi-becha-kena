"use client";

import { useRef, useState } from "react";
import { useActionState } from "react";
import type { FormState } from "@/app/actions/auth";
import type { Listing } from "@/db";
import { CATEGORIES, CONDITIONS, LANGUAGES } from "@/lib/constants";
import { LocationSelect } from "./LocationSelect";
import { SubmitButton } from "./SubmitButton";

type Props = {
  action: (prev: FormState, formData: FormData) => Promise<FormState>;
  listing?: Listing;
  existingImages?: string[];
  defaultDivision: string;
  defaultDistrict: string;
  submitLabel: string;
};

export function ListingForm({
  action,
  listing,
  existingImages = [],
  defaultDivision,
  defaultDistrict,
  submitLabel,
}: Props) {
  const [state, formAction] = useActionState<FormState, FormData>(action, undefined);
  const formRef = useRef<HTMLFormElement>(null);
  // Values echoed back by the server after a failed submit (React 19 resets forms).
  const v = (key: string) => state?.values?.[key];
  const [lookupMsg, setLookupMsg] = useState<string | null>(null);
  const [looking, setLooking] = useState(false);

  async function lookupIsbn() {
    const form = formRef.current;
    if (!form) return;
    const isbn = (form.elements.namedItem("isbn") as HTMLInputElement).value;
    setLooking(true);
    setLookupMsg(null);
    try {
      const res = await fetch(`/api/isbn?isbn=${encodeURIComponent(isbn)}`);
      const data = await res.json();
      if (!res.ok) {
        setLookupMsg(data.error ?? "Lookup failed.");
        return;
      }
      (form.elements.namedItem("title") as HTMLInputElement).value = data.title;
      (form.elements.namedItem("author") as HTMLInputElement).value = data.author;
      setLookupMsg("Filled in title and author. Please double-check them.");
    } catch {
      setLookupMsg("Lookup failed. Enter the details manually.");
    } finally {
      setLooking(false);
    }
  }

  return (
    <form key={state?.error ? JSON.stringify(state.values) + state.error : "form"} ref={formRef} action={formAction} className="card space-y-5 p-5 sm:p-6">
      <div>
        <label className="label" htmlFor="isbn">ISBN (optional)</label>
        <div className="flex gap-2">
          <input
            id="isbn"
            name="isbn"
            defaultValue={v("isbn") ?? listing?.isbn ?? ""}
            placeholder="e.g. 9780262033848"
            className="input"
          />
          <button type="button" onClick={lookupIsbn} disabled={looking} className="btn-secondary shrink-0">
            {looking ? "Looking…" : "Autofill"}
          </button>
        </div>
        {lookupMsg && <p className="mt-1 text-xs text-stone-500">{lookupMsg}</p>}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="title">Title</label>
          <input id="title" name="title" required defaultValue={v("title") ?? listing?.title} className="input" />
        </div>
        <div>
          <label className="label" htmlFor="author">Author</label>
          <input id="author" name="author" required defaultValue={v("author") ?? listing?.author} className="input" />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label className="label" htmlFor="category">Category</label>
          <select id="category" name="category" required defaultValue={v("category") ?? listing?.category ?? ""} className="input">
            <option value="" disabled>Select category</option>
            {CATEGORIES.map((c) => (
              <option key={c.value} value={c.value}>{c.label}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="label" htmlFor="language">Language</label>
          <select id="language" name="language" defaultValue={v("language") ?? listing?.language ?? "Bangla"} className="input">
            {LANGUAGES.map((l) => (
              <option key={l} value={l}>{l}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="label" htmlFor="condition">Condition</label>
          <select id="condition" name="condition" required defaultValue={v("condition") ?? listing?.condition ?? ""} className="input">
            <option value="" disabled>Select condition</option>
            {CONDITIONS.map((c) => (
              <option key={c.value} value={c.value}>{c.label}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="price">Price (৳)</label>
          <input
            id="price"
            name="price"
            type="number"
            min={0}
            step={1}
            required
            defaultValue={v("price") ?? listing?.price}
            className="input"
          />
        </div>
        <label className="flex items-center gap-2 self-end pb-2 text-sm">
          <input
            type="checkbox"
            name="negotiable"
            defaultChecked={state?.values ? v("negotiable") === "on" : (listing?.negotiable ?? true)}
            className="h-4 w-4 rounded border-stone-300 text-brand-600"
          />
          Price is negotiable
        </label>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <LocationSelect
          defaultDivision={v("division") ?? listing?.division ?? defaultDivision}
          defaultDistrict={v("district") ?? listing?.district ?? defaultDistrict}
        />
      </div>

      <div>
        <label className="label" htmlFor="description">Description</label>
        <textarea
          id="description"
          name="description"
          rows={5}
          required
          defaultValue={v("description") ?? listing?.description}
          placeholder="Edition, condition details (highlighting, torn pages), why you're selling, delivery options…"
          className="input"
        />
      </div>

      <div>
        <label className="label" htmlFor="images">Photos (up to 4, JPEG/PNG/WebP, 3 MB each)</label>
        {existingImages.length > 0 && (
          <div className="mb-3 flex flex-wrap gap-3">
            {existingImages.map((src) => (
              <label key={src} className="relative block text-xs">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={src} alt="" className="h-24 w-24 rounded-lg object-cover" />
                <span className="mt-1 flex items-center gap-1">
                  <input type="checkbox" name="keepImages" value={src} defaultChecked />
                  Keep
                </span>
              </label>
            ))}
          </div>
        )}
        <input
          id="images"
          name="images"
          type="file"
          multiple
          accept="image/jpeg,image/png,image/webp"
          className="block w-full text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-brand-50 file:px-4 file:py-2 file:font-semibold file:text-brand-700 hover:file:bg-brand-100"
        />
      </div>

      {state?.error && (
        <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
          {state.error}
        </p>
      )}

      <SubmitButton pendingText="Saving…">{submitLabel}</SubmitButton>
    </form>
  );
}
