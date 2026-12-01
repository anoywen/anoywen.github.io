import bcrypt from 'bcryptjs';
import fs from 'fs';
import path from 'path';
import { db, recalculateProductRating, UPLOADS_DIR } from './db';
import { generateOrderRef, selectPartImageAsset } from './utils/marketplace';

interface SeedCatalogItem {
  name: string;
  brand: string;
  country_of_origin: string;
  country_verified: boolean;
  category: string;
  price: number;
  price_label: string;
  condition: 'New' | 'Used';
  stock: number;
  compatibility: string;
  description: string;
  specs: Record<string, string>;
  image_filename: string;
  image_prompt: string;
  seller: 'seller_1' | 'seller_2' | 'seller_3';
  confidence: 'High' | 'Medium' | 'Low';
  verify: string;
}

const COUNTRIES_DATA = [
  { name: 'Taiwan', flagEmoji: '🇹🇼' },
  { name: 'Malaysia', flagEmoji: '🇲🇾' },
  { name: 'Thailand', flagEmoji: '🇹🇭' },
  { name: 'Indonesia', flagEmoji: '🇮🇩' },
  { name: 'Philippines', flagEmoji: '🇵🇭' },
  { name: 'Unverified', flagEmoji: '🏳️' },
];

const BRANDS_DATA = [
  { name: 'NCY Motorsports', country: 'Taiwan', verified: true },
  { name: 'KOSO', country: 'Taiwan', verified: true },
  { name: 'JVT', country: 'Taiwan', verified: true },
  { name: 'MTRT', country: 'Taiwan', verified: true },
  { name: 'aRacer SpeedTek', country: 'Taiwan', verified: true },
  { name: 'Frando', country: 'Taiwan', verified: true },
  { name: 'KNO & TWH Motor', country: 'Taiwan', verified: true },
  { name: 'RCB (Racing Boy)', country: 'Malaysia', verified: true },
  { name: 'UMA Racing', country: 'Malaysia', verified: true },
  { name: 'Fasstek Racing', country: 'Malaysia', verified: true },
  { name: 'YSS Suspension', country: 'Thailand', verified: true },
  { name: 'JRP Thailand, Piranha & Kamui', country: 'Thailand', verified: true },
  { name: 'BRT (Bintang Racing Team)', country: 'Indonesia', verified: true },
  { name: 'TDR Racing', country: 'Indonesia', verified: true },
  { name: 'R9 Exhaust, Pro Liner & PROSPEED', country: 'Indonesia', verified: true },
  { name: 'WR3', country: 'Indonesia', verified: true },
  { name: 'RS8 (Racing Spec 8)', country: 'Philippines', verified: true },
  { name: 'Sun Racing', country: 'Philippines', verified: true },
  { name: 'Mutarru & Makoto', country: 'Philippines', verified: true },
];

function ensureSeedImagePlaceholder(item: SeedCatalogItem): string {
  const seedDir = path.join(UPLOADS_DIR, 'seed');
  if (!fs.existsSync(seedDir)) {
    fs.mkdirSync(seedDir, { recursive: true });
  }
  const safeName = path.basename(item.image_filename);
  const baseName = path.basename(safeName, path.extname(safeName));
  const partImagesDir = path.resolve(process.cwd(), 'data', 'part-images');

  for (const ext of ['.jpg', '.png', '.webp']) {
    const candidate = path.join(partImagesDir, `${baseName}${ext}`);
    if (fs.existsSync(candidate)) {
      const targetName = `${baseName}${ext}`;
      fs.copyFileSync(candidate, path.join(seedDir, targetName));
      return `/uploads/seed/${targetName}`;
    }
  }

  const destPath = path.join(seedDir, safeName);
  const relSrc = selectPartImageAsset(item.category, item.name, item.specs);
  const srcPath = path.resolve(process.cwd(), relSrc);
  if (fs.existsSync(srcPath)) {
    fs.copyFileSync(srcPath, destPath);
  }
  return `/uploads/seed/${safeName}`;
}

export function seedDatabase(forceReset = false): { seeded: boolean; productsCount?: number } {
  const existingUsers = db.prepare('SELECT COUNT(*) AS count FROM users').get() as { count: number };
  if (existingUsers.count > 0 && !forceReset) {
    return { seeded: false };
  }

  const catalogPath = path.resolve(process.cwd(), 'data', 'products.json');
  const catalogItems = JSON.parse(fs.readFileSync(catalogPath, 'utf-8')) as SeedCatalogItem[];

  const runSeed = db.transaction(() => {
    if (forceReset) {
      const seedDir = path.join(UPLOADS_DIR, 'seed');
      if (fs.existsSync(seedDir)) {
        for (const file of fs.readdirSync(seedDir)) {
          fs.unlinkSync(path.join(seedDir, file));
        }
      }
      db.exec(`
        DELETE FROM review_reports;
        DELETE FROM review_helpful_votes;
        DELETE FROM review_images;
        DELETE FROM reviews;
        DELETE FROM order_items;
        DELETE FROM orders;
        DELETE FROM cart_items;
        DELETE FROM product_images;
        DELETE FROM products;
        DELETE FROM brands;
        DELETE FROM countries;
        DELETE FROM categories;
        DELETE FROM users;
        DELETE FROM sqlite_sequence;
      `);
    }

    // 1. Seed 3 Demo Users (all share password "demo1234")
    const passwordHash = bcrypt.hashSync('demo1234', 10);
    const insertUser = db.prepare('INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)');
    const u1 = Number(insertUser.run('Juan Dela Cruz', 'juan@motoparts.ph', passwordHash).lastInsertRowid);
    const u2 = Number(insertUser.run('Marco Santos', 'marco@motoparts.ph', passwordHash).lastInsertRowid);
    const u3 = Number(insertUser.run('Carlo Mendoza', 'carlo@motoparts.ph', passwordHash).lastInsertRowid);

    const sellerIdMap: Record<SeedCatalogItem['seller'], number> = {
      seller_1: u1,
      seller_2: u2,
      seller_3: u3,
    };

    // 2. Seed all 9 Categories
    const categoriesData = [
      { name: 'Engine', slug: 'engine' },
      { name: 'Brakes', slug: 'brakes' },
      { name: 'Tires & Wheels', slug: 'tires-wheels' },
      { name: 'Electrical', slug: 'electrical' },
      { name: 'Exhaust', slug: 'exhaust' },
      { name: 'Suspension', slug: 'suspension' },
      { name: 'Body & Frame', slug: 'body-frame' },
      { name: 'Accessories', slug: 'accessories' },
      { name: 'Helmets & Gear', slug: 'helmets-gear' },
    ];
    const insertCat = db.prepare('INSERT INTO categories (name, slug) VALUES (?, ?)');
    const catByName: Record<string, number> = {};
    for (const c of categoriesData) {
      catByName[c.name] = Number(insertCat.run(c.name, c.slug).lastInsertRowid);
    }

    // 3. Seed Countries & Brands
    const insertCountry = db.prepare('INSERT INTO countries (name, flag_emoji) VALUES (?, ?)');
    const countryByName: Record<string, number> = {};
    for (const co of COUNTRIES_DATA) {
      countryByName[co.name] = Number(insertCountry.run(co.name, co.flagEmoji).lastInsertRowid);
    }

    const insertBrand = db.prepare(
      'INSERT INTO brands (name, country_id, country_verified) VALUES (?, ?, ?)'
    );
    const brandByName: Record<string, number> = {};
    for (const b of BRANDS_DATA) {
      brandByName[b.name] = Number(
        insertBrand.run(b.name, countryByName[b.country], b.verified ? 1 : 0).lastInsertRowid
      );
    }

    // 4. Seed all 93 products from data/products.json
    const insertProduct = db.prepare(`
      INSERT INTO products (
        seller_id, category_id, brand_id, brand_name, country_id, country_name,
        country_verified, name, description, specs_json, price_php, price_estimated,
        condition, stock, compatibility, confidence, verify_note
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    const insertProductImg = db.prepare(
      'INSERT INTO product_images (product_id, image_url, sort_order) VALUES (?, ?, ?)'
    );

    const seededProducts: Array<{ id: number; sellerId: number; item: SeedCatalogItem }> = [];

    for (const item of catalogItems) {
      const sellerId = sellerIdMap[item.seller] ?? u1;
      const categoryId = catByName[item.category];
      const brandId = brandByName[item.brand] ?? null;
      const countryId = countryByName[item.country_of_origin] ?? countryByName.Unverified;
      const imageUrl = ensureSeedImagePlaceholder(item);

      const pid = Number(
        insertProduct.run(
          sellerId,
          categoryId,
          brandId,
          item.brand,
          countryId,
          item.country_of_origin,
          item.country_verified ? 1 : 0,
          item.name,
          item.description,
          JSON.stringify(item.specs ?? {}),
          item.price,
          item.price_label === 'estimated' ? 1 : 0,
          item.condition,
          item.stock,
          item.compatibility,
          item.confidence,
          item.verify
        ).lastInsertRowid
      );
      insertProductImg.run(pid, imageUrl, 0);
      seededProducts.push({ id: pid, sellerId, item });
    }

    // 5. Seed Realistic Orders (ensuring buyers never purchase their own items)
    const insertOrder = db.prepare(`
      INSERT INTO orders (order_ref, buyer_id, shipping_name, shipping_address, shipping_phone, payment_method, total_php, status, return_reason, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    const insertOrderItem = db.prepare(`
      INSERT INTO order_items (order_id, product_id, seller_id, quantity, unit_price_php)
      VALUES (?, ?, ?, ?, ?)
    `);

    const createSeedOrder = (
      buyerId: number,
      name: string,
      address: string,
      phone: string,
      method: 'COD' | 'GCash' | 'Card',
      status: 'to_pay' | 'pending' | 'shipped' | 'delivered' | 'return_requested' | 'returned' | 'cancelled',
      createdAt: string,
      prodIndices: number[],
      returnReason = ''
    ) => {
      let total = 0;
      for (const idx of prodIndices) {
        total += seededProducts[idx].item.price;
      }
      const tempRef = `TMP-${Math.random().toString(36).slice(2, 10)}`;
      const oid = Number(
        insertOrder.run(tempRef, buyerId, name, address, phone, method, total, status, returnReason, createdAt).lastInsertRowid
      );
      db.prepare('UPDATE orders SET order_ref = ? WHERE id = ?').run(generateOrderRef(oid, new Date(createdAt)), oid);

      for (const idx of prodIndices) {
        const prod = seededProducts[idx];
        insertOrderItem.run(oid, prod.id, prod.sellerId, 1, prod.item.price);
      }
      return oid;
    };

    const indicesNotOwnedBy = (ownerId: number, count: number, offset = 0): number[] => {
      const matches: number[] = [];
      for (let i = 0; i < seededProducts.length; i++) {
        if (seededProducts[i].sellerId !== ownerId) matches.push(i);
      }
      return matches.slice(offset, offset + count);
    };

    // o1: Carlo (u3) bought 6 items not owned by Carlo -> delivered
    const o1Items = indicesNotOwnedBy(u3, 6, 0);
    const o1 = createSeedOrder(
      u3,
      'Carlo Mendoza',
      '45 Visayas Ave, Project 6, Quezon City',
      '0918 441 2201',
      'GCash',
      'delivered',
      '2026-10-05 10:15:00',
      o1Items
    );

    // o2: Juan (u1) bought 7 items not owned by Juan -> delivered (first 5 reviewed, last 2 left UNREVIEWED)
    const o2Items = indicesNotOwnedBy(u1, 7, 0);
    const o2 = createSeedOrder(
      u1,
      'Juan Dela Cruz',
      '128 Banawe St, Santa Mesa Heights, Quezon City',
      '0917 555 0142',
      'COD',
      'delivered',
      '2026-10-12 14:30:00',
      o2Items
    );

    // o3: Marco (u2) bought 9 items not owned by Marco -> delivered
    const o3Items = indicesNotOwnedBy(u2, 9, 0);
    const o3 = createSeedOrder(
      u2,
      'Marco Santos',
      '88 Gorordo Ave, Lahug, Cebu City',
      '0922 809 3319',
      'Card',
      'delivered',
      '2026-10-20 09:45:00',
      o3Items
    );

    // Seed sample To Pay, To Ship, To Receive, and Return orders for Juan (u1)
    const juanMoreItems = indicesNotOwnedBy(u1, 4, 7);
    if (juanMoreItems.length >= 4) {
      createSeedOrder(
        u1,
        'Juan Dela Cruz',
        '128 Banawe St, Santa Mesa Heights, Quezon City',
        '0917 555 0142',
        'GCash',
        'to_pay',
        '2026-11-28 09:15:00',
        [juanMoreItems[0]]
      );
      createSeedOrder(
        u1,
        'Juan Dela Cruz',
        '128 Banawe St, Santa Mesa Heights, Quezon City',
        '0917 555 0142',
        'COD',
        'pending',
        '2026-11-27 11:40:00',
        [juanMoreItems[1]]
      );
      createSeedOrder(
        u1,
        'Juan Dela Cruz',
        '128 Banawe St, Santa Mesa Heights, Quezon City',
        '0917 555 0142',
        'Card',
        'shipped',
        '2026-11-25 15:20:00',
        [juanMoreItems[2]]
      );
      createSeedOrder(
        u1,
        'Juan Dela Cruz',
        '128 Banawe St, Santa Mesa Heights, Quezon City',
        '0917 555 0142',
        'GCash',
        'return_requested',
        '2026-11-20 13:05:00',
        [juanMoreItems[3]],
        'Ordered wrong diameter size for 2023 Yamaha Aerox 155.'
      );
    }

    // Pending incoming order sold by Juan (u1) to Carlo (u3)
    const juanProductIdx = seededProducts.findIndex((p) => p.sellerId === u1);
    if (juanProductIdx >= 0) {
      createSeedOrder(
        u3,
        'Carlo Mendoza',
        '45 Visayas Ave, Project 6, Quezon City',
        '0918 441 2201',
        'COD',
        'pending',
        '2026-11-24 16:20:00',
        [juanProductIdx]
      );
    }

    // 6. Seed 20 realistic Reviews mapped strictly to delivered order items
    const reviewTemplates = [
      {
        rating: 5,
        title: 'Clean fitment right out of the box',
        comment: 'Installed cleanly by our neighborhood mechanic in Quezon City. Works smoothly even in heavy daily traffic.',
        reply: 'Maraming salamat boss! Ride safe always.',
        helpful: 4,
      },
      {
        rating: 5,
        title: 'Solid build quality for the price',
        comment: 'Finish looks clean and measurements matched our stock bike setup with zero modification needed.',
        reply: 'Glad it bolted right on! Thanks for ordering.',
        helpful: 5,
      },
      {
        rating: 4,
        title: 'Good commuter upgrade, fast delivery',
        comment: 'Arrived well-packed with bubble wrap. Performance is noticeably crisper than the worn stock piece.',
        helpful: 2,
      },
      {
        rating: 5,
        title: 'Consistent output on long rides',
        comment: 'Tested on a weekend ride up to Marilaque and back with zero overheating or vibration issues.',
        helpful: 3,
      },
      {
        rating: 4,
        title: 'Accurate listing details',
        comment: 'Specs matched what we checked with our mechanic before installation. Good value overall.',
        helpful: 1,
      },
      {
        rating: 3,
        title: 'Works fine, double-check bike year fitment',
        comment: 'Part performs well once mounted, though our mechanic had to adjust spacer alignment slightly.',
        helpful: 2,
      },
      {
        rating: 5,
        title: 'Reliable daily rider replacement',
        comment: 'Been running this for over 1,000 km on daily Manila commutes with zero issues so far.',
        helpful: 3,
      },
      {
        rating: 2,
        title: 'Packaging box was dented on arrival',
        comment: 'Part itself functions fine after inspection, though courier box arrived slightly crushed at the corner.',
        reply: 'Apologies for the courier handling! Adding extra carton protection on future packs.',
        helpful: 2,
      },
    ];

    const insertReview = db.prepare(`
      INSERT INTO reviews (product_id, user_id, order_id, rating, title, comment, seller_reply, seller_replied_at, helpful_count, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    const insertHelpful = db.prepare(
      'INSERT OR IGNORE INTO review_helpful_votes (review_id, user_id) VALUES (?, ?)'
    );

    const reviewTargets: Array<{ prodIdx: number; buyerId: number; orderId: number; date: string }> = [
      ...o1Items.map((prodIdx, i) => ({
        prodIdx,
        buyerId: u3,
        orderId: o1,
        date: `2026-10-${String(10 + i).padStart(2, '0')} 10:15:00`,
      })),
      // Leave o2Items[5] and o2Items[6] unreviewed so Juan can test "Write a review"
      ...o2Items.slice(0, 5).map((prodIdx, i) => ({
        prodIdx,
        buyerId: u1,
        orderId: o2,
        date: `2026-10-${String(18 + i).padStart(2, '0')} 14:20:00`,
      })),
      ...o3Items.map((prodIdx, i) => ({
        prodIdx,
        buyerId: u2,
        orderId: o3,
        date: `2026-10-${String(22 + i).padStart(2, '0')} 16:40:00`,
      })),
    ];

    reviewTargets.forEach((target, idx) => {
      const tpl = reviewTemplates[idx % reviewTemplates.length];
      const product = seededProducts[target.prodIdx];
      const reviewId = Number(
        insertReview.run(
          product.id,
          target.buyerId,
          target.orderId,
          tpl.rating,
          tpl.title,
          tpl.comment,
          tpl.reply ?? '',
          tpl.reply ? target.date : null,
          tpl.helpful,
          target.date
        ).lastInsertRowid
      );
      if (tpl.helpful > 0) {
        const voter = target.buyerId === u1 ? u2 : u1;
        insertHelpful.run(reviewId, voter);
      }
    });

    for (const p of seededProducts) {
      recalculateProductRating(p.id);
    }
  });

  runSeed();
  return { seeded: true, productsCount: catalogItems.length };
}

// Allow running directly via `npx tsx server/seed.ts`
const isDirectRun = process.argv[1]?.endsWith('seed.ts');
if (isDirectRun) {
  const result = seedDatabase(true);
  console.log('MotoParts Hub seed complete:', result);
  db.close();
  process.exit(0);
}
