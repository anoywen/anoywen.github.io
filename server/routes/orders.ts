import { Router } from 'express';
import { db } from '../db';
import { requireAuth, type AuthRequest } from '../middleware/auth';
import {
  canAdvanceOrderStatus,
  generateOrderRef,
  sanitizeText,
  validateCheckoutPayload,
  type OrderStatus,
} from '../utils/marketplace';

const router = Router();

router.post('/', requireAuth, (req: AuthRequest, res) => {
  const validation = validateCheckoutPayload({
    shippingName: req.body?.shippingName,
    shippingAddress: req.body?.shippingAddress,
    shippingPhone: req.body?.shippingPhone,
    paymentMethod: req.body?.paymentMethod,
  });

  if (!validation.valid || !validation.data) {
    res.status(400).json({ error: validation.errors[0], errors: validation.errors });
    return;
  }

  const shipping = validation.data;
  const payLater = req.body?.payLater === true && shipping.paymentMethod !== 'COD';
  const initialStatus: OrderStatus = payLater ? 'to_pay' : 'pending';

  try {
    const orderResult = db.transaction(() => {
      const cartItems = db
        .prepare(
          `SELECT ci.id AS cartItemId, ci.product_id AS productId, ci.quantity,
                  p.name, p.price_php AS pricePhp, p.stock, p.seller_id AS sellerId
           FROM cart_items ci
           JOIN products p ON p.id = ci.product_id
           WHERE ci.user_id = ?`
        )
        .all(req.user!.id) as Array<{
        cartItemId: number;
        productId: number;
        quantity: number;
        name: string;
        pricePhp: number;
        stock: number;
        sellerId: number;
      }>;

      if (cartItems.length === 0) {
        throw new Error('EMPTY_CART');
      }

      let totalPhp = 0;
      for (const item of cartItems) {
        if (item.sellerId === req.user!.id) {
          throw new Error(`SELF_BUY:${item.name}`);
        }
        if (item.stock < item.quantity) {
          throw new Error(`OUT_OF_STOCK:${item.name}:${item.stock}`);
        }
        totalPhp += item.pricePhp * item.quantity;
      }

      totalPhp = Math.round(totalPhp * 100) / 100;
      const tempRef = `TMP-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

      const orderInsert = db
        .prepare(
          `INSERT INTO orders (order_ref, buyer_id, shipping_name, shipping_address, shipping_phone, payment_method, total_php, status)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
        )
        .run(
          tempRef,
          req.user!.id,
          shipping.shippingName,
          shipping.shippingAddress,
          shipping.shippingPhone,
          shipping.paymentMethod,
          totalPhp,
          initialStatus
        );

      const orderId = Number(orderInsert.lastInsertRowid);
      const orderRef = generateOrderRef(orderId);
      db.prepare('UPDATE orders SET order_ref = ? WHERE id = ?').run(orderRef, orderId);

      const insertItem = db.prepare(
        `INSERT INTO order_items (order_id, product_id, seller_id, quantity, unit_price_php)
         VALUES (?, ?, ?, ?, ?)`
      );
      const deductStock = db.prepare(
        `UPDATE products SET stock = stock - ?, updated_at = CURRENT_TIMESTAMP WHERE id = ? AND stock >= ?`
      );

      for (const item of cartItems) {
        const stockUpdate = deductStock.run(item.quantity, item.productId, item.quantity);
        if (stockUpdate.changes === 0) {
          throw new Error(`OUT_OF_STOCK:${item.name}:0`);
        }
        insertItem.run(orderId, item.productId, item.sellerId, item.quantity, item.pricePhp);
      }

      db.prepare('DELETE FROM cart_items WHERE user_id = ?').run(req.user!.id);

      return {
        id: orderId,
        orderRef,
        totalPhp,
        paymentMethod: shipping.paymentMethod,
        status: initialStatus,
        shippingName: shipping.shippingName,
        shippingAddress: shipping.shippingAddress,
        shippingPhone: shipping.shippingPhone,
        items: cartItems.map((i) => ({
          productId: i.productId,
          name: i.name,
          quantity: i.quantity,
          unitPricePhp: i.pricePhp,
        })),
      };
    })();

    res.status(201).json({ order: orderResult });
  } catch (err) {
    const msg = err instanceof Error ? err.message : '';
    if (msg === 'EMPTY_CART') {
      res.status(400).json({ error: 'Your cart is empty.' });
      return;
    }
    if (msg.startsWith('SELF_BUY:')) {
      res.status(403).json({ error: `You cannot buy your own listing (${msg.split(':')[1]}).` });
      return;
    }
    if (msg.startsWith('OUT_OF_STOCK:')) {
      const [, name, stock] = msg.split(':');
      res.status(400).json({ error: `"${name}" only has ${stock} unit(s) left in stock.` });
      return;
    }
    res.status(500).json({ error: 'Could not place order. Please try again.' });
  }
});

router.get('/bought', requireAuth, (req: AuthRequest, res) => {
  const orders = db
    .prepare(
      `SELECT id, order_ref AS orderRef, shipping_name AS shippingName, shipping_address AS shippingAddress,
              shipping_phone AS shippingPhone, payment_method AS paymentMethod, total_php AS totalPhp,
              status, return_reason AS returnReason, created_at AS createdAt
       FROM orders
       WHERE buyer_id = ?
       ORDER BY created_at DESC, id DESC`
    )
    .all(req.user!.id) as Array<{
    id: number;
    orderRef: string;
    shippingName: string;
    shippingAddress: string;
    shippingPhone: string;
    paymentMethod: string;
    totalPhp: number;
    status: OrderStatus;
    returnReason: string;
    createdAt: string;
  }>;

  const getItems = db.prepare(
    `SELECT oi.id, oi.product_id AS productId, oi.quantity, oi.unit_price_php AS unitPricePhp,
            p.name AS productName, u.name AS sellerName,
            (SELECT pi.image_url FROM product_images pi WHERE pi.product_id = p.id ORDER BY pi.sort_order ASC, pi.id ASC LIMIT 1) AS imageUrl,
            (SELECT r.id FROM reviews r WHERE r.product_id = p.id AND r.user_id = ? LIMIT 1) AS existingReviewId
     FROM order_items oi
     JOIN products p ON p.id = oi.product_id
     JOIN users u ON u.id = oi.seller_id
     WHERE oi.order_id = ?`
  );

  const enriched = orders.map((o) => {
    const items = getItems.all(req.user!.id, o.id) as Array<{
      id: number;
      productId: number;
      quantity: number;
      unitPricePhp: number;
      productName: string;
      sellerName: string;
      imageUrl: string | null;
      existingReviewId: number | null;
    }>;
    return {
      ...o,
      items: items.map((it) => ({
        ...it,
        hasReviewed: it.existingReviewId !== null,
      })),
    };
  });

  res.json({ orders: enriched });
});

router.get('/sold', requireAuth, (req: AuthRequest, res) => {
  const orders = db
    .prepare(
      `SELECT DISTINCT o.id, o.order_ref AS orderRef, o.shipping_name AS shippingName,
              o.shipping_address AS shippingAddress, o.shipping_phone AS shippingPhone,
              o.payment_method AS paymentMethod, o.status, o.return_reason AS returnReason,
              o.created_at AS createdAt, bu.name AS buyerName
       FROM orders o
       JOIN order_items oi ON oi.order_id = o.id
       JOIN users bu ON bu.id = o.buyer_id
       WHERE oi.seller_id = ?
       ORDER BY o.created_at DESC, o.id DESC`
    )
    .all(req.user!.id) as Array<{
    id: number;
    orderRef: string;
    shippingName: string;
    shippingAddress: string;
    shippingPhone: string;
    paymentMethod: string;
    status: OrderStatus;
    returnReason: string;
    createdAt: string;
    buyerName: string;
  }>;

  const getSellerItems = db.prepare(
    `SELECT oi.id, oi.product_id AS productId, oi.quantity, oi.unit_price_php AS unitPricePhp,
            p.name AS productName,
            (SELECT pi.image_url FROM product_images pi WHERE pi.product_id = p.id ORDER BY pi.sort_order ASC, pi.id ASC LIMIT 1) AS imageUrl
     FROM order_items oi
     JOIN products p ON p.id = oi.product_id
     WHERE oi.order_id = ? AND oi.seller_id = ?`
  );

  const enriched = orders.map((o) => {
    const items = getSellerItems.all(o.id, req.user!.id) as Array<{
      id: number;
      productId: number;
      quantity: number;
      unitPricePhp: number;
      productName: string;
      imageUrl: string | null;
    }>;
    const sellerSubtotalPhp = items.reduce((sum, it) => sum + it.unitPricePhp * it.quantity, 0);
    return {
      ...o,
      sellerSubtotalPhp: Math.round(sellerSubtotalPhp * 100) / 100,
      items,
    };
  });

  res.json({ orders: enriched });
});

// Buyer completes simulated payment for a "to_pay" order -> moves to "pending" (To Ship)
router.post('/:id/pay', requireAuth, (req: AuthRequest, res) => {
  const orderId = Number(req.params.id);
  if (!Number.isInteger(orderId) || orderId <= 0) {
    res.status(400).json({ error: 'Invalid order ID.' });
    return;
  }

  const order = db
    .prepare('SELECT id, buyer_id, status, payment_method FROM orders WHERE id = ?')
    .get(orderId) as
    | { id: number; buyer_id: number; status: OrderStatus; payment_method: string }
    | undefined;

  if (!order) {
    res.status(404).json({ error: 'Order not found.' });
    return;
  }
  if (order.buyer_id !== req.user!.id) {
    res.status(403).json({ error: 'Only the buyer can complete payment for this order.' });
    return;
  }
  if (order.status !== 'to_pay') {
    res.status(400).json({ error: 'This order is already paid or processed.' });
    return;
  }

  const requestedMethod = req.body?.paymentMethod;
  const paymentMethod =
    requestedMethod === 'COD' || requestedMethod === 'GCash' || requestedMethod === 'Card'
      ? requestedMethod
      : order.payment_method;

  db.prepare("UPDATE orders SET status = 'pending', payment_method = ? WHERE id = ?").run(
    paymentMethod,
    orderId
  );

  res.json({ id: orderId, status: 'pending', paymentMethod });
});

// Buyer confirms receipt on a "shipped" (To Receive) order -> moves to "delivered" (To Review)
router.post('/:id/receive', requireAuth, (req: AuthRequest, res) => {
  const orderId = Number(req.params.id);
  if (!Number.isInteger(orderId) || orderId <= 0) {
    res.status(400).json({ error: 'Invalid order ID.' });
    return;
  }

  const order = db.prepare('SELECT id, buyer_id, status FROM orders WHERE id = ?').get(orderId) as
    | { id: number; buyer_id: number; status: OrderStatus }
    | undefined;

  if (!order) {
    res.status(404).json({ error: 'Order not found.' });
    return;
  }
  if (order.buyer_id !== req.user!.id) {
    res.status(403).json({ error: 'Only the buyer can confirm order delivery.' });
    return;
  }
  if (!canAdvanceOrderStatus(order.status, 'delivered') || order.status !== 'shipped') {
    res.status(400).json({ error: 'Only shipped orders can be confirmed as received.' });
    return;
  }

  db.prepare("UPDATE orders SET status = 'delivered' WHERE id = ?").run(orderId);
  res.json({ id: orderId, status: 'delivered' });
});

// Buyer requests a return/refund on a "delivered" order
router.post('/:id/return', requireAuth, (req: AuthRequest, res) => {
  const orderId = Number(req.params.id);
  if (!Number.isInteger(orderId) || orderId <= 0) {
    res.status(400).json({ error: 'Invalid order ID.' });
    return;
  }

  const reason = sanitizeText(req.body?.reason, 300);
  if (reason.length < 4) {
    res.status(400).json({ error: 'Please provide a brief reason for your return request.' });
    return;
  }

  const order = db.prepare('SELECT id, buyer_id, status FROM orders WHERE id = ?').get(orderId) as
    | { id: number; buyer_id: number; status: OrderStatus }
    | undefined;

  if (!order) {
    res.status(404).json({ error: 'Order not found.' });
    return;
  }
  if (order.buyer_id !== req.user!.id) {
    res.status(403).json({ error: 'Only the buyer can request a return on this order.' });
    return;
  }
  if (!canAdvanceOrderStatus(order.status, 'return_requested')) {
    res.status(400).json({ error: 'Returns can only be requested for delivered orders.' });
    return;
  }

  db.prepare("UPDATE orders SET status = 'return_requested', return_reason = ? WHERE id = ?").run(
    reason,
    orderId
  );
  res.json({ id: orderId, status: 'return_requested', returnReason: reason });
});

// Buyer cancels an unpaid ("to_pay") or unshipped ("pending") order and restores stock
router.post('/:id/cancel', requireAuth, (req: AuthRequest, res) => {
  const orderId = Number(req.params.id);
  if (!Number.isInteger(orderId) || orderId <= 0) {
    res.status(400).json({ error: 'Invalid order ID.' });
    return;
  }

  const order = db.prepare('SELECT id, buyer_id, status FROM orders WHERE id = ?').get(orderId) as
    | { id: number; buyer_id: number; status: OrderStatus }
    | undefined;

  if (!order) {
    res.status(404).json({ error: 'Order not found.' });
    return;
  }
  if (order.buyer_id !== req.user!.id) {
    res.status(403).json({ error: 'Only the buyer can cancel this order.' });
    return;
  }
  if (!canAdvanceOrderStatus(order.status, 'cancelled')) {
    res.status(400).json({ error: `Cannot cancel an order that is already ${order.status}.` });
    return;
  }

  db.transaction(() => {
    const items = db
      .prepare('SELECT product_id, quantity FROM order_items WHERE order_id = ?')
      .all(orderId) as Array<{ product_id: number; quantity: number }>;
    const restoreStock = db.prepare(
      'UPDATE products SET stock = stock + ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?'
    );
    for (const item of items) {
      restoreStock.run(item.quantity, item.product_id);
    }
    db.prepare("UPDATE orders SET status = 'cancelled' WHERE id = ?").run(orderId);
  })();

  res.json({ id: orderId, status: 'cancelled' });
});

router.patch('/:id/status', requireAuth, (req: AuthRequest, res) => {
  const orderId = Number(req.params.id);
  const nextStatus = req.body?.status;

  if (!Number.isInteger(orderId) || orderId <= 0) {
    res.status(400).json({ error: 'Invalid order ID.' });
    return;
  }
  if (nextStatus !== 'shipped' && nextStatus !== 'delivered' && nextStatus !== 'returned') {
    res.status(400).json({ error: 'Status must be shipped, delivered, or returned.' });
    return;
  }

  const order = db.prepare('SELECT id, status FROM orders WHERE id = ?').get(orderId) as
    | { id: number; status: OrderStatus }
    | undefined;
  if (!order) {
    res.status(404).json({ error: 'Order not found.' });
    return;
  }

  const sellerCheck = db
    .prepare('SELECT id FROM order_items WHERE order_id = ? AND seller_id = ? LIMIT 1')
    .get(orderId, req.user!.id);
  if (!sellerCheck) {
    res.status(403).json({ error: 'Only a seller on this order can update fulfillment status.' });
    return;
  }

  if (!canAdvanceOrderStatus(order.status, nextStatus)) {
    res.status(400).json({ error: `Cannot change order from ${order.status} to ${nextStatus}.` });
    return;
  }

  db.transaction(() => {
    if (nextStatus === 'returned') {
      const items = db
        .prepare('SELECT product_id, quantity FROM order_items WHERE order_id = ? AND seller_id = ?')
        .all(orderId, req.user!.id) as Array<{ product_id: number; quantity: number }>;
      const restoreStock = db.prepare(
        'UPDATE products SET stock = stock + ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?'
      );
      for (const item of items) {
        restoreStock.run(item.quantity, item.product_id);
      }
    }
    db.prepare('UPDATE orders SET status = ? WHERE id = ?').run(nextStatus, orderId);
  })();

  res.json({ id: orderId, status: nextStatus });
});

export default router;

