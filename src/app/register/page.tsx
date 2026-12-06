import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { RegisterForm } from "@/components/AuthForms";
import { getCurrentUser, safeNext } from "@/lib/auth";

export const metadata: Metadata = { title: "Create account" };

export default async function RegisterPage(props: { searchParams: Promise<{ next?: string }> }) {
  const searchParams = await props.searchParams;
  if (await getCurrentUser()) redirect(safeNext(searchParams.next));
  return (
    <div className="mx-auto max-w-md">
      <h1 className="mb-1 text-2xl font-extrabold">Join Purono Boi Becha-Kena</h1>
      <p className="mb-5 text-stone-500">It's free. Start selling or find your next read.</p>
      <RegisterForm next={searchParams.next} />
    </div>
  );
}
