import { database } from "@/lib/store";
export const dynamic = "force-dynamic";
export async function GET(
  _: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const db = await database();
  try {
    const row = db
      .prepare("SELECT data FROM pictures WHERE id=?")
      .get((await params).id);
    return row
      ? new Response(new Uint8Array(Buffer.from(row.data, "base64")), {
          headers: {
            "Content-Type": "image/webp",
            "Cache-Control": "public,max-age=31536000,immutable",
          },
        })
      : new Response(null, { status: 404 });
  } finally {
    await db.close();
  }
}
