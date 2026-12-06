import type { Metadata } from "next";

export const metadata: Metadata = { title: "Safety tips" };

const TIPS = [
  ["Meet in a public place", "Choose a busy spot such as a campus gate, tea stall or shopping mall, preferably in daylight."],
  ["Inspect before you pay", "Check the edition, missing pages and markings. Pay only when you're happy with the book."],
  ["Be careful with advance payments", "Avoid sending money by bKash or Nagad before you have the book. Prefer cash on delivery or paying in person."],
  ["Use a trusted courier", "If sending by courier, use a registered service, keep the receipt and share the tracking number."],
  ["Keep chats on the site", "Messages here help if there is ever a dispute. Report anything suspicious."],
];

export default function SafetyPage() {
  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <h1 className="text-2xl font-extrabold">Safety tips</h1>
      <p className="text-stone-500">Most deals are smooth. A few habits keep them that way.</p>
      {TIPS.map(([t, d]) => (
        <div key={t} className="card p-5">
          <h2 className="font-bold">{t}</h2>
          <p className="mt-1 text-sm text-stone-600">{d}</p>
        </div>
      ))}
    </div>
  );
}
