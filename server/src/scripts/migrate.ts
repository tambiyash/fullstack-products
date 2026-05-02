import { pool } from "../db/pool";

async function migrate() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY,
      title TEXT NOT NULL,
      price NUMERIC(12, 2) NOT NULL,
      description TEXT NOT NULL,
      category TEXT NOT NULL,
      image TEXT NOT NULL,
      rating_rate NUMERIC(4, 2) NOT NULL,
      rating_count INTEGER NOT NULL
    );
  `);
  console.log("Migration OK: products table ready.");
}

migrate()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() => pool.end());
