import type { Express, Request, Response } from "express";
import type pg from "pg";

type Product = {
  id: number;
  title: string;
  price: number;
  description: string;
  category: string;
  image: string;
  rating: { rate: number; count: number };
};

type CartItemRow = {
  product_id: number;
  quantity: number;
  id: number;
  title: string;
  price: number;
  description: string;
  category: string;
  image: string;
  rating: { rate: number; count: number };
};

function isUuid(s: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
    s
  );
}

function rowToProduct(r: CartItemRow): Product {
  return {
    id: r.id,
    title: r.title,
    price: r.price,
    description: r.description,
    category: r.category,
    image: r.image,
    rating: r.rating,
  };
}

function rowsToItemsMap(rows: CartItemRow[]): Record<number, { product: Product; quantity: number }> {
  const items: Record<number, { product: Product; quantity: number }> = {};
  for (const r of rows) {
    items[r.product_id] = { product: rowToProduct(r), quantity: r.quantity };
  }
  return items;
}

async function fetchCartRows(
  pool: pg.Pool,
  cartId: string
): Promise<CartItemRow[]> {
  const { rows } = await pool.query<CartItemRow>(
    `SELECT
      ci.product_id,
      ci.quantity,
      p.id,
      p.title,
      p.price::float8 AS price,
      p.description,
      p.category,
      p.image,
      json_build_object(
        'rate', p.rating_rate::float8,
        'count', p.rating_count
      ) AS rating
     FROM cart_items ci
     JOIN products p ON p.id = ci.product_id
     WHERE ci.cart_id = $1
     ORDER BY p.id`,
    [cartId]
  );
  return rows;
}

async function cartExists(pool: pg.Pool, cartId: string): Promise<boolean> {
  const { rowCount } = await pool.query(`SELECT 1 FROM carts WHERE id = $1`, [cartId]);
  return (rowCount ?? 0) > 0;
}

export function registerCartRoutes(app: Express, pool: pg.Pool): void {
  app.post("/carts", async (_req: Request, res: Response) => {
    try {
      const { rows } = await pool.query<{ id: string }>(
        `INSERT INTO carts DEFAULT VALUES RETURNING id::text AS id`
      );
      res.status(201).json({ id: rows[0].id });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Failed to create cart" });
    }
  });

  app.get("/carts/:cartId", async (req: Request, res: Response) => {
    const { cartId } = req.params;
    if (!isUuid(cartId)) {
      res.status(400).json({ error: "Invalid cart id" });
      return;
    }
    try {
      if (!(await cartExists(pool, cartId))) {
        res.status(404).json({ error: "Cart not found" });
        return;
      }
      const rows = await fetchCartRows(pool, cartId);
      res.json({ items: rowsToItemsMap(rows) });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Failed to load cart" });
    }
  });

  app.post("/carts/:cartId/add", async (req: Request, res: Response) => {
    const { cartId } = req.params;
    if (!isUuid(cartId)) {
      res.status(400).json({ error: "Invalid cart id" });
      return;
    }
    const productId = (req.body as { productId?: unknown }).productId;
    if (typeof productId !== "number" || !Number.isInteger(productId)) {
      res.status(400).json({ error: "productId must be an integer" });
      return;
    }
    try {
      if (!(await cartExists(pool, cartId))) {
        res.status(404).json({ error: "Cart not found" });
        return;
      }
      const pCheck = await pool.query(`SELECT 1 FROM products WHERE id = $1`, [productId]);
      if ((pCheck.rowCount ?? 0) === 0) {
        res.status(400).json({ error: "Unknown product" });
        return;
      }
      await pool.query(
        `INSERT INTO cart_items (cart_id, product_id, quantity)
         VALUES ($1::uuid, $2, 1)
         ON CONFLICT (cart_id, product_id)
         DO UPDATE SET quantity = cart_items.quantity + 1`,
        [cartId, productId]
      );
      const rows = await fetchCartRows(pool, cartId);
      res.json({ items: rowsToItemsMap(rows) });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Failed to update cart" });
    }
  });

  app.post("/carts/:cartId/decrement", async (req: Request, res: Response) => {
    const { cartId } = req.params;
    if (!isUuid(cartId)) {
      res.status(400).json({ error: "Invalid cart id" });
      return;
    }
    const productId = (req.body as { productId?: unknown }).productId;
    if (typeof productId !== "number" || !Number.isInteger(productId)) {
      res.status(400).json({ error: "productId must be an integer" });
      return;
    }
    const client = await pool.connect();
    try {
      if (!(await cartExists(pool, cartId))) {
        res.status(404).json({ error: "Cart not found" });
        return;
      }
      await client.query("BEGIN");
      await client.query(
        `DELETE FROM cart_items
         WHERE cart_id = $1::uuid AND product_id = $2 AND quantity = 1`,
        [cartId, productId]
      );
      await client.query(
        `UPDATE cart_items SET quantity = quantity - 1
         WHERE cart_id = $1::uuid AND product_id = $2`,
        [cartId, productId]
      );
      await client.query("COMMIT");
      const rows = await fetchCartRows(pool, cartId);
      res.json({ items: rowsToItemsMap(rows) });
    } catch (err) {
      try {
        await client.query("ROLLBACK");
      } catch {
        /* ignore */
      }
      console.error(err);
      res.status(500).json({ error: "Failed to update cart" });
    } finally {
      client.release();
    }
  });

  app.delete("/carts/:cartId/items/:productId", async (req: Request, res: Response) => {
    const { cartId, productId: pid } = req.params;
    if (!isUuid(cartId)) {
      res.status(400).json({ error: "Invalid cart id" });
      return;
    }
    const productId = Number(pid);
    if (!Number.isInteger(productId)) {
      res.status(400).json({ error: "Invalid product id" });
      return;
    }
    try {
      if (!(await cartExists(pool, cartId))) {
        res.status(404).json({ error: "Cart not found" });
        return;
      }
      await pool.query(
        `DELETE FROM cart_items WHERE cart_id = $1::uuid AND product_id = $2`,
        [cartId, productId]
      );
      const rows = await fetchCartRows(pool, cartId);
      res.json({ items: rowsToItemsMap(rows) });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Failed to update cart" });
    }
  });

  app.delete("/carts/:cartId/items", async (req: Request, res: Response) => {
    const { cartId } = req.params;
    if (!isUuid(cartId)) {
      res.status(400).json({ error: "Invalid cart id" });
      return;
    }
    try {
      if (!(await cartExists(pool, cartId))) {
        res.status(404).json({ error: "Cart not found" });
        return;
      }
      await pool.query(`DELETE FROM cart_items WHERE cart_id = $1::uuid`, [cartId]);
      res.json({ items: {} });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Failed to clear cart" });
    }
  });
}
