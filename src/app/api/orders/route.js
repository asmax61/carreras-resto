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

    const quantities = new Map();
    for (const item of requested) {
      const id = Number(item.id), qty = Number(item.qty);
      if (!Number.isSafeInteger(id) || id <= 0 || !Number.isInteger(qty) || qty < 1 || qty > 30) {
        return Response.json({ error: "Un article de la commande est invalide." }, { status: 400 });
      }
      quantities.set(id, Math.min(30, (quantities.get(id) || 0) + qty));
    }
    const ids = [...quantities.keys()];
    const found = await db()`SELECT id,name,price_cents FROM menu_items WHERE id = ANY(${ids}) AND available=true`;
    if (found.length !== ids.length) return Response.json({ error: "Un article n’est plus disponible. Actualise le menu." }, { status: 409 });
    const safeItems = found.map(item => ({ id:Number(item.id), name:item.name, qty:quantities.get(Number(item.id)), price_cents:Number(item.price_cents) }));
    const total = safeItems.reduce((sum,item)=>sum+item.qty*item.price_cents,0);
    const rows = await db()`INSERT INTO orders (name,phone,email,order_type,address,items,total_cents,status,notes)
      VALUES (${name},${phone},${email},${type},${address},${JSON.stringify(safeItems)},${total},'new',${notes}) RETURNING id`;
    return Response.json({ ok:true, id:rows[0]?.id }, { status:201 });
  } catch {
    return Response.json({ error:"Impossible d’enregistrer la commande. Réessaie ou appelle le restaurant." }, { status:503 });
  }
}