import { db, ensureSchema } from "@/lib/db";
import { validToken } from "@/lib/auth";
export const runtime = "nodejs";

export async function GET(req) {
  if (!validToken(req)) return Response.json({ error: "Non autorisé" }, { status: 401 });
  try {
    await ensureSchema();
    return Response.json(await db()`SELECT * FROM menu_items ORDER BY category,name`);
  } catch {
    return Response.json({ error: "Impossible de charger le menu." }, { status: 503 });
  }
}

export async function PATCH(req) {
  if (!validToken(req)) return Response.json({ error: "Non autorisé" }, { status: 401 });
  try {
    await ensureSchema();
    const body = await req.json();
    const id = Number(body.id);
    const price = Number(body.price_cents);
    if (!Number.isSafeInteger(id) || id <= 0 || !body.name || !body.category || !Number.isFinite(price) || price < 0) {
      return Response.json({ error: "Données invalides" }, { status: 400 });
    }
    const rows = await db()`UPDATE menu_items SET name=${String(body.name).slice(0,120)}, category=${String(body.category).slice(0,60)}, price_cents=${Math.round(price)}, available=${Boolean(body.available)}, description=${String(body.description || "").slice(0,500)}, image_url=${String(body.image_url || "").slice(0,1000)} WHERE id=${id} RETURNING id`;
    if (!rows.length) return Response.json({ error: "Article introuvable." }, { status: 404 });
    return Response.json({ ok: true });
  } catch {
    return Response.json({ error: "Modification impossible." }, { status: 503 });
  }
}