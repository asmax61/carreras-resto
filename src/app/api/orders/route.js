import { db, ensureSchema } from "@/lib/db";
export const runtime = "nodejs";

export async function POST(req) {
  try {
    await ensureSchema();
    const body = await req.json();
    const name = String(body.name || "").trim().slice(0, 120);
    const phone = String(body.phone || "").trim().slice(0, 40);
    const email = String(body.email || "").trim().slice(0, 160);
    const notes = String(body.notes || "").trim().slice(0, 1000);
    const address = String(body.address || "").trim().slice(0, 300);
    const type = body.type === "delivery" ? "delivery" : "pickup";
    const requested = Array.isArray(body.items) ? body.items.slice(0, 30) : [];
    if (!name || !phone || !requested.length) return Response.json({ error: "Nom, téléphone et articles requis." }, { status: 400 });
    if (type === "delivery" && !address) return Response.json({ error: "Adresse requise pour une demande de livraison." }, { status: 400 });

    // Menu item IDs are text values (UUIDs or stable slugs), not integers.
    const quantities = new Map();
    for (const item of requested) {
      const id = String(item?.id ?? "").trim();
      const qty = Number(item?.qty);
      if (!id || id.length > 128 || !Number.isInteger(qty) || qty < 1 || qty > 30) {
        return Response.json({ error: "Un article de la commande est invalide." }, { status: 400 });
      }
      quantities.set(id, Math.min(30, (quantities.get(id) || 0) + qty));
    }
    const ids = [...quantities.keys()];
    const found = await db()`SELECT id,name,price_cents FROM menu_items WHERE id = ANY(${ids}) AND available=true`;
    if (found.length !== ids.length) return Response.json({ error: "Un article n’est plus disponible. Actualise le menu." }, { status: 409 });
    const safeItems = found.map(item => ({
      id: String(item.id),
      name: item.name,
      qty: quantities.get(String(item.id)),
      price_cents: Number(item.price_cents)
    }));
    const subtotal = safeItems.reduce((sum, item) => sum + item.qty * item.price_cents, 0);
    const gst = Math.round(subtotal * 0.05);
    const qst = Math.round(subtotal * 0.09975);
    const total = subtotal + gst + qst;
    const rows = await db()`INSERT INTO orders
      (customer_name,name,phone,email,fulfillment,order_type,address,items,total_cents,status,instructions,notes)
      VALUES (${name},${name},${phone},${email},${type},${type},${address},${JSON.stringify(safeItems)},${total},'new',${notes},${notes})
      RETURNING id`;
    return Response.json({ ok: true, id: rows[0]?.id, subtotal_cents: subtotal, gst_cents: gst, qst_cents: qst, total_cents: total }, { status: 201 });
  } catch (error) {
    console.error("[orders] POST failed", error);
    return Response.json({ error: "Impossible d’enregistrer la commande. Réessaie ou appelle le restaurant." }, { status: 503 });
  }
}