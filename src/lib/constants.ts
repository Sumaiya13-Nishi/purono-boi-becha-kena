export const LOCATIONS: Record<string, string[]> = {
  Barishal: ["Barguna", "Barishal", "Bhola", "Jhalokathi", "Patuakhali", "Pirojpur"],
  Chattogram: [
    "Bandarban",
    "Brahmanbaria",
    "Chandpur",
    "Chattogram",
    "Cox's Bazar",
    "Cumilla",
    "Feni",
    "Khagrachhari",
    "Lakshmipur",
    "Noakhali",
    "Rangamati",
  ],
  Dhaka: [
    "Dhaka",
    "Faridpur",
    "Gazipur",
    "Gopalganj",
    "Kishoreganj",
    "Madaripur",
    "Manikganj",
    "Munshiganj",
    "Narayanganj",
    "Narsingdi",
    "Rajbari",
    "Shariatpur",
    "Tangail",
  ],
  Khulna: [
    "Bagerhat",
    "Chuadanga",
    "Jashore",
    "Jhenaidah",
    "Khulna",
    "Kushtia",
    "Magura",
    "Meherpur",
    "Narail",
    "Satkhira",
  ],
  Mymensingh: ["Jamalpur", "Mymensingh", "Netrokona", "Sherpur"],
  Rajshahi: [
    "Bogura",
    "Chapainawabganj",
    "Joypurhat",
    "Naogaon",
    "Natore",
    "Pabna",
    "Rajshahi",
    "Sirajganj",
  ],
  Rangpur: [
    "Dinajpur",
    "Gaibandha",
    "Kurigram",
    "Lalmonirhat",
    "Nilphamari",
    "Panchagarh",
    "Rangpur",
    "Thakurgaon",
  ],
  Sylhet: ["Habiganj", "Moulvibazar", "Sunamganj", "Sylhet"],
};

export const DIVISIONS = Object.keys(LOCATIONS);

export const CATEGORIES = [
  { value: "UNIVERSITY", label: "University textbooks" },
  { value: "SCHOOL_COLLEGE", label: "School & college (SSC/HSC)" },
  { value: "ADMISSION_JOB", label: "Admission & job prep (BCS, bank, IELTS)" },
  { value: "BANGLA_LITERATURE", label: "Bangla literature" },
  { value: "FICTION", label: "Fiction" },
  { value: "NON_FICTION", label: "Non-fiction & biography" },
  { value: "SCIENCE_TECH", label: "Science & technology" },
  { value: "RELIGION", label: "Religion" },
  { value: "CHILDREN", label: "Children's books" },
  { value: "OTHER", label: "Other" },
] as const;

export const CONDITIONS = [
  { value: "NEW", label: "Brand new" },
  { value: "LIKE_NEW", label: "Like new" },
  { value: "GOOD", label: "Good" },
  { value: "FAIR", label: "Fair (well used)" },
] as const;

export const LANGUAGES = ["Bangla", "English", "Arabic", "Hindi", "Other"] as const;

export const categoryLabel = (v: string) =>
  CATEGORIES.find((c) => c.value === v)?.label ?? v;

export const conditionLabel = (v: string) =>
  CONDITIONS.find((c) => c.value === v)?.label ?? v;

/** Bangladeshi mobile numbers: 01[3-9] followed by 8 digits. */
export const BD_PHONE_REGEX = /^01[3-9]\d{8}$/;

export const formatPrice = (n: number) =>
  `৳${new Intl.NumberFormat("en-BD").format(n)}`;

export const timeAgo = (d: Date) => {
  const s = Math.floor((Date.now() - d.getTime()) / 1000);
  if (s < 60) return "just now";
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  const days = Math.floor(h / 24);
  if (days < 30) return `${days}d ago`;
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
};
