import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { db, listings } from "@/db";
import { updateListing } from "@/app/actions/listings";
import { ListingForm } from "@/components/ListingForm";
import { requireUser } from "@/lib/auth";
import { parseImages } from "@/lib/storage";

export const metadata: Metadata = { title: "Edit listing" };
export const dynamic = "force-dynamic";

export default async function EditListingPage(props: { params: Promise<{ id: string }> }) {
  const { id } = await props.params;
  const user = await requireUser(`/books/${id}/edit`);
  const listing = await db.query.listings.findFirst({ where: eq(listings.id, id) });
  if (!listing || listing.sellerId !== user.id) notFound();

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="mb-5 text-2xl font-extrabold">Edit listing</h1>
      <ListingForm
        action={updateListing.bind(null, listing.id)}
        listing={listing}
        existingImages={parseImages(listing.images)}
        defaultDivision={user.division}
        defaultDistrict={user.district}
        submitLabel="Save changes"
      />
    </div>
  );
}
