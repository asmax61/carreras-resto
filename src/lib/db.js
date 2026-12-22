import postgres from "postgres";

let sql;
let schemaPromise;

export function db() {
  if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL manquant");
  if (!sql) sql = postgres(process.env.DATABASE_URL, { max: 5, ssl: "require" });
  return sql;
}

export async function ensureSchema() {
  if (!schemaPromise) {
    schemaPromise = (async () => {
      const q = db();
      await q`CREATE TABLE IF NOT EXISTS menu_items (
        id BIGSERIAL PRIMARY KEY, name TEXT NOT NULL, description TEXT NOT NULL DEFAULT '',
        category TEXT NOT NULL DEFAULT 'Menu', price_cents INTEGER NOT NULL DEFAULT 0,
        available BOOLEAN NOT NULL DEFAULT TRUE, image_url TEXT NOT NULL DEFAULT ''
      )`;
      await q`CREATE TABLE IF NOT EXISTS app_migrations (version TEXT PRIMARY KEY, applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW())`;
      await q`CREATE TABLE IF NOT EXISTS orders (
        id BIGSERIAL PRIMARY KEY, name TEXT NOT NULL, phone TEXT NOT NULL, email TEXT NOT NULL DEFAULT '',
        order_type TEXT NOT NULL DEFAULT 'pickup', address TEXT NOT NULL DEFAULT '',
        items JSONB NOT NULL DEFAULT '[]'::jsonb, total_cents INTEGER NOT NULL DEFAULT 0,
        status TEXT NOT NULL DEFAULT 'new', notes TEXT NOT NULL DEFAULT '',
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )`;
      await q`ALTER TABLE menu_items ADD COLUMN IF NOT EXISTS description TEXT NOT NULL DEFAULT ''`;
      await q`ALTER TABLE menu_items ADD COLUMN IF NOT EXISTS category TEXT NOT NULL DEFAULT 'Menu'`;
      await q`ALTER TABLE menu_items ADD COLUMN IF NOT EXISTS price_cents INTEGER NOT NULL DEFAULT 0`;
      await q`ALTER TABLE menu_items ADD COLUMN IF NOT EXISTS available BOOLEAN NOT NULL DEFAULT TRUE`;
      await q`ALTER TABLE menu_items ADD COLUMN IF NOT EXISTS image_url TEXT NOT NULL DEFAULT ''`;
      await q`ALTER TABLE orders ADD COLUMN IF NOT EXISTS name TEXT NOT NULL DEFAULT ''`;
      await q`ALTER TABLE orders ADD COLUMN IF NOT EXISTS phone TEXT NOT NULL DEFAULT ''`;
      await q`ALTER TABLE orders ADD COLUMN IF NOT EXISTS email TEXT NOT NULL DEFAULT ''`;
      await q`ALTER TABLE orders ADD COLUMN IF NOT EXISTS order_type TEXT NOT NULL DEFAULT 'pickup'`;
      await q`ALTER TABLE orders ADD COLUMN IF NOT EXISTS address TEXT NOT NULL DEFAULT ''`;
      await q`ALTER TABLE orders ADD COLUMN IF NOT EXISTS items JSONB NOT NULL DEFAULT '[]'::jsonb`;
      await q`ALTER TABLE orders ADD COLUMN IF NOT EXISTS total_cents INTEGER NOT NULL DEFAULT 0`;
      await q`ALTER TABLE orders ADD COLUMN IF NOT EXISTS status TEXT NOT NULL DEFAULT 'new'`;
      await q`ALTER TABLE orders ADD COLUMN IF NOT EXISTS notes TEXT NOT NULL DEFAULT ''`;
      await q`ALTER TABLE orders ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()`;
      const items = [
        ["Pizza Au Pepperoni 12”","Pizza","Sauce tomate, mozzarella et pepperoni.",2550,"https://tb-static.uber.com/prod/image-proc/processed_images/3c20595da31feff38accc8ec416cbd77/db809eadd12d21eb61044e0f3bf7c9b7.jpeg"],
        ["Pizza Au Fromage 12”","Pizza","Sauce tomate et mozzarella fraîche.",2100,"https://media.restodata.ca/_restoimages/19/20130-photo353.jpg"],
        ["Pizza Carnivore 12”","Pizza","Sauce tomate, mozzarella, pepperoni, bacon et bœuf haché.",2900,"https://img.cdn4dd.com/cdn-cgi/image/fit%3Dcover%2Cwidth%3D600%2Cheight%3D400%2Cformat%3Dauto%2Cquality%3D80/https%3A/doordash-static.s3.amazonaws.com/media/store/header/1776d1b6-610b-4bf8-af1c-a41aba20a427.jpg"],
        ["Pizza Tout Garnie 12”","Pizza","Sauce tomate, mozzarella, pepperoni, champignons et poivron vert.",2300,"https://tb-static.uber.com/prod/image-proc/processed_images/3c20595da31feff38accc8ec416cbd77/db809eadd12d21eb61044e0f3bf7c9b7.jpeg"],
        ["Pizza Végétarienne 12”","Pizza","Sauce tomate, mozzarella, champignons, poivron vert, oignons et olives noires.",2550,"https://media.restodata.ca/_restoimages/19/20130-photo353.jpg"],
        ["Carrera’s Cheeseburger","Burgers","Deux galettes smashées, sauce Carrera, fromage, oignons et cornichons.",1299,"https://tb-static.uber.com/prod/image-proc/processed_images/86a39bc0686339f2de3ac4c68f025730/c67fc65e9b4e16a553eb7574fba090f1.jpeg"],
        ["Carrera’s Burger","Burgers","Deux galettes smashées, sauce Carrera, oignons et cornichons.",1100,"https://tb-static.uber.com/prod/image-proc/processed_images/86a39bc0686339f2de3ac4c68f025730/c67fc65e9b4e16a553eb7574fba090f1.jpeg"],
        ["Bacon Cheeseburger","Burgers","Cheeseburger avec bacon.",1699,"https://img.cdn4dd.com/cdn-cgi/image/fit%3Dcover%2Cwidth%3D600%2Cheight%3D400%2Cformat%3Dauto%2Cquality%3D80/https%3A/doordash-static.s3.amazonaws.com/media/store/header/1776d1b6-610b-4bf8-af1c-a41aba20a427.jpg"],
        ["Turbo Cheeseburger","Burgers","Bœuf, fromage américain, laitue, tomate, oignon, cornichons et sauce thousand island.",1699,"https://tb-static.uber.com/prod/image-proc/processed_images/86a39bc0686339f2de3ac4c68f025730/c67fc65e9b4e16a553eb7574fba090f1.jpeg"],
        ["Turbo Burger","Burgers","Bœuf, laitue, tomates, oignons, cornichons et sauce thousand island.",1499,"https://static.where-e.com/Canada/Carrera-S-Resto_f97624b6ec835aa25881e6ddec7f3fa7"],
        ["Combo Carrera’s Cheeseburger","Combos","Cheeseburger Carrera avec accompagnement et boisson.",2100,"https://tb-static.uber.com/prod/image-proc/processed_images/3c20595da31feff38accc8ec416cbd77/db809eadd12d21eb61044e0f3bf7c9b7.jpeg"],
        ["Combo Turbo Cheeseburger","Combos","Turbo Cheeseburger avec accompagnement et boisson.",2500,"https://img.cdn4dd.com/cdn-cgi/image/fit%3Dcover%2Cwidth%3D600%2Cheight%3D400%2Cformat%3Dauto%2Cquality%3D80/https%3A/doordash-static.s3.amazonaws.com/media/store/header/1776d1b6-610b-4bf8-af1c-a41aba20a427.jpg"],
        ["Frites","À-côtés","Frites croustillantes.",575,"https://tb-static.uber.com/prod/image-proc/processed_images/3c20595da31feff38accc8ec416cbd77/db809eadd12d21eb61044e0f3bf7c9b7.jpeg"],
        ["Rondelles d’oignons","À-côtés","Rondelles d’oignons panées et croustillantes.",700,"https://img.cdn4dd.com/cdn-cgi/image/fit%3Dcover%2Cwidth%3D600%2Cheight%3D400%2Cformat%3Dauto%2Cquality%3D80/https%3A/doordash-static.s3.amazonaws.com/media/store/header/1776d1b6-610b-4bf8-af1c-a41aba20a427.jpg"],
        ["Frites beurre à l’ail","À-côtés","Frites avec beurre à l’ail.",1100,"https://tb-static.uber.com/prod/image-proc/processed_images/3c20595da31feff38accc8ec416cbd77/db809eadd12d21eb61044e0f3bf7c9b7.jpeg"],
        ["Croquettes de poulet et frites","À-côtés","Croquettes de poulet servies avec des frites.",1650,"https://tb-static.uber.com/prod/image-proc/processed_images/3c20595da31feff38accc8ec416cbd77/db809eadd12d21eb61044e0f3bf7c9b7.jpeg"],
        ["Spicy Honey","À-côtés","Miel épicé.",250,"https://tb-static.uber.com/prod/image-proc/processed_images/3c20595da31feff38accc8ec416cbd77/db809eadd12d21eb61044e0f3bf7c9b7.jpeg"],
        ["Nutella Cup","Desserts","Trempette Nutella.",250,"https://tb-static.uber.com/prod/image-proc/processed_images/3c20595da31feff38accc8ec416cbd77/db809eadd12d21eb61044e0f3bf7c9b7.jpeg"],
        ["Poutine régulière","Poutines","Frites, fromage en grains et sauce brune classique.",1050,"https://tb-static.uber.com/prod/image-proc/processed_images/3c20595da31feff38accc8ec416cbd77/db809eadd12d21eb61044e0f3bf7c9b7.jpeg"],
        ["Poutine large","Poutines","Frites, fromage en grains et sauce brune classique.",1400,"https://tb-static.uber.com/prod/image-proc/processed_images/3c20595da31feff38accc8ec416cbd77/db809eadd12d21eb61044e0f3bf7c9b7.jpeg"],
        ["Grande Poutine Smash","Poutines","Frites, fromage en grains, bœuf haché, oignons caramélisés, cornichons et sauce Carrera.",2000,"https://tb-static.uber.com/prod/image-proc/processed_images/3c20595da31feff38accc8ec416cbd77/db809eadd12d21eb61044e0f3bf7c9b7.jpeg"],
        ["Coca-Cola 16 oz","Boissons","Boisson gazeuse.",350,"https://tb-static.uber.com/prod/image-proc/processed_images/3c20595da31feff38accc8ec416cbd77/db809eadd12d21eb61044e0f3bf7c9b7.jpeg"],
        ["Diet Coke 16 oz","Boissons","Boisson gazeuse sans sucre.",350,"https://tb-static.uber.com/prod/image-proc/processed_images/3c20595da31feff38accc8ec416cbd77/db809eadd12d21eb61044e0f3bf7c9b7.jpeg"],
        ["Sprite 16 oz","Boissons","Boisson gazeuse citron-lime.",350,"https://tb-static.uber.com/prod/image-proc/processed_images/3c20595da31feff38accc8ec416cbd77/db809eadd12d21eb61044e0f3bf7c9b7.jpeg"],
        ["Fanta 16 oz","Boissons","Boisson gazeuse à l’orange.",350,"https://tb-static.uber.com/prod/image-proc/processed_images/3c20595da31feff38accc8ec416cbd77/db809eadd12d21eb61044e0f3bf7c9b7.jpeg"],
        ["Nestea Ice Tea","Boissons","Thé glacé.",350,"https://tb-static.uber.com/prod/image-proc/processed_images/3c20595da31feff38accc8ec416cbd77/db809eadd12d21eb61044e0f3bf7c9b7.jpeg"],
        ["Fruitopia Red 16 oz","Boissons","Boisson aux fruits.",350,"https://tb-static.uber.com/prod/image-proc/processed_images/3c20595da31feff38accc8ec416cbd77/db809eadd12d21eb61044e0f3bf7c9b7.jpeg"],
        ["Eau en bouteille","Boissons","Eau.",250,"https://tb-static.uber.com/prod/image-proc/processed_images/3c20595da31feff38accc8ec416cbd77/db809eadd12d21eb61044e0f3bf7c9b7.jpeg"],
        ["Eau pétillante","Boissons","Eau pétillante.",350,"https://tb-static.uber.com/prod/image-proc/processed_images/3c20595da31feff38accc8ec416cbd77/db809eadd12d21eb61044e0f3bf7c9b7.jpeg"],
        ["Espresso","Café","Café espresso intense et aromatique.",460,"https://static.where-e.com/Canada/Carrera-S-Resto_7e66563bb6f87b891ee737082aacbc68.jpg"],
        ["Double Espresso","Café","Double café espresso.",460,"https://static.where-e.com/Canada/Carrera-S-Resto_7e66563bb6f87b891ee737082aacbc68.jpg"],
        ["Cappuccino","Café","Espresso mélangé au lait chaud et surmonté d’une mousse crémeuse.",575,"https://static.where-e.com/Canada/Carrera-S-Resto_7e66563bb6f87b891ee737082aacbc68.jpg"],
        ["Latte","Café","Espresso mélangé au lait chaud.",575,"https://static.where-e.com/Canada/Carrera-S-Resto_7e66563bb6f87b891ee737082aacbc68.jpg"],
        ["Freddo Espresso","Café","Espresso grec fouetté sur glace.",575,"https://static.where-e.com/Canada/Carrera-S-Resto_7e66563bb6f87b891ee737082aacbc68.jpg"],
        ["Freddo Cappuccino","Café","Espresso grec fouetté sur glace avec mousse froide.",700,"https://static.where-e.com/Canada/Carrera-S-Resto_7e66563bb6f87b891ee737082aacbc68.jpg"],
        ["Latte glacé","Café","Espresso mélangé au lait froid et servi sur glace.",680,"https://static.where-e.com/Canada/Carrera-S-Resto_7e66563bb6f87b891ee737082aacbc68.jpg"],
        ["Macchiato","Café","Espresso surmonté d’une touche de mousse de lait.",575,"https://static.where-e.com/Canada/Carrera-S-Resto_7e66563bb6f87b891ee737082aacbc68.jpg"],
        ["Americano","Café","Espresso allongé à l’eau chaude.",460,"https://static.where-e.com/Canada/Carrera-S-Resto_7e66563bb6f87b891ee737082aacbc68.jpg"],
        ["Double Cappuccino","Café","Double cappuccino avec lait chaud et mousse crémeuse.",575,"https://static.where-e.com/Canada/Carrera-S-Resto_7e66563bb6f87b891ee737082aacbc68.jpg"],
        ["Chocolat chaud","Café","Boisson chaude au chocolat.",700,"https://static.where-e.com/Canada/Carrera-S-Resto_7e66563bb6f87b891ee737082aacbc68.jpg"],
        ["Thé","Café","Sélection de thé.",475,"https://static.where-e.com/Canada/Carrera-S-Resto_7e66563bb6f87b891ee737082aacbc68.jpg"],
        ["Freddo Espresso Vanille","Café","Espresso grec à la vanille, fouetté sur glace.",675,"https://static.where-e.com/Canada/Carrera-S-Resto_7e66563bb6f87b891ee737082aacbc68.jpg"]
      ];
      const migration = await q`SELECT version FROM app_migrations WHERE version='full-menu-v3'`;
      if (!migration.length) {
        const payload = items.map(([name,category,description,price,image]) => ({name,category,description,price,image}));
        const json = JSON.stringify(payload);
        await q`INSERT INTO menu_items (name,category,description,price_cents,image_url,available)
          SELECT x.name,x.category,x.description,x.price,x.image,true
          FROM jsonb_to_recordset(${json}::jsonb) AS x(name text,category text,description text,price integer,image text)
          WHERE NOT EXISTS (SELECT 1 FROM menu_items m WHERE lower(m.name)=lower(x.name))`;
        await q`UPDATE menu_items m SET category=x.category,description=x.description,price_cents=x.price,image_url=x.image
          FROM jsonb_to_recordset(${json}::jsonb) AS x(name text,category text,description text,price integer,image text)
          WHERE lower(m.name)=lower(x.name)`;
        const legacyPairs = [
          {old_name:"Poutine",canonical_name:"Poutine régulière"},
          {old_name:"Burger Turbo",canonical_name:"Turbo Burger"},
          {old_name:"Combo Cheeseburger de Carrera’s",canonical_name:"Combo Carrera’s Cheeseburger"},
          {old_name:"Carrera's Cheeseburger Combo",canonical_name:"Combo Carrera’s Cheeseburger"},
          {old_name:"Turbo Cheeseburger Combo",canonical_name:"Combo Turbo Cheeseburger"},
          {old_name:"Coca Cola 16oz",canonical_name:"Coca-Cola 16 oz"},
          {old_name:"DIET COKE 16oz",canonical_name:"Diet Coke 16 oz"},
          {old_name:"SPRITE 16oz",canonical_name:"Sprite 16 oz"},
          {old_name:"FANTA 16oz",canonical_name:"Fanta 16 oz"},
          {old_name:"NESTEA ICE TEA",canonical_name:"Nestea Ice Tea"},
          {old_name:"Latté glacé",canonical_name:"Latte glacé"}
        ];
        await q`DELETE FROM menu_items old USING
          jsonb_to_recordset(${JSON.stringify(legacyPairs)}::jsonb) AS x(old_name text,canonical_name text),
          menu_items fresh
          WHERE lower(old.name)=lower(x.old_name) AND lower(fresh.name)=lower(x.canonical_name) AND old.id<>fresh.id`;
        await q`INSERT INTO app_migrations (version) VALUES ('full-menu-v3') ON CONFLICT DO NOTHING`;
      }
    })().catch((err) => { schemaPromise = undefined; throw err; });
  }
  return schemaPromise;
}