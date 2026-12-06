import type { Metadata } from "next";
import { createListing } from "@/app/actions/listings";
import { ListingForm } from "@/components/ListingForm";
import { requireUser } from "@/lib/auth";

export const metadata: Metadata = { title: "Sell a book" };

export default async function SellPage() {
  const user = await requireUser("/sell");
  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="mb-1 text-2xl font-extrabold">Sell a book</h1>
      <p className="mb-5 text-stone-500">Add a few details and your listing goes live right away.</p>
      <ListingForm
        action={createListing}
        defaultDivision={user.division}
        defaultDistrict={user.district}
        submitLabel="Publish listing"
      />
    </div>
  );
}
