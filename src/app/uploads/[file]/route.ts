import { readFile } from "fs/promises";
import path from "path";
import { UPLOAD_DIR, UPLOAD_NAME_RE } from "@/lib/storage";

const TYPES: Record<string, string> = {
  jpg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
};

export async function GET(
  _req: Request,
  ctx: { params: Promise<{ file: string }> },
) {
  const { file } = await ctx.params;
  // Strict allow-list on the filename prevents path traversal.
  if (!UPLOAD_NAME_RE.test(file)) {
    return new Response("Not found", { status: 404 });
  }
  try {
    const data = await readFile(path.join(UPLOAD_DIR, file));
    const ext = file.split(".").pop() as string;
    return new Response(data, {
      headers: {
        "Content-Type": TYPES[ext],
        "Cache-Control": "public, max-age=31536000, immutable",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}
