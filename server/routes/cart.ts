import { Router } from 'express';
import { db } from '../db';
import { requireAuth, type AuthRequest } from '../middleware/auth';
import { normalizeGuestCartItems } from '../utils/marketplace';

const router = Router();

function fetchUserCart(userId: number) {
  const rows = db
    .prepare(
      `SELECT ci.id AS itemId, ci.product_id AS productId, ci.quantity,
              p.name, p.price_php AS pricePhp, p.stock, p.condition, p.seller_id AS sellerId,
              u.name AS sellerName,
              (SELECT pi.image_url FROM product_images pi WHERE pi.product_id = p.id ORDER BY pi.sort_order ASC, pi.id ASC LIMIT 1) AS imageUrl
       FROM cart_items ci
       JOIN products p ON p.id = ci.product_id
       JOIN users u ON u.id = p.seller_id
       WHERE ci.user_id = ?
       ORDER BY ci.created_at DESC`
    )
    .all(userId) as Array<{
    itemId: number;
    productId: number;
    quantity: number;
    name: string;
    pricePhp: number;
    stock: number;
    condition: string;
    sellerId: number;
    sellerName: string;
    imageUrl: string | null;
  }>;

  let totalPhp = 0;
  let itemCount = 0;
  const items = rows.map((r) => {
    const subtotalPhp = Math.round(r.pricePhp * r.quantity * 100) / 100;
    totalPhp += subtotalPhp;
    itemCount += r.quantity;
    return {
      ...r,
      subtotalPhp,
    };
  });

  return {
    items,
    itemCount,
    totalPhp: Math.round(totalPhp * 100) / 100,
  };
}

// Public read-only cart preview for guests (uses authoritative DB prices and stock)
router.post('/preview', (req, res) => {
  const normalized = normalizeGuestCartItems(req.body?.items);
  if (normalized.length === 0) {
    res.json({ items: [], itemCount: 0, totalPhp: 0 });
    return;
  }

  const placeholders = normalized.map(() => '?').join(',');
  const rows = db
    .prepare(
      `SELECT p.id AS productId, p.name, p.price_php AS pricePhp, p.stock, p.condition,
              p.seller_id AS sellerId, u.name AS sellerName,
              (SELECT pi.image_url FROM product_images pi WHERE pi.product_id = p.id ORDER BY pi.sort_order ASC, pi.id ASC LIMIT 1) AS imageUrl
       FROM products p
       JOIN users u ON u.id = p.seller_id
       WHERE p.id IN (${placeholders})`
    )
    .all(...normalized.map((i) => i.productId)) as Array<{
    productId: number;
    name: string;
    pricePhp: number;
    stock: number;
    condition: string;
    sellerId: number;
    sellerName: string;
    imageUrl: string | null;
  }>;

  const rowMap = new Map(rows.map((r) => [r.productId, r]));
  let totalPhp = 0;
  let itemCount = 0;
  const items = [];

  for (const entry of normalized) {
    const prod = rowMap.get(entry.productId);
    if (!prod || prod.stock <= 0) continue;
    const clampedQty = Math.min(entry.quantity, prod.stock);
    const subtotalPhp = Math.round(prod.pricePhp * clampedQty * 100) / 100;
    totalPhp += subtotalPhp;
    itemCount += clampedQty;
    items.push({
      itemId: prod.productId,
      productId: prod.productId,
      quantity: clampedQty,
      name: prod.name,
      pricePhp: prod.pricePhp,
      stock: prod.stock,
      condition: prod.condition,
      sellerId: prod.sellerId,
      sellerName: prod.sellerName,
      imageUrl: prod.imageUrl,
      subtotalPhp,
    });
  }

  res.json({
    items,
    itemCount,
    totalPhp: Math.round(totalPhp * 100) / 100,
  });
});

// Merge guest cart items into the signed-in user's database cart
router.post('/merge', requireAuth, (req: AuthRequest, res) => {
  const normalized = normalizeGuestCartItems(req.body?.items);
  if (normalized.length === 0) {
    res.json(fetchUserCart(req.user!.id));
    return;
  }

  db.transaction(() => {
    const getProduct = db.prepare('SELECT id, seller_id, stock FROM products WHERE id = ?');
    const getExisting = db.prepare(
      'SELECT id, quantity FROM cart_items WHERE user_id = ? AND product_id = ?'
    );
    const insertItem = db.prepare(
      'INSERT INTO cart_items (user_id, product_id, quantity) VALUES (?, ?, ?)'
    );
    const updateItem = db.prepare('UPDATE cart_items SET quantity = ? WHERE id = ?');

    for (const entry of normalized) {
      const product = getProduct.get(entry.productId) as
        | { id: number; seller_id: number; stock: number }
        | undefined;
      if (!product || product.stock <= 0 || product.seller_id === req.user!.id) {
        continue;
      }

      const existing = getExisting.get(req.user!.id, entry.productId) as
        | { id: number; quantity: number }
        | undefined;
      const mergedQty = Math.min((existing?.quantity ?? 0) + entry.quantity, product.stock);
      if (mergedQty <= 0) continue;

      if (existing) {
        updateItem.run(mergedQty, existing.id);
      } else {
        insertItem.run(req.user!.id, entry.productId, mergedQty);
      }
    }
  })();

  res.json(fetchUserCart(req.user!.id));
});

router.get('/', requireAuth, (req: AuthRequest, res) => {
  res.json(fetchUserCart(req.user!.id));
});

router.post('/', requireAuth, (req: AuthRequest, res) => {
  const productId = Number(req.body?.productId);
  const quantity = req.body?.quantity === undefined ? 1 : Number(req.body.quantity);

  if (!Number.isInteger(productId) || productId <= 0) {
    res.status(400).json({ error: 'Valid product ID is required.' });
    return;
  }
  if (!Number.isInteger(quantity) || quantity <= 0) {
    res.status(400).json({ error: 'Quantity must be at least 1.' });
    return;
  }

  const product = db
    .prepare('SELECT id, seller_id, stock, name FROM products WHERE id = ?')
    .get(productId) as { id: number; seller_id: number; stock: number; name: string } | undefined;

  if (!product) {
    res.status(404).json({ error: 'Part listing not found.' });
    return;
  }
  if (product.seller_id === req.user!.id) {
    res.status(403).json({ error: 'You cannot add your own listing to your cart.' });
    return;
  }
  if (product.stock <= 0) {
    res.status(400).json({ error: 'This part is currently out of stock.' });
    return;
  }

  const existing = db
    .prepare('SELECT id, quantity FROM cart_items WHERE user_id = ? AND product_id = ?')
    .get(req.user!.id, productId) as { id: number; quantity: number } | undefined;

  const newQty = (existing?.quantity ?? 0) + quantity;
  if (newQty > product.stock) {
    res.status(400).json({
      error: `Only ${product.stock} unit(s) available in stock${
        existing ? ` (you already have ${existing.quantity} in your cart)` : ''
      }.`,
    });
    return;
  }

  if (existing) {
    db.prepare('UPDATE cart_items SET quantity = ? WHERE id = ?').run(newQty, existing.id);
  } else {
    db.prepare('INSERT INTO cart_items (user_id, product_id, quantity) VALUES (?, ?, ?)').run(
      req.user!.id,
      productId,
      newQty
    );
  }

  res.status(201).json(fetchUserCart(req.user!.id));
});

router.put('/:itemId', requireAuth, (req: AuthRequest, res) => {
  const itemId = Number(req.params.itemId);
  const quantity = Number(req.body?.quantity);

  if (!Number.isInteger(itemId) || itemId <= 0) {
    res.status(400).json({ error: 'Invalid cart item ID.' });
    return;
  }
  if (!Number.isInteger(quantity) || quantity < 1) {
    res.status(400).json({ error: 'Quantity must be at least 1.' });
    return;
  }

  const cartRow = db
    .prepare(
      `SELECT ci.id, ci.user_id, p.stock
       FROM cart_items ci
       JOIN products p ON p.id = ci.product_id
       WHERE ci.id = ?`
    )
    .get(itemId) as { id: number; user_id: number; stock: number } | undefined;

  if (!cartRow || cartRow.user_id !== req.user!.id) {
    res.status(404).json({ error: 'Cart item not found.' });
    return;
  }

  if (quantity > cartRow.stock) {
    res.status(400).json({ error: `Cannot exceed seller stock (${cartRow.stock} available).` });
    return;
  }

  db.prepare('UPDATE cart_items SET quantity = ? WHERE id = ?').run(quantity, itemId);
  res.json(fetchUserCart(req.user!.id));
});

router.delete('/:itemId', requireAuth, (req: AuthRequest, res) => {
  const itemId = Number(req.params.itemId);
  if (!Number.isInteger(itemId) || itemId <= 0) {
    res.status(400).json({ error: 'Invalid cart item ID.' });
    return;
  }

  const deleted = db.prepare('DELETE FROM cart_items WHERE id = ? AND user_id = ?').run(itemId, req.user!.id);
  if (deleted.changes === 0) {
    res.status(404).json({ error: 'Cart item not found.' });
    return;
  }

  res.json(fetchUserCart(req.user!.id));
});

export default router;
