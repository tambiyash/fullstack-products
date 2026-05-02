import "dotenv/config";
import cors from "cors";
import express from "express";
import { registerCartRoutes } from "./cartRoutes";
import { pool } from "./db/pool";

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(cors({ origin: true }));
app.use(express.json());

registerCartRoutes(app, pool);

app.get("/health", (_req, res) => {
  res.json({ ok: true });
});

app.get("/products", async (_req, res) => {
  try {
    const { rows } = await pool.query<{
      id: number;
      title: string;
      price: number;
      description: string;
      category: string;
      image: string;
      rating: { rate: number; count: number };
    }>(
      `SELECT
        id,
        title,
        price::float8 AS price,
        description,
        category,
        image,
        json_build_object(
          'rate', rating_rate::float8,
          'count', rating_count
        ) AS rating
       FROM products
       ORDER BY id ASC`
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to load products" });
  }
});

app.listen(PORT, () => {
  console.log(`API listening at http://localhost:${PORT}`);
});
