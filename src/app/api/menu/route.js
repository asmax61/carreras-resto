import { db, ensureSchema } from "@/lib/db";
export const runtime = "nodejs";

export async function GET() {
  try {
    await ensureSchema();
    const items = await db()`SELECT id,name,description,category,price_cents,available,image_url FROM menu_items WHERE available=true ORDER BY category,name`;
    return Response.json(items);
  } catch {
    return Response.json({ error: "Menu temporairement indisponible." }, { status: 503 });
  }
}