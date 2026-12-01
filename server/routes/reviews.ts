import { Router } from 'express';
import { db, recalculateProductRating } from '../db';
import { optionalAuth, requireAuth, type AuthRequest } from '../middleware/auth';
import { deleteUploadedFile, uploadImages } from '../middleware/upload';
import { computeRatingBreakdown, sanitizeText, validateRating } from '../utils/marketplace';

const router = Router();

function checkReviewEligibility(productId: number, userId?: number) {
  const product = db.prepare('SELECT id, seller_id FROM products WHERE id = ?').get(productId) as
    | { id: number; seller_id: number }
    | undefined;

  if (!product) {
    return { exists: false, canReview: false, isSeller: false, reason: 'Product not found.' };
  }
  if (!userId) {
    return {
      exists: true,
      canReview: false,
      isSeller: false,
      reason: 'Sign in with a verified purchase to write a review.',
    };
  }
  if (product.seller_id === userId) {
    return {
      exists: true,
      canReview: false,
      isSeller: true,
      reason: 'Sellers cannot review their own listings.',
    };
  }

  const existing = db
    .prepare('SELECT id FROM reviews WHERE product_id = ? AND user_id = ?')
    .get(productId, userId) as { id: number } | undefined;
  if (existing) {
    return {
      exists: true,
      canReview: false,
      isSeller: false,
      existingReviewId: existing.id,
      reason: 'You have already reviewed this part. You can edit or delete your review below.',
    };
  }

  const deliveredOrder = db
    .prepare(
      `SELECT o.id AS orderId
       FROM orders o
       JOIN order_items oi ON oi.order_id = o.id
       WHERE o.buyer_id = ? AND o.status = 'delivered' AND oi.product_id = ?
       ORDER BY o.created_at DESC
       LIMIT 1`
    )
    .get(userId, productId) as { orderId: number } | undefined;

  if (!deliveredOrder) {
    return {
      exists: true,
      canReview: false,
      isSeller: false,
      reason: 'Only buyers with a delivered order containing this part can submit a review.',
    };
  }

  return {
    exists: true,
    canReview: true,
    isSeller: false,
    deliveredOrderId: deliveredOrder.orderId,
    reason: 'Verified purchase eligible for review.',
  };
}

router.get('/products/:id/reviews', optionalAuth, (req: AuthRequest, res) => {
  const productId = Number(req.params.id);
  if (!Number.isInteger(productId) || productId <= 0) {
    res.status(400).json({ error: 'Invalid product ID.' });
    return;
  }

  const product = db.prepare('SELECT id, seller_id FROM products WHERE id = ?').get(productId) as
    | { id: number; seller_id: number }
    | undefined;
  if (!product) {
    res.status(404).json({ error: 'Product not found.' });
    return;
  }

  const sort = typeof req.query.sort === 'string' ? req.query.sort : 'newest';
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = 5;
  const offset = (page - 1) * limit;
  const starFilter = req.query.star ? Number(req.query.star) : null;

  const allRatingsRows = db
    .prepare('SELECT rating FROM reviews WHERE product_id = ?')
    .all(productId) as Array<{ rating: number }>;
  const summary = computeRatingBreakdown(allRatingsRows.map((r) => r.rating));

  const whereParts = ['r.product_id = ?'];
  const params: Array<number> = [productId];
  if (starFilter && Number.isInteger(starFilter) && starFilter >= 1 && starFilter <= 5) {
    whereParts.push('r.rating = ?');
    params.push(starFilter);
  }
  const whereSql = whereParts.join(' AND ');

  let orderBy = 'r.created_at DESC, r.id DESC';
  if (sort === 'highest') orderBy = 'r.rating DESC, r.helpful_count DESC, r.created_at DESC';
  else if (sort === 'lowest') orderBy = 'r.rating ASC, r.created_at DESC';

  const filteredTotalRow = db
    .prepare(`SELECT COUNT(*) AS count FROM reviews r WHERE ${whereSql}`)
    .get(...params) as { count: number };

  const rows = db
    .prepare(
      `SELECT r.*, u.name AS reviewer_name
       FROM reviews r
       JOIN users u ON u.id = r.user_id
       WHERE ${whereSql}
       ORDER BY ${orderBy}
       LIMIT ? OFFSET ?`
    )
    .all(...params, limit, offset) as Array<{
    id: number;
    product_id: number;
    user_id: number;
    order_id: number;
    rating: number;
    title: string;
    comment: string;
    seller_reply: string;
    seller_replied_at: string | null;
    helpful_count: number;
    created_at: string;
    updated_at: string;
    reviewer_name: string;
  }>;

  const reviewIds = rows.map((r) => r.id);
  const imageMap = new Map<number, string[]>();
  const votedSet = new Set<number>();

  if (reviewIds.length > 0) {
    const placeholders = reviewIds.map(() => '?').join(',');
    const imgRows = db
      .prepare(`SELECT review_id, image_url FROM review_images WHERE review_id IN (${placeholders})`)
      .all(...reviewIds) as Array<{ review_id: number; image_url: string }>;
    for (const ir of imgRows) {
      const list = imageMap.get(ir.review_id) ?? [];
      list.push(ir.image_url);
      imageMap.set(ir.review_id, list);
    }

    if (req.user) {
      const voteRows = db
        .prepare(
          `SELECT review_id FROM review_helpful_votes WHERE user_id = ? AND review_id IN (${placeholders})`
        )
        .all(req.user.id, ...reviewIds) as Array<{ review_id: number }>;
      for (const v of voteRows) votedSet.add(v.review_id);
    }
  }

  const eligibility = checkReviewEligibility(productId, req.user?.id);

  res.json({
    avgRating: summary.avgRating,
    reviewCount: summary.reviewCount,
    breakdown: summary.breakdown,
    filteredTotal: filteredTotalRow.count,
    page,
    totalPages: Math.max(1, Math.ceil(filteredTotalRow.count / limit)),
    eligibility,
    reviews: rows.map((r) => ({
      id: r.id,
      productId: r.product_id,
      userId: r.user_id,
      reviewerName: r.reviewer_name,
      rating: r.rating,
      title: r.title,
      comment: r.comment,
      sellerReply: r.seller_reply,
      sellerRepliedAt: r.seller_replied_at,
      helpfulCount: r.helpful_count,
      hasVotedHelpful: votedSet.has(r.id),
      verifiedPurchase: true,
      images: imageMap.get(r.id) ?? [],
      createdAt: r.created_at,
      updatedAt: r.updated_at,
      isOwner: req.user?.id === r.user_id,
      canSellerReply: req.user?.id === product.seller_id && !r.seller_reply,
    })),
  });
});

router.post(
  '/products/:id/reviews',
  requireAuth,
  uploadImages.array('images', 2),
  (req: AuthRequest, res) => {
    const files = (req.files as Express.Multer.File[] | undefined) ?? [];
    const productId = Number(req.params.id);

    if (!Number.isInteger(productId) || productId <= 0) {
      for (const f of files) deleteUploadedFile(`/uploads/${f.filename}`);
      res.status(400).json({ error: 'Invalid product ID.' });
      return;
    }

    const eligibility = checkReviewEligibility(productId, req.user!.id);
    if (!eligibility.exists) {
      for (const f of files) deleteUploadedFile(`/uploads/${f.filename}`);
      res.status(404).json({ error: 'Product not found.' });
      return;
    }
    if (!eligibility.canReview || !eligibility.deliveredOrderId) {
      for (const f of files) deleteUploadedFile(`/uploads/${f.filename}`);
      res.status(403).json({ error: eligibility.reason });
      return;
    }

    const rating = validateRating(req.body?.rating);
    const title = sanitizeText(req.body?.title, 100);
    const comment = sanitizeText(req.body?.comment, 500);

    if (!rating) {
      for (const f of files) deleteUploadedFile(`/uploads/${f.filename}`);
      res.status(400).json({ error: 'Please select a star rating from 1 to 5.' });
      return;
    }
    if (!comment) {
      for (const f of files) deleteUploadedFile(`/uploads/${f.filename}`);
      res.status(400).json({ error: 'Review comment cannot be empty.' });
      return;
    }

    const createReviewTx = db.transaction(() => {
      const result = db
        .prepare(
          `INSERT INTO reviews (product_id, user_id, order_id, rating, title, comment)
           VALUES (?, ?, ?, ?, ?, ?)`
        )
        .run(productId, req.user!.id, eligibility.deliveredOrderId, rating, title, comment);
      const reviewId = Number(result.lastInsertRowid);

      const insertImg = db.prepare('INSERT INTO review_images (review_id, image_url) VALUES (?, ?)');
      for (const f of files) {
        insertImg.run(reviewId, `/uploads/${f.filename}`);
      }
      const stats = recalculateProductRating(productId);
      return { reviewId, stats };
    });

    const { reviewId, stats } = createReviewTx();
    res.status(201).json({ id: reviewId, ...stats });
  }
);

router.put('/reviews/:id', requireAuth, (req: AuthRequest, res) => {
  const reviewId = Number(req.params.id);
  if (!Number.isInteger(reviewId) || reviewId <= 0) {
    res.status(400).json({ error: 'Invalid review ID.' });
    return;
  }

  const existing = db.prepare('SELECT id, user_id, product_id FROM reviews WHERE id = ?').get(reviewId) as
    | { id: number; user_id: number; product_id: number }
    | undefined;
  if (!existing) {
    res.status(404).json({ error: 'Review not found.' });
    return;
  }
  if (existing.user_id !== req.user!.id) {
    res.status(403).json({ error: 'Only the review author can edit this review.' });
    return;
  }

  const rating = validateRating(req.body?.rating);
  const title = sanitizeText(req.body?.title, 100);
  const comment = sanitizeText(req.body?.comment, 500);

  if (!rating) {
    res.status(400).json({ error: 'Rating must be between 1 and 5 stars.' });
    return;
  }
  if (!comment) {
    res.status(400).json({ error: 'Review comment cannot be empty.' });
    return;
  }

  db.prepare(
    `UPDATE reviews
     SET rating = ?, title = ?, comment = ?, updated_at = CURRENT_TIMESTAMP
     WHERE id = ?`
  ).run(rating, title, comment, reviewId);

  const stats = recalculateProductRating(existing.product_id);
  res.json({ id: reviewId, ...stats });
});

router.delete('/reviews/:id', requireAuth, (req: AuthRequest, res) => {
  const reviewId = Number(req.params.id);
  if (!Number.isInteger(reviewId) || reviewId <= 0) {
    res.status(400).json({ error: 'Invalid review ID.' });
    return;
  }

  const existing = db.prepare('SELECT id, user_id, product_id FROM reviews WHERE id = ?').get(reviewId) as
    | { id: number; user_id: number; product_id: number }
    | undefined;
  if (!existing) {
    res.status(404).json({ error: 'Review not found.' });
    return;
  }
  if (existing.user_id !== req.user!.id) {
    res.status(403).json({ error: 'Only the review author can delete this review.' });
    return;
  }

  const imgs = db
    .prepare('SELECT image_url FROM review_images WHERE review_id = ?')
    .all(reviewId) as Array<{ image_url: string }>;

  db.prepare('DELETE FROM reviews WHERE id = ?').run(reviewId);
  for (const img of imgs) {
    deleteUploadedFile(img.image_url);
  }

  const stats = recalculateProductRating(existing.product_id);
  res.json({ deleted: true, ...stats });
});

router.post('/reviews/:id/helpful', requireAuth, (req: AuthRequest, res) => {
  const reviewId = Number(req.params.id);
  if (!Number.isInteger(reviewId) || reviewId <= 0) {
    res.status(400).json({ error: 'Invalid review ID.' });
    return;
  }

  const review = db.prepare('SELECT id FROM reviews WHERE id = ?').get(reviewId);
  if (!review) {
    res.status(404).json({ error: 'Review not found.' });
    return;
  }

  const result = db.transaction(() => {
    const existingVote = db
      .prepare('SELECT id FROM review_helpful_votes WHERE review_id = ? AND user_id = ?')
      .get(reviewId, req.user!.id) as { id: number } | undefined;

    let voted: boolean;
    if (existingVote) {
      db.prepare('DELETE FROM review_helpful_votes WHERE id = ?').run(existingVote.id);
      db.prepare('UPDATE reviews SET helpful_count = MAX(0, helpful_count - 1) WHERE id = ?').run(reviewId);
      voted = false;
    } else {
      db.prepare('INSERT INTO review_helpful_votes (review_id, user_id) VALUES (?, ?)').run(
        reviewId,
        req.user!.id
      );
      db.prepare('UPDATE reviews SET helpful_count = helpful_count + 1 WHERE id = ?').run(reviewId);
      voted = true;
    }

    const row = db.prepare('SELECT helpful_count FROM reviews WHERE id = ?').get(reviewId) as {
      helpful_count: number;
    };
    return { helpfulCount: row.helpful_count, hasVotedHelpful: voted };
  })();

  res.json(result);
});

router.post('/reviews/:id/reply', requireAuth, (req: AuthRequest, res) => {
  const reviewId = Number(req.params.id);
  if (!Number.isInteger(reviewId) || reviewId <= 0) {
    res.status(400).json({ error: 'Invalid review ID.' });
    return;
  }

  const review = db
    .prepare(
      `SELECT r.id, r.seller_reply, p.seller_id
       FROM reviews r
       JOIN products p ON p.id = r.product_id
       WHERE r.id = ?`
    )
    .get(reviewId) as { id: number; seller_reply: string; seller_id: number } | undefined;

  if (!review) {
    res.status(404).json({ error: 'Review not found.' });
    return;
  }
  if (review.seller_id !== req.user!.id) {
    res.status(403).json({ error: 'Only the seller of this part can reply to reviews.' });
    return;
  }
  if (review.seller_reply) {
    res.status(400).json({ error: 'You have already posted a public reply to this review.' });
    return;
  }

  const reply = sanitizeText(req.body?.reply, 400);
  if (!reply) {
    res.status(400).json({ error: 'Reply cannot be empty.' });
    return;
  }

  db.prepare(
    'UPDATE reviews SET seller_reply = ?, seller_replied_at = CURRENT_TIMESTAMP WHERE id = ?'
  ).run(reply, reviewId);

  res.json({ id: reviewId, sellerReply: reply });
});

router.post('/reviews/:id/report', requireAuth, (req: AuthRequest, res) => {
  const reviewId = Number(req.params.id);
  if (!Number.isInteger(reviewId) || reviewId <= 0) {
    res.status(400).json({ error: 'Invalid review ID.' });
    return;
  }

  const review = db.prepare('SELECT id FROM reviews WHERE id = ?').get(reviewId);
  if (!review) {
    res.status(404).json({ error: 'Review not found.' });
    return;
  }

  const reason = sanitizeText(req.body?.reason, 250);
  if (reason.length < 3) {
    res.status(400).json({ error: 'Please provide a brief reason for reporting this review.' });
    return;
  }

  db.prepare('INSERT INTO review_reports (review_id, reporter_id, reason) VALUES (?, ?, ?)').run(
    reviewId,
    req.user!.id,
    reason
  );

  res.status(201).json({ reported: true, message: 'Thank you. This review has been flagged for moderation.' });
});

export default router;
