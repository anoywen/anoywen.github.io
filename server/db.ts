import Database from 'better-sqlite3';
import fs from 'fs';
import path from 'path';

const DATA_DIR = path.resolve(process.cwd(), 'data');
export const UPLOADS_DIR = path.resolve(process.cwd(), 'uploads');
const DB_PATH = path.join(DATA_DIR, 'motoparts.db');
const SCHEMA_PATH = path.resolve(process.cwd(), 'server', 'schema.sql');

if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}
if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

export const db = new Database(DB_PATH);
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

// If upgrading from an older schema without brand_name on products, recreate schema cleanly for the demo seed
const existingCols = db.prepare("PRAGMA table_info('products')").all() as Array<{ name: string }>;
if (existingCols.length > 0 && !existingCols.some((c) => c.name === 'brand_name')) {
  db.exec(`
    PRAGMA foreign_keys = OFF;
    DROP TABLE IF EXISTS review_reports;
    DROP TABLE IF EXISTS review_helpful_votes;
    DROP TABLE IF EXISTS review_images;
    DROP TABLE IF EXISTS reviews;
    DROP TABLE IF EXISTS order_items;
    DROP TABLE IF EXISTS orders;
    DROP TABLE IF EXISTS cart_items;
    DROP TABLE IF EXISTS product_images;
    DROP TABLE IF EXISTS products;
    DROP TABLE IF EXISTS brands;
    DROP TABLE IF EXISTS countries;
    DROP TABLE IF EXISTS categories;
    DROP TABLE IF EXISTS users;
    PRAGMA foreign_keys = ON;
  `);
}

// Initialize schema tables and indexes
const schemaSql = fs.readFileSync(SCHEMA_PATH, 'utf-8');
db.exec(schemaSql);

// Migrate existing orders table to support to_pay, return_requested, returned, cancelled statuses and return_reason
const ordersMaster = db
  .prepare("SELECT sql FROM sqlite_master WHERE type = 'table' AND name = 'orders'")
  .get() as { sql: string } | undefined;
if (ordersMaster && (!ordersMaster.sql.includes("'to_pay'") || !ordersMaster.sql.includes('return_reason'))) {
  db.exec('PRAGMA foreign_keys = OFF;');
  db.transaction(() => {
    db.exec(`
      CREATE TABLE orders_migrated (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        order_ref TEXT NOT NULL UNIQUE,
        buyer_id INTEGER NOT NULL,
        shipping_name TEXT NOT NULL,
        shipping_address TEXT NOT NULL,
        shipping_phone TEXT NOT NULL,
        payment_method TEXT NOT NULL CHECK (payment_method IN ('COD', 'GCash', 'Card')),
        total_php REAL NOT NULL CHECK (total_php >= 0),
        status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('to_pay', 'pending', 'shipped', 'delivered', 'return_requested', 'returned', 'cancelled')),
        return_reason TEXT NOT NULL DEFAULT '',
        created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (buyer_id) REFERENCES users(id) ON DELETE CASCADE
      );
      INSERT INTO orders_migrated (id, order_ref, buyer_id, shipping_name, shipping_address, shipping_phone, payment_method, total_php, status, created_at)
      SELECT id, order_ref, buyer_id, shipping_name, shipping_address, shipping_phone, payment_method, total_php, status, created_at FROM orders;
      DROP TABLE orders;
      ALTER TABLE orders_migrated RENAME TO orders;
      CREATE INDEX IF NOT EXISTS idx_orders_buyer ON orders(buyer_id);
    `);
  })();
  db.exec('PRAGMA foreign_keys = ON;');
}

/**
 * Recalculates and persists avg_rating and review_count on the products table
 * whenever a review is created, updated, or deleted.
 */
export function recalculateProductRating(productId: number): { avgRating: number; reviewCount: number } {
  const row = db
    .prepare(
      `SELECT COUNT(*) AS count, COALESCE(AVG(rating), 0) AS avg
       FROM reviews
       WHERE product_id = ?`
    )
    .get(productId) as { count: number; avg: number };

  const avgRating = row.count > 0 ? Math.round(row.avg * 10) / 10 : 0;
  const reviewCount = row.count;

  db.prepare(
    `UPDATE products
     SET avg_rating = ?, review_count = ?, updated_at = CURRENT_TIMESTAMP
     WHERE id = ?`
  ).run(avgRating, reviewCount, productId);

  return { avgRating, reviewCount };
}
