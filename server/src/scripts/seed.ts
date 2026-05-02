import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { pool } from "../db/pool";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

type ProductSeed = {
  id: number;
  title: string;
  price: number;
  description: string;
  category: string;
  image: string;
  rating: { rate: number; count: number };
};

async function seed() {
  const filePath = path.resolve(__dirname, "../../data/products.json");
  const raw = await readFile(filePath, "utf8");
  const products = JSON.parse(raw) as ProductSeed[];

  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    for (const p of products) {
      await client.query(
        `INSERT INTO products (
          id, title, price, description, category, image, rating_rate, rating_count
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
        ON CONFLICT (id) DO UPDATE SET
          title = EXCLUDED.title,
          price = EXCLUDED.price,
          description = EXCLUDED.description,
          category = EXCLUDED.category,
          image = EXCLUDED.image,
          rating_rate = EXCLUDED.rating_rate,
          rating_count = EXCLUDED.rating_count
        `,
        [
          p.id,
          p.title,
          p.price,
          p.description,
          p.category,
          p.image,
          p.rating.rate,
          p.rating.count,
        ]
      );
    }
    await client.query("COMMIT");
    console.log(`Seed OK: ${products.length} products upserted.`);
  } catch (e) {
    await client.query("ROLLBACK");
    throw e;
  } finally {
    client.release();
  }
}

seed()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() => pool.end());
