/**
 * React 19 resets uncontrolled form fields after a form action finishes, even
 * when it failed validation. Server actions therefore echo the submitted values
 * back with the error so the form can re-populate itself (see ListingForm).
 * Passwords and file uploads are never echoed.
 */
export function echoValues(formData: FormData): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [key, value] of formData.entries()) {
    if (typeof value === "string" && key !== "password" && !key.startsWith("$ACTION")) {
      out[key] = value;
    }
  }
  return out;
}
