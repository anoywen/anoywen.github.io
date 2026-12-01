import { Router } from 'express';
import { db } from '../db';
import { requireAuth, type AuthRequest } from '../middleware/auth';
import { deleteUploadedFile, uploadImages } from '../middleware/upload';
import { validateProductPayload } from '../utils/marketplace';

const router = Router();

interface ProductRow {
  id: number;
  seller_id: number;
  category_id: number;
  brand_id: number | null;
  brand_name: string;
  country_id: number | null;
  country_name: string;
  country_verified: number;
  flag_emoji: string | null;
  name: string;
  description: string;
  specs_json: string;
  price_php: number;
  price_estimated: number;
  condition: 'New' | 'Used';
  stock: number;
  compatibility: string;
  confidence: 'High' | 'Medium' | 'Low';
  verify_note: string;
  avg_rating: number;
  review_count: number;
  created_at: string;
  updated_at: string;
  category_name: string;
  category_slug: string;
  seller_name: string;
}

const PRODUCT_SELECT = `
  SELECT
    p.*,
    c.name AS category_name,
    c.slug AS category_slug,
    u.name AS seller_name,
    COALESCE(co.flag_emoji, '🏳️') AS flag_emoji
  FROM products p
  JOIN categories c ON c.id = p.category_id
  JOIN users u ON u.id = p.seller_id
  LEFT JOIN countries co ON co.id = p.country_id
`;

function parseSpecsJson(raw: string): Record<string, string> {
  try {
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      return parsed as Record<string, string>;
    }
  } catch {
    // Ignore malformed JSON
  }
  return {};
}

function getSellerRatingSummary(sellerId: number): { avgRating: number; totalReviews: number } {
  const row = db
    .prepare(
      `SELECT COUNT(r.id) AS totalReviews, COALESCE(AVG(r.rating), 0) AS avgRating
       FROM reviews r
       JOIN products p ON p.id = r.product_id
       WHERE p.seller_id = ?`
    )
    .get(sellerId) as { totalReviews: number; avgRating: number };
  return {
    avgRating: row.totalReviews > 0 ? Math.round(row.avgRating * 10) / 10 : 0,
    totalReviews: row.totalReviews,
  };
}

function attachImages(products: ProductRow[]) {
  if (products.length === 0) return [];
  const ids = products.map((p) => p.id);
  const placeholders = ids.map(() => '?').join(',');
  const imgs = db
    .prepare(
      `SELECT id, product_id, image_url, sort_order
       FROM product_images
       WHERE product_id IN (${placeholders})
       ORDER BY sort_order ASC, id ASC`
    )
    .all(...ids) as Array<{ id: number; product_id: number; image_url: string; sort_order: number }>;

  const imgMap = new Map<number, Array<{ id: number; imageUrl: string }>>();
  for (const img of imgs) {
    const arr = imgMap.get(img.product_id) ?? [];
    arr.push({ id: img.id, imageUrl: img.image_url });
    imgMap.set(img.product_id, arr);
  }

  return products.map((p) => {
    const sellerSummary = getSellerRatingSummary(p.seller_id);
    return {
      id: p.id,
      sellerId: p.seller_id,
      sellerName: p.seller_name,
      sellerRating: sellerSummary.avgRating,
      sellerReviewCount: sellerSummary.totalReviews,
      categoryId: p.category_id,
      categoryName: p.category_name,
      categorySlug: p.category_slug,
      brandId: p.brand_id,
      brandName: p.brand_name,
      countryId: p.country_id,
      countryName: p.country_name,
      flagEmoji: p.flag_emoji || '🏳️',
      countryVerified: Boolean(p.country_verified),
      name: p.name,
      description: p.description,
      specs: parseSpecsJson(p.specs_json),
      pricePhp: p.price_php,
      priceEstimated: Boolean(p.price_estimated),
      condition: p.condition,
      stock: p.stock,
      compatibility: p.compatibility,
      confidence: p.confidence,
      verifyNote: p.verify_note,
      avgRating: p.avg_rating,
      reviewCount: p.review_count,
      createdAt: p.created_at,
      images: imgMap.get(p.id) ?? [],
    };
  });
}

function resolveBrandAndCountry(input: {
  brandMode: 'existing' | 'other' | 'unspecified';
  brandId: number | null;
  customBrand: string;
  countryId: number | null;
}): {
  error?: string;
  brandId: number | null;
  brandName: string;
  countryId: number | null;
  countryName: string;
  countryVerified: number;
} {
  let resolvedBrandId: number | null = null;
  let resolvedBrandName = 'Other';
  let defaultCountryId: number | null = null;
  let countryVerified = 0;

  if (input.brandMode === 'existing' && input.brandId !== null) {
    const brandRow = db
      .prepare('SELECT id, name, country_id, country_verified FROM brands WHERE id = ?')
      .get(input.brandId) as
      | { id: number; name: string; country_id: number; country_verified: number }
      | undefined;
    if (!brandRow) {
      return {
        error: 'Selected brand does not exist.',
        brandId: null,
        brandName: 'Other',
        countryId: null,
        countryName: 'Unverified',
        countryVerified: 0,
      };
    }
    resolvedBrandId = brandRow.id;
    resolvedBrandName = brandRow.name;
    defaultCountryId = brandRow.country_id;
    countryVerified = brandRow.country_verified;
  } else if (input.brandMode === 'other') {
    resolvedBrandId = null;
    resolvedBrandName = input.customBrand;
    countryVerified = 0;
  }

  let resolvedCountryId: number | null = input.countryId ?? defaultCountryId;
  let resolvedCountryName = 'Unverified';

  if (resolvedCountryId !== null) {
    const countryRow = db
      .prepare('SELECT id, name FROM countries WHERE id = ?')
      .get(resolvedCountryId) as { id: number; name: string } | undefined;
    if (!countryRow) {
      return {
        error: 'Selected country of origin does not exist.',
        brandId: null,
        brandName: 'Other',
        countryId: null,
        countryName: 'Unverified',
        countryVerified: 0,
      };
    }
    resolvedCountryId = countryRow.id;
    resolvedCountryName = countryRow.name;
    // If seller picked a different country than the brand default, keep unverified
    if (defaultCountryId !== null && resolvedCountryId !== defaultCountryId) {
      countryVerified = 0;
    }
  } else {
    const fallbackCountry = db
      .prepare("SELECT id, name FROM countries WHERE name = 'Unverified' LIMIT 1")
      .get() as { id: number; name: string } | undefined;
    if (fallbackCountry) {
      resolvedCountryId = fallbackCountry.id;
      resolvedCountryName = fallbackCountry.name;
    }
  }

  return {
    brandId: resolvedBrandId,
    brandName: resolvedBrandName,
    countryId: resolvedCountryId,
    countryName: resolvedCountryName,
    countryVerified,
  };
}

router.get('/categories', (_req, res) => {
  const rows = db
    .prepare(
      `SELECT c.id, c.name, c.slug, COUNT(p.id) AS productCount
       FROM categories c
       LEFT JOIN products p ON p.category_id = c.id
       GROUP BY c.id
       ORDER BY c.id ASC`
    )
    .all();
  res.json({ categories: rows });
});

router.get('/countries', (_req, res) => {
  const rows = db
    .prepare(
      `SELECT
         co.id,
         co.name,
         co.flag_emoji AS flagEmoji,
         COUNT(p.id) AS productCount
       FROM countries co
       LEFT JOIN products p ON p.country_id = co.id
       GROUP BY co.id
       ORDER BY co.id ASC`
    )
    .all();
  res.json({ countries: rows });
});

router.get('/brands', (_req, res) => {
  const rows = db
    .prepare(
      `SELECT
         b.id,
         b.name,
         b.country_id AS countryId,
         co.name AS countryName,
         co.flag_emoji AS flagEmoji,
         b.country_verified AS countryVerified,
         COUNT(p.id) AS productCount
       FROM brands b
       JOIN countries co ON co.id = b.country_id
       LEFT JOIN products p ON p.brand_id = b.id
       GROUP BY b.id
       ORDER BY b.id ASC`
    )
    .all() as Array<{
      id: number;
      name: string;
      countryId: number;
      countryName: string;
      flagEmoji: string;
      countryVerified: number;
      productCount: number;
    }>;

  res.json({
    brands: rows.map((r) => ({
      ...r,
      countryVerified: Boolean(r.countryVerified),
    })),
  });
});

router.get('/sellers/:id/rating', (req, res) => {
  const sellerId = Number(req.params.id);
  if (!Number.isInteger(sellerId) || sellerId <= 0) {
    res.status(400).json({ error: 'Invalid seller ID.' });
    return;
  }
  const seller = db.prepare('SELECT id, name FROM users WHERE id = ?').get(sellerId) as
    | { id: number; name: string }
    | undefined;
  if (!seller) {
    res.status(404).json({ error: 'Seller not found.' });
    return;
  }
  const summary = getSellerRatingSummary(sellerId);
  const prodCountRow = db
    .prepare('SELECT COUNT(*) AS count FROM products WHERE seller_id = ?')
    .get(sellerId) as { count: number };

  res.json({
    sellerId: seller.id,
    sellerName: seller.name,
    avgRating: summary.avgRating,
    totalReviews: summary.totalReviews,
    productCount: prodCountRow.count,
  });
});

router.get('/products', (req, res) => {
  const q = typeof req.query.q === 'string' ? req.query.q.trim() : '';
  const category = typeof req.query.category === 'string' ? req.query.category.trim() : '';
  const brand = typeof req.query.brand === 'string' ? req.query.brand.trim() : '';
  const country = typeof req.query.country === 'string' ? req.query.country.trim() : '';
  const condition = typeof req.query.condition === 'string' ? req.query.condition.trim() : '';
  const minPrice = req.query.minPrice ? Number(req.query.minPrice) : null;
  const maxPrice = req.query.maxPrice ? Number(req.query.maxPrice) : null;
  const minRating = req.query.minRating ? Number(req.query.minRating) : null;
  const sort = typeof req.query.sort === 'string' ? req.query.sort : 'newest';
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(24, Math.max(1, Number(req.query.limit) || 12));
  const offset = (page - 1) * limit;

  const whereClauses: string[] = [];
  const params: Array<string | number> = [];

  if (q) {
    whereClauses.push(
      '(p.name LIKE ? OR p.description LIKE ? OR p.compatibility LIKE ? OR p.brand_name LIKE ? OR p.specs_json LIKE ?)'
    );
    const like = `%${q}%`;
    params.push(like, like, like, like, like);
  }
  if (category && category !== 'all') {
    whereClauses.push('c.slug = ?');
    params.push(category);
  }
  if (brand && brand !== 'all') {
    whereClauses.push('LOWER(p.brand_name) = LOWER(?)');
    params.push(brand);
  }
  if (country && country !== 'all') {
    whereClauses.push('LOWER(p.country_name) = LOWER(?)');
    params.push(country);
  }
  if (condition === 'New' || condition === 'Used') {
    whereClauses.push('p.condition = ?');
    params.push(condition);
  }
  if (minPrice !== null && Number.isFinite(minPrice) && minPrice >= 0) {
    whereClauses.push('p.price_php >= ?');
    params.push(minPrice);
  }
  if (maxPrice !== null && Number.isFinite(maxPrice) && maxPrice > 0) {
    whereClauses.push('p.price_php <= ?');
    params.push(maxPrice);
  }
  if (minRating !== null && Number.isFinite(minRating) && minRating > 0) {
    whereClauses.push('p.avg_rating >= ?');
    params.push(minRating);
  }

  const whereSql = whereClauses.length > 0 ? `WHERE ${whereClauses.join(' AND ')}` : '';

  let orderBy = 'p.created_at DESC, p.id DESC';
  if (sort === 'price_asc') orderBy = 'p.price_php ASC, p.id DESC';
  else if (sort === 'price_desc') orderBy = 'p.price_php DESC, p.id DESC';
  else if (sort === 'rating') orderBy = 'p.avg_rating DESC, p.review_count DESC, p.id DESC';

  const countRow = db
    .prepare(
      `SELECT COUNT(*) AS total
       FROM products p
       JOIN categories c ON c.id = p.category_id
       ${whereSql}`
    )
    .get(...params) as { total: number };

  const rows = db
    .prepare(
      `${PRODUCT_SELECT}
       ${whereSql}
       ORDER BY ${orderBy}
       LIMIT ? OFFSET ?`
    )
    .all(...params, limit, offset) as ProductRow[];

  res.json({
    products: attachImages(rows),
    total: countRow.total,
    page,
    totalPages: Math.max(1, Math.ceil(countRow.total / limit)),
  });
});

router.get('/my/products', requireAuth, (req: AuthRequest, res) => {
  const rows = db
    .prepare(
      `${PRODUCT_SELECT}
       WHERE p.seller_id = ?
       ORDER BY p.created_at DESC, p.id DESC`
    )
    .all(req.user!.id) as ProductRow[];

  res.json({ products: attachImages(rows) });
});

router.get('/products/:id', (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    res.status(400).json({ error: 'Invalid product ID.' });
    return;
  }

  const row = db.prepare(`${PRODUCT_SELECT} WHERE p.id = ?`).get(id) as ProductRow | undefined;

  if (!row) {
    res.status(404).json({ error: 'Part listing not found.' });
    return;
  }

  res.json({ product: attachImages([row])[0] });
});

router.post('/products', requireAuth, uploadImages.array('images', 5), (req: AuthRequest, res) => {
  const files = (req.files as Express.Multer.File[] | undefined) ?? [];

  const validation = validateProductPayload({
    name: req.body?.name,
    description: req.body?.description,
    categoryId: req.body?.categoryId,
    pricePhp: req.body?.pricePhp,
    condition: req.body?.condition,
    stock: req.body?.stock,
    compatibility: req.body?.compatibility,
    brandId: req.body?.brandId,
    customBrand: req.body?.customBrand,
    countryId: req.body?.countryId,
    specs: req.body?.specs,
  });

  if (!validation.valid || !validation.data) {
    for (const f of files) deleteUploadedFile(`/uploads/${f.filename}`);
    res.status(400).json({ error: validation.errors[0], errors: validation.errors });
    return;
  }

  const categoryExists = db
    .prepare('SELECT id FROM categories WHERE id = ?')
    .get(validation.data.categoryId);
  if (!categoryExists) {
    for (const f of files) deleteUploadedFile(`/uploads/${f.filename}`);
    res.status(400).json({ error: 'Selected category does not exist.' });
    return;
  }

  const brandCountry = resolveBrandAndCountry({
    brandMode: validation.data.brandMode,
    brandId: validation.data.brandId,
    customBrand: validation.data.customBrand,
    countryId: validation.data.countryId,
  });
  if (brandCountry.error) {
    for (const f of files) deleteUploadedFile(`/uploads/${f.filename}`);
    res.status(400).json({ error: brandCountry.error });
    return;
  }

  if (files.length === 0) {
    res.status(400).json({ error: 'Please upload at least 1 JPG or PNG image (max 5 images, 3 MB each).' });
    return;
  }

  const data = validation.data;
  const createTx = db.transaction(() => {
    const result = db
      .prepare(
        `INSERT INTO products (
           seller_id, category_id, brand_id, brand_name, country_id, country_name,
           country_verified, name, description, specs_json, price_php, price_estimated,
           condition, stock, compatibility, confidence, verify_note
         )
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        req.user!.id,
        data.categoryId,
        brandCountry.brandId,
        brandCountry.brandName,
        brandCountry.countryId,
        brandCountry.countryName,
        brandCountry.countryVerified,
        data.name,
        data.description,
        JSON.stringify(data.specs),
        data.pricePhp,
        0,
        data.condition,
        data.stock,
        data.compatibility,
        'High',
        ''
      );
    const productId = Number(result.lastInsertRowid);
    const insertImg = db.prepare(
      'INSERT INTO product_images (product_id, image_url, sort_order) VALUES (?, ?, ?)'
    );
    files.forEach((file, idx) => {
      insertImg.run(productId, `/uploads/${file.filename}`, idx);
    });
    return productId;
  });

  const newId = createTx();
  const created = db.prepare(`${PRODUCT_SELECT} WHERE p.id = ?`).get(newId) as ProductRow;

  res.status(201).json({ product: attachImages([created])[0] });
});

router.put('/products/:id', requireAuth, uploadImages.array('images', 5), (req: AuthRequest, res) => {
  const files = (req.files as Express.Multer.File[] | undefined) ?? [];
  const productId = Number(req.params.id);
  if (!Number.isInteger(productId) || productId <= 0) {
    for (const f of files) deleteUploadedFile(`/uploads/${f.filename}`);
    res.status(400).json({ error: 'Invalid product ID.' });
    return;
  }

  const existing = db.prepare('SELECT * FROM products WHERE id = ?').get(productId) as
    | { id: number; seller_id: number; specs_json: string }
    | undefined;
  if (!existing) {
    for (const f of files) deleteUploadedFile(`/uploads/${f.filename}`);
    res.status(404).json({ error: 'Listing not found.' });
    return;
  }
  if (existing.seller_id !== req.user!.id) {
    for (const f of files) deleteUploadedFile(`/uploads/${f.filename}`);
    res.status(403).json({ error: 'Only the seller who created this listing can edit it.' });
    return;
  }

  const validation = validateProductPayload({
    name: req.body?.name,
    description: req.body?.description,
    categoryId: req.body?.categoryId,
    pricePhp: req.body?.pricePhp,
    condition: req.body?.condition,
    stock: req.body?.stock,
    compatibility: req.body?.compatibility,
    brandId: req.body?.brandId,
    customBrand: req.body?.customBrand,
    countryId: req.body?.countryId,
    specs: req.body?.specs,
  });

  if (!validation.valid || !validation.data) {
    for (const f of files) deleteUploadedFile(`/uploads/${f.filename}`);
    res.status(400).json({ error: validation.errors[0], errors: validation.errors });
    return;
  }

  const brandCountry = resolveBrandAndCountry({
    brandMode: validation.data.brandMode,
    brandId: validation.data.brandId,
    customBrand: validation.data.customBrand,
    countryId: validation.data.countryId,
  });
  if (brandCountry.error) {
    for (const f of files) deleteUploadedFile(`/uploads/${f.filename}`);
    res.status(400).json({ error: brandCountry.error });
    return;
  }

  let keepImageIds: number[] = [];
  if (typeof req.body?.keepImageIds === 'string') {
    try {
      const parsed = JSON.parse(req.body.keepImageIds);
      if (Array.isArray(parsed)) {
        keepImageIds = parsed.map(Number).filter((n) => Number.isInteger(n) && n > 0);
      }
    } catch {
      keepImageIds = [];
    }
  } else {
    const currImgs = db
      .prepare('SELECT id FROM product_images WHERE product_id = ?')
      .all(productId) as Array<{ id: number }>;
    keepImageIds = currImgs.map((i) => i.id);
  }

  if (keepImageIds.length + files.length === 0) {
    res.status(400).json({ error: 'Listing must have at least 1 product image.' });
    return;
  }
  if (keepImageIds.length + files.length > 5) {
    for (const f of files) deleteUploadedFile(`/uploads/${f.filename}`);
    res.status(400).json({ error: 'Maximum 5 images allowed per listing.' });
    return;
  }

  const data = validation.data;
  const specsToSave =
    req.body?.specs !== undefined ? JSON.stringify(data.specs) : existing.specs_json;

  const currentImages = db
    .prepare('SELECT id, image_url FROM product_images WHERE product_id = ?')
    .all(productId) as Array<{ id: number; image_url: string }>;

  const updateTx = db.transaction(() => {
    db.prepare(
      `UPDATE products
       SET category_id = ?, brand_id = ?, brand_name = ?, country_id = ?, country_name = ?,
           country_verified = ?, name = ?, description = ?, specs_json = ?, price_php = ?,
           condition = ?, stock = ?, compatibility = ?, updated_at = CURRENT_TIMESTAMP
       WHERE id = ?`
    ).run(
      data.categoryId,
      brandCountry.brandId,
      brandCountry.brandName,
      brandCountry.countryId,
      brandCountry.countryName,
      brandCountry.countryVerified,
      data.name,
      data.description,
      specsToSave,
      data.pricePhp,
      data.condition,
      data.stock,
      data.compatibility,
      productId
    );

    const keepSet = new Set(keepImageIds);
    for (const img of currentImages) {
      if (!keepSet.has(img.id)) {
        db.prepare('DELETE FROM product_images WHERE id = ?').run(img.id);
        deleteUploadedFile(img.image_url);
      }
    }

    const remainingCount = currentImages.filter((i) => keepSet.has(i.id)).length;
    const insertImg = db.prepare(
      'INSERT INTO product_images (product_id, image_url, sort_order) VALUES (?, ?, ?)'
    );
    files.forEach((f, idx) => {
      insertImg.run(productId, `/uploads/${f.filename}`, remainingCount + idx);
    });
  });

  updateTx();

  const updated = db.prepare(`${PRODUCT_SELECT} WHERE p.id = ?`).get(productId) as ProductRow;

  res.json({ product: attachImages([updated])[0] });
});

router.delete('/products/:id', requireAuth, (req: AuthRequest, res) => {
  const productId = Number(req.params.id);
  if (!Number.isInteger(productId) || productId <= 0) {
    res.status(400).json({ error: 'Invalid product ID.' });
    return;
  }

  const existing = db.prepare('SELECT id, seller_id FROM products WHERE id = ?').get(productId) as
    | { id: number; seller_id: number }
    | undefined;
  if (!existing) {
    res.status(404).json({ error: 'Listing not found.' });
    return;
  }
  if (existing.seller_id !== req.user!.id) {
    res.status(403).json({ error: 'Only the listing owner can delete this item.' });
    return;
  }

  const images = db
    .prepare('SELECT image_url FROM product_images WHERE product_id = ?')
    .all(productId) as Array<{ image_url: string }>;

  db.prepare('DELETE FROM products WHERE id = ?').run(productId);
  for (const img of images) {
    deleteUploadedFile(img.image_url);
  }

  res.json({ deleted: true, id: productId });
});

export default router;
