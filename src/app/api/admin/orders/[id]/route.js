import { db, ensureSchema } from "@/lib/db";
import { validToken } from "@/lib/auth";
export const runtime = "nodejs";

export async function PATCH(req, { params }) {
  if (!validToken(req)) return Response.json({ error: "Non autorisé" }, { status: 401 });
  try {
    await ensureSchema();
    const { status } = await req.json();
    if (!["new", "accepted", "preparing", "ready", "completed", "rejected"].includes(status)) {
      return Response.json({ error: "Statut invalide" }, { status: 400 });
    }
    const { id } = await params;
    const rows = await db()`UPDATE orders SET status=${status} WHERE id=${Number(id)} RETURNING id`;
    return rows.length ? Response.json({ ok: true }) : Response.json({ error: "Commande introuvable." }, { status: 404 });
  } catch {
    return Response.json({ error: "Mise à jour impossible." }, { status: 503 });
  }
}

export async function DELETE(req, { params }) {
  if (!validToken(req)) return Response.json({ error: "Non autorisé" }, { status: 401 });
  try {
    await ensureSchema();
    const { id } = await params;
    const rows = await db()`DELETE FROM orders WHERE id=${Number(id)} RETURNING id`;
    return rows.length ? Response.json({ ok: true }) : Response.json({ error: "Commande introuvable." }, { status: 404 });
  } catch {
    return Response.json({ error: "Suppression impossible." }, { status: 503 });
  }
}