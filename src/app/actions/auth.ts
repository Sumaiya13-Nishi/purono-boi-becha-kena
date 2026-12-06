"use server";

import bcrypt from "bcryptjs";
import { eq, or } from "drizzle-orm";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db, users } from "@/db";
import { createSession, destroySession, safeNext } from "@/lib/auth";
import { BD_PHONE_REGEX, LOCATIONS } from "@/lib/constants";
import { echoValues } from "@/lib/form";
import { rateLimit } from "@/lib/rate-limit";

export type FormState = { error?: string; values?: Record<string, string> } | undefined;

const fail = (formData: FormData, error: string): FormState => ({
  error,
  values: echoValues(formData),
});

const registerSchema = z
  .object({
    name: z.string().trim().min(2, "Please enter your name").max(80),
    phone: z
      .string()
      .trim()
      .regex(BD_PHONE_REGEX, "Enter a valid Bangladeshi mobile number (e.g. 01712345678)"),
    email: z
      .string()
      .trim()
      .toLowerCase()
      .email("Enter a valid email")
      .optional()
      .or(z.literal("").transform(() => undefined)),
    password: z.string().min(8, "Password must be at least 8 characters").max(100),
    division: z.string(),
    district: z.string(),
  })
  .refine((v) => LOCATIONS[v.division]?.includes(v.district), {
    message: "Choose a valid division and district",
    path: ["district"],
  });

export async function register(_prev: FormState, formData: FormData): Promise<FormState> {
  const parsed = registerSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return fail(formData, parsed.error.issues[0].message);
  const { name, phone, email, password, division, district } = parsed.data;

  const existing = await db.query.users.findFirst({
    where: email ? or(eq(users.phone, phone), eq(users.email, email)) : eq(users.phone, phone),
  });
  if (existing) {
    return fail(formData, "An account with this phone number or email already exists.");
  }

  const [user] = await db
    .insert(users)
    .values({
      name,
      phone,
      email,
      passwordHash: await bcrypt.hash(password, 10),
      division,
      district,
    })
    .returning({ id: users.id });

  await createSession(user.id);
  redirect(safeNext(String(formData.get("next") ?? "")));
}

export async function login(_prev: FormState, formData: FormData): Promise<FormState> {
  const identifier = String(formData.get("identifier") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  if (!identifier || !password) return fail(formData, "Enter your phone/email and password.");

  if (!rateLimit(`login:${identifier}`, 5, 15 * 60 * 1000)) {
    return fail(formData, "Too many attempts. Please try again in a few minutes.");
  }

  const user = await db.query.users.findFirst({
    where: or(eq(users.phone, identifier), eq(users.email, identifier)),
  });
  // Same message for unknown user and wrong password (no account enumeration).
  const ok = user ? await bcrypt.compare(password, user.passwordHash) : false;
  if (!user || !ok) return fail(formData, "Incorrect phone/email or password.");

  await createSession(user.id);
  redirect(safeNext(String(formData.get("next") ?? "")));
}

export async function logout() {
  await destroySession();
  redirect("/");
}
