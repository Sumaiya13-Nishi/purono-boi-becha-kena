"use client";

import Link from "next/link";
import { useActionState } from "react";
import { login, register, type FormState } from "@/app/actions/auth";
import { LocationSelect } from "./LocationSelect";
import { SubmitButton } from "./SubmitButton";

/** Remount the form when a new error arrives so selects pick up echoed defaults. */
const formKey = (state: FormState) => (state?.error ? JSON.stringify(state) : "form");

function ErrorBox({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
      {message}
    </p>
  );
}

export function LoginForm({ next }: { next?: string }) {
  const [state, action] = useActionState<FormState, FormData>(login, undefined);
  const q = next ? `?next=${encodeURIComponent(next)}` : "";
  return (
    <form key={formKey(state)} action={action} className="card space-y-4 p-6">
      <input type="hidden" name="next" value={next ?? ""} />
      <div>
        <label className="label" htmlFor="identifier">Phone or email</label>
        <input id="identifier" name="identifier" required autoComplete="username" defaultValue={state?.values?.identifier} className="input" />
      </div>
      <div>
        <label className="label" htmlFor="password">Password</label>
        <input id="password" name="password" type="password" required autoComplete="current-password" className="input" />
      </div>
      <ErrorBox message={state?.error} />
      <SubmitButton className="btn-primary w-full" pendingText="Logging in…">Log in</SubmitButton>
      <p className="text-center text-sm text-stone-500">
        New here?{" "}
        <Link href={`/register${q}`} className="font-semibold text-brand-700 hover:underline">
          Create an account
        </Link>
      </p>
    </form>
  );
}

export function RegisterForm({ next }: { next?: string }) {
  const [state, action] = useActionState<FormState, FormData>(register, undefined);
  const q = next ? `?next=${encodeURIComponent(next)}` : "";
  return (
    <form key={formKey(state)} action={action} className="card space-y-4 p-6">
      <input type="hidden" name="next" value={next ?? ""} />
      <div>
        <label className="label" htmlFor="name">Full name</label>
        <input id="name" name="name" required autoComplete="name" defaultValue={state?.values?.name} className="input" />
      </div>
      <div>
        <label className="label" htmlFor="phone">Mobile number</label>
        <input
          id="phone"
          name="phone"
          type="tel"
          inputMode="numeric"
          placeholder="01712345678"
          pattern="01[3-9][0-9]{8}"
          title="A Bangladeshi mobile number like 01712345678"
          required
          autoComplete="tel"
          defaultValue={state?.values?.phone}
          className="input"
        />
      </div>
      <div>
        <label className="label" htmlFor="email">Email (optional)</label>
        <input id="email" name="email" type="email" autoComplete="email" defaultValue={state?.values?.email} className="input" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <LocationSelect
          defaultDivision={state?.values?.division}
          defaultDistrict={state?.values?.district}
        />
      </div>
      <div>
        <label className="label" htmlFor="password">Password</label>
        <input
          id="password"
          name="password"
          type="password"
          minLength={8}
          required
          autoComplete="new-password"
          className="input"
        />
        <p className="mt-1 text-xs text-stone-400">At least 8 characters.</p>
      </div>
      <ErrorBox message={state?.error} />
      <SubmitButton className="btn-primary w-full" pendingText="Creating account…">
        Create account
      </SubmitButton>
      <p className="text-center text-sm text-stone-500">
        Already have an account?{" "}
        <Link href={`/login${q}`} className="font-semibold text-brand-700 hover:underline">
          Log in
        </Link>
      </p>
    </form>
  );
}
