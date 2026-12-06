import "dotenv/config";
import bcrypt from "bcryptjs";
import { db, favorites, listings, messages, users } from "./index";

async function main() {
  // Idempotent: wipe and re-create demo data.
  await db.delete(messages);
  await db.delete(favorites);
  await db.delete(listings);
  await db.delete(users);

  const passwordHash = await bcrypt.hash("password123", 10);

  const [rafi, nusrat, tanvir] = await db
    .insert(users)
    .values([
      {
        name: "Rafi Ahmed",
        phone: "01711000001",
        email: "rafi@example.com",
        passwordHash,
        division: "Dhaka",
        district: "Dhaka",
      },
      {
        name: "Nusrat Jahan",
        phone: "01811000002",
        email: "nusrat@example.com",
        passwordHash,
        division: "Chattogram",
        district: "Chattogram",
      },
      {
        name: "Tanvir Hossain",
        phone: "01911000003",
        email: "tanvir@example.com",
        passwordHash,
        division: "Rajshahi",
        district: "Rajshahi",
      },
    ])
    .returning();

  const hoursAgo = (h: number) => new Date(Date.now() - h * 3600 * 1000);

  const rows = [
    {
      title: "Introduction to Algorithms (CLRS), 3rd Edition",
      author: "Cormen, Leiserson, Rivest, Stein",
      isbn: "9780262033848",
      description:
        "Used for one semester. Light highlighting in chapters 1 to 6, no torn pages. Perfect for CSE algorithm courses.",
      category: "UNIVERSITY",
      language: "English",
      condition: "GOOD",
      price: 1400,
      seller: rafi,
      createdAt: hoursAgo(3),
    },
    {
      title: "পথের পাঁচালী",
      author: "বিভূতিভূষণ বন্দ্যোপাধ্যায়",
      description: "পুরনো সংস্করণ, মলাট সামান্য ক্ষয়ে গেছে কিন্তু ভেতরের পাতা ঠিক আছে।",
      category: "BANGLA_LITERATURE",
      language: "Bangla",
      condition: "FAIR",
      price: 180,
      seller: nusrat,
      createdAt: hoursAgo(8),
    },
    {
      title: "HSC Physics 1st Paper (Guide + Textbook Set)",
      author: "NCTB",
      description:
        "Complete set used for the 2025 HSC batch. Includes a solved-problems guide. Pick up in Dhaka or send by courier.",
      category: "SCHOOL_COLLEGE",
      language: "Bangla",
      condition: "GOOD",
      price: 350,
      seller: rafi,
      createdAt: hoursAgo(20),
    },
    {
      title: "Clean Code",
      author: "Robert C. Martin",
      isbn: "9780132350884",
      description: "Like new, read once. No markings. Original paperback.",
      category: "SCIENCE_TECH",
      language: "English",
      condition: "LIKE_NEW",
      price: 900,
      seller: tanvir,
      createdAt: hoursAgo(30),
    },
    {
      title: "BCS Preliminary Complete Preparation Guide",
      author: "Various authors",
      description:
        "Latest edition, only the first 40 pages marked with pencil. Covers Bangla, English, math, general knowledge and mental ability.",
      category: "ADMISSION_JOB",
      language: "Bangla",
      condition: "GOOD",
      price: 450,
      seller: nusrat,
      createdAt: hoursAgo(48),
    },
    {
      title: "দেশে বিদেশে",
      author: "সৈয়দ মুজতবা আলী",
      description: "ভালো অবস্থায় আছে। কোনো পাতা ছেঁড়া নেই।",
      category: "BANGLA_LITERATURE",
      language: "Bangla",
      condition: "GOOD",
      price: 220,
      seller: tanvir,
      createdAt: hoursAgo(60),
    },
    {
      title: "Sapiens: A Brief History of Humankind",
      author: "Yuval Noah Harari",
      isbn: "9780099590088",
      description: "Paperback, one corner slightly bent. Great read, just finished it.",
      category: "NON_FICTION",
      language: "English",
      condition: "GOOD",
      price: 500,
      seller: rafi,
      createdAt: hoursAgo(72),
    },
    {
      title: "Operating System Concepts (Dinosaur Book), 9th Ed.",
      author: "Silberschatz, Galvin, Gagne",
      isbn: "9781118063330",
      description: "Student edition. Some notes in pencil on margins, easily erasable.",
      category: "UNIVERSITY",
      language: "English",
      condition: "FAIR",
      price: 650,
      seller: nusrat,
      createdAt: hoursAgo(96),
    },
    {
      title: "Harry Potter and the Philosopher's Stone",
      author: "J.K. Rowling",
      description: "Kids' favourite, a little worn but complete. Great for a young reader.",
      category: "CHILDREN",
      language: "English",
      condition: "FAIR",
      price: 250,
      seller: tanvir,
      createdAt: hoursAgo(120),
    },
    {
      title: "IELTS Cambridge 17 Academic (with answers)",
      author: "Cambridge University Press",
      description: "Unused, tests not attempted. Includes audio access code (not redeemed).",
      category: "ADMISSION_JOB",
      language: "English",
      condition: "NEW",
      price: 800,
      seller: rafi,
      createdAt: hoursAgo(150),
    },
  ];

  const inserted = await db
    .insert(listings)
    .values(
      rows.map(({ seller, ...r }) => ({
        ...r,
        negotiable: true,
        division: seller.division,
        district: seller.district,
        images: "",
        sellerId: seller.id,
      })),
    )
    .returning();

  // A couple of demo favorites and one message thread.
  await db.insert(favorites).values([
    { userId: nusrat.id, listingId: inserted[0].id },
    { userId: tanvir.id, listingId: inserted[0].id },
  ]);

  await db.insert(messages).values([
    {
      listingId: inserted[0].id,
      senderId: nusrat.id,
      receiverId: rafi.id,
      body: "Hi! Is the CLRS book still available? Can you send it to Chattogram by courier?",
    },
  ]);

  console.log(`Seeded ${inserted.length} listings and 3 users (password: password123)`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
