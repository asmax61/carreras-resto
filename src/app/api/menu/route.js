import { db, ensureSchema } from "@/lib/db";
export const runtime = "nodejs";

export async function GET() {
  try {
    await ensureSchema();
    const items = await db()`SELECT id,name,description,category,price_cents,available,image_url FROM menu_items WHERE available=true ORDER BY category,name`;
    console.info("[menu] loaded", { count: items.length });
    return Response.json(items, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("[menu] GET failed", error);
    return Response.json({ error: "Menu temporairement indisponible." }, { status: 503 });
  }
}
