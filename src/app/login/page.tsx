import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/AuthForms";
import { getCurrentUser, safeNext } from "@/lib/auth";

export const metadata: Metadata = { title: "Log in" };

export default async function LoginPage(props: { searchParams: Promise<{ next?: string }> }) {
  const searchParams = await props.searchParams;
  if (await getCurrentUser()) redirect(safeNext(searchParams.next));
  return (
    <div className="mx-auto max-w-md">
      <h1 className="mb-1 text-2xl font-extrabold">Welcome back</h1>
      <p className="mb-5 text-stone-500">Log in to sell books and message sellers.</p>
      <LoginForm next={searchParams.next} />
      {process.env.NODE_ENV !== "production" && (
        <p className="mt-4 rounded-lg bg-stone-100 p-3 text-xs text-stone-500">
          Dev demo account: <code>01711000001</code> / <code>password123</code> (created by the seed script)
        </p>
      )}
    </div>
  );
}
