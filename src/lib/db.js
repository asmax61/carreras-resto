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
        id BIGSERIAL PRIMARY KEY,
        name TEXT NOT NULL,
        description TEXT NOT NULL DEFAULT '',
        category TEXT NOT NULL DEFAULT 'Menu',
        price_cents INTEGER NOT NULL DEFAULT 0,
        available BOOLEAN NOT NULL DEFAULT TRUE
      )`;
      await q`CREATE TABLE IF NOT EXISTS orders (
        id BIGSERIAL PRIMARY KEY,
        name TEXT NOT NULL,
        phone TEXT NOT NULL,
        email TEXT NOT NULL DEFAULT '',
        order_type TEXT NOT NULL DEFAULT 'pickup',
        items JSONB NOT NULL DEFAULT '[]'::jsonb,
        total_cents INTEGER NOT NULL DEFAULT 0,
        status TEXT NOT NULL DEFAULT 'new',
        notes TEXT NOT NULL DEFAULT '',
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )`;
      await q`ALTER TABLE menu_items ADD COLUMN IF NOT EXISTS description TEXT NOT NULL DEFAULT ''`;
      await q`ALTER TABLE menu_items ADD COLUMN IF NOT EXISTS category TEXT NOT NULL DEFAULT 'Menu'`;
      await q`ALTER TABLE menu_items ADD COLUMN IF NOT EXISTS price_cents INTEGER NOT NULL DEFAULT 0`;
      await q`ALTER TABLE menu_items ADD COLUMN IF NOT EXISTS available BOOLEAN NOT NULL DEFAULT TRUE`;
      await q`ALTER TABLE orders ADD COLUMN IF NOT EXISTS name TEXT NOT NULL DEFAULT ''`;
      await q`ALTER TABLE orders ADD COLUMN IF NOT EXISTS phone TEXT NOT NULL DEFAULT ''`;
      await q`ALTER TABLE orders ADD COLUMN IF NOT EXISTS email TEXT NOT NULL DEFAULT ''`;
      await q`ALTER TABLE orders ADD COLUMN IF NOT EXISTS order_type TEXT NOT NULL DEFAULT 'pickup'`;
      await q`ALTER TABLE orders ADD COLUMN IF NOT EXISTS items JSONB NOT NULL DEFAULT '[]'::jsonb`;
      await q`ALTER TABLE orders ADD COLUMN IF NOT EXISTS total_cents INTEGER NOT NULL DEFAULT 0`;
      await q`ALTER TABLE orders ADD COLUMN IF NOT EXISTS status TEXT NOT NULL DEFAULT 'new'`;
      await q`ALTER TABLE orders ADD COLUMN IF NOT EXISTS notes TEXT NOT NULL DEFAULT ''`;
      await q`ALTER TABLE orders ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()`;

      await q.unsafe(`INSERT INTO menu_items (name,category,price_cents,available)
        SELECT seed.name,seed.category,seed.price_cents,true
        FROM (VALUES
          ('Pizza Au Pepperoni 12”','Pizza',2600),
          ('Carrera’s Cheeseburger','Burgers',1300),
          ('Bacon Cheeseburger','Burgers',1700),
          ('Turbo Cheeseburger','Burgers',1700),
          ('Poutine','Poutine',1100),
          ('Pizza Au Fromage 12”','Pizza',2100),
          ('Pizza Carnivore 12”','Pizza',2900),
          ('Combo Cheeseburger de Carrera’s','Combos',2100),
          ('Frites Beurre à l’Ail','À-côtés',1100),
          ('Grande Poutine Smash','Poutine',2000),
          ('Pizza Végétarienne 12”','Pizza',2600),
          ('Turbo Cheeseburger Combo','Combos',2500),
          ('Croquettes De Poulet et Frites','À-côtés',1700),
          ('Freddo Cappuccino','Café',700),
          ('Burger Turbo','Burgers',1500),
          ('Coca Cola 16oz','Boissons',400),
          ('DIET COKE 16oz','Boissons',400),
          ('SPRITE 16oz','Boissons',400),
          ('FANTA 16oz','Boissons',400),
          ('NESTEA ICE TEA','Boissons',400)
        ) AS seed(name,category,price_cents)
        WHERE NOT EXISTS (SELECT 1 FROM menu_items)`);
    })().catch((err) => { schemaPromise = undefined; throw err; });
  }
  return schemaPromise;
}