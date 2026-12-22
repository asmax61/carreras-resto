import { db, ensureSchema } from "@/lib/db";
import { validToken } from "@/lib/auth";
export const runtime = "nodejs";

export async function GET(req) {
  if (!validToken(req)) return Response.json({ error: "Non autorisé" }, { status: 401 });
  try {
    await ensureSchema();
    return Response.json(await db()`SELECT * FROM orders ORDER BY created_at DESC LIMIT 300`);
  } catch {
    return Response.json({ error: "Erreur base de données" }, { status: 503 });
  }
}