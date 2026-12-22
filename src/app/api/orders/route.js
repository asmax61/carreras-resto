import {db} from "@/lib/db";
export const runtime="nodejs";
export async function POST(req){
 try{
  const b=await req.json();
  const name=String(b.name||"").trim().slice(0,120),phone=String(b.phone||"").trim().slice(0,40);
  const items=Array.isArray(b.items)?b.items.slice(0,40):[];
  if(!name||!phone||!items.length)return Response.json({error:"Nom, téléphone et articles requis."},{status:400});
  const safe=items.map(x=>({id:Number(x.id),name:String(x.name||"").slice(0,120),qty:Math.max(1,Math.min(30,Number(x.qty)||1)),price_cents:Math.max(0,Number(x.price_cents)||0)}));
  const total=safe.reduce((s,x)=>s+x.qty*x.price_cents,0);
  const rows=await db()`INSERT INTO orders (name,phone,email,order_type,items,total_cents,status,notes) VALUES (${name},${phone},${String(b.email||"").slice(0,160)},${b.type==="delivery"?"delivery":"pickup"},${JSON.stringify(safe)},${total},"new",${String(b.notes||"").slice(0,1000)}) RETURNING id`;
  return Response.json({ok:true,id:rows[0]?.id},{status:201});
 }catch(e){return Response.json({error:"Impossible d’enregistrer la commande. Réessaie ou appelle le restaurant."},{status:500})}
}