import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  sanitizeText,
  validateRating,
  validateProductPayload,
  validateCheckoutPayload,
  computeRatingBreakdown,
  generateOrderRef,
  canAdvanceOrderStatus,
  parseSpecsInput,
  normalizeGuestCartItems,
  selectPartImageAsset,
  PART_IMAGE_ASSETS,
} from './marketplace';

test('sanitizeText trims, caps length, and escapes HTML tags', () => {
  const dirty = "  <script>alert('xss')</script> Great brake pad!  ";
  const cleaned = sanitizeText(dirty, 500);
  assert.equal(cleaned, "&lt;script&gt;alert('xss')&lt;/script&gt; Great brake pad!");
  assert.equal(sanitizeText('   ', 500), '');
  assert.equal(sanitizeText('abcdef', 3), 'abc');
});

test('validateRating only accepts integers 1 through 5', () => {
  assert.equal(validateRating(5), 5);
  assert.equal(validateRating('3'), 3);
  assert.equal(validateRating(0), null);
  assert.equal(validateRating(6), null);
  assert.equal(validateRating(4.5), null);
  assert.equal(validateRating('abc'), null);
});

test('validateProductPayload enforces positive PHP price, non-negative stock, condition, brand, and country', () => {
  const valid = validateProductPayload({
    name: 'KOSO Digital Meter',
    description: 'Compact digital instrument cluster for commuter motorcycles.',
    categoryId: 4,
    pricePhp: 3850,
    condition: 'New',
    stock: 8,
    compatibility: 'Universal',
    brandId: 1,
    countryId: 1,
  });
  assert.equal(valid.valid, true);
  assert.equal(valid.data?.pricePhp, 3850);
  assert.equal(valid.data?.brandMode, 'existing');
  assert.equal(valid.data?.brandId, 1);
  assert.equal(valid.data?.countryId, 1);

  const customOtherOk = validateProductPayload({
    name: 'Custom CNC Lever',
    description: 'Custom anodized brake lever with reach adjustment.',
    categoryId: 2,
    pricePhp: 950,
    condition: 'New',
    stock: 3,
    compatibility: 'Yamaha NMAX (2020-2024)',
    brandId: 'other',
    customBrand: '  <b>CustomCraft</b> ',
    countryId: 4,
  });
  assert.equal(customOtherOk.valid, true);
  assert.equal(customOtherOk.data?.brandMode, 'other');
  assert.equal(customOtherOk.data?.customBrand, '&lt;b&gt;CustomCraft&lt;/b&gt;');

  const customOtherMissing = validateProductPayload({
    name: 'Custom CNC Lever',
    description: 'Custom anodized brake lever with reach adjustment.',
    categoryId: 2,
    pricePhp: 950,
    condition: 'New',
    stock: 3,
    compatibility: 'Universal',
    brandId: 'other',
    customBrand: ' ',
    countryId: 4,
  });
  assert.equal(customOtherMissing.valid, false);

  const invalid = validateProductPayload({
    name: 'A',
    description: 'short',
    categoryId: 0,
    pricePhp: -100,
    condition: 'Refurbished',
    stock: -2,
    compatibility: '',
  });
  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.length >= 5);
});

test('parseSpecsInput safely parses and sanitizes key-value pairs', () => {
  const parsed = parseSpecsInput(JSON.stringify({ Material: 'CNC Alloy', '<script>': '<b>Steel</b>', Empty: '' }));
  assert.deepEqual(parsed, {
    Material: 'CNC Alloy',
    '&lt;script&gt;': '&lt;b&gt;Steel&lt;/b&gt;',
  });
  assert.deepEqual(parseSpecsInput('not-json'), {});
  assert.deepEqual(parseSpecsInput('["a","b"]'), {});
});

test('validateCheckoutPayload validates PH shipping info and simulated payment method', () => {
  const ok = validateCheckoutPayload({
    shippingName: 'Juan Dela Cruz',
    shippingAddress: '124 Katipunan Ave, Quezon City, Metro Manila',
    shippingPhone: '0917 555 0142',
    paymentMethod: 'GCash',
  });
  assert.equal(ok.valid, true);

  const bad = validateCheckoutPayload({
    shippingName: 'J',
    shippingAddress: 'QC',
    shippingPhone: 'not-a-phone',
    paymentMethod: 'Crypto',
  });
  assert.equal(bad.valid, false);
  assert.equal(bad.errors.length, 4);
});

test('computeRatingBreakdown calculates exact averages and 5-to-1 percentages', () => {
  const empty = computeRatingBreakdown([]);
  assert.equal(empty.avgRating, 0);
  assert.equal(empty.reviewCount, 0);

  const result = computeRatingBreakdown([5, 5, 4, 2]);
  assert.equal(result.avgRating, 4);
  assert.equal(result.reviewCount, 4);
  assert.equal(result.breakdown[0].stars, 5);
  assert.equal(result.breakdown[0].count, 2);
  assert.equal(result.breakdown[0].percent, 50);
  assert.equal(result.breakdown[3].stars, 2);
  assert.equal(result.breakdown[3].percent, 25);
});

test('generateOrderRef formats predictable reference numbers and canAdvanceOrderStatus checks transitions', () => {
  assert.equal(generateOrderRef(42, new Date('2026-05-01')), 'MPH-2026-1042');
  assert.equal(canAdvanceOrderStatus('to_pay', 'pending'), true);
  assert.equal(canAdvanceOrderStatus('to_pay', 'cancelled'), true);
  assert.equal(canAdvanceOrderStatus('pending', 'shipped'), true);
  assert.equal(canAdvanceOrderStatus('shipped', 'delivered'), true);
  assert.equal(canAdvanceOrderStatus('delivered', 'return_requested'), true);
  assert.equal(canAdvanceOrderStatus('return_requested', 'returned'), true);
  assert.equal(canAdvanceOrderStatus('delivered', 'pending'), false);
  assert.equal(canAdvanceOrderStatus('cancelled', 'shipped'), false);
});

test('normalizeGuestCartItems deduplicates productIds and filters invalid entries', () => {
  const normalized = normalizeGuestCartItems([
    { productId: 5, quantity: 1 },
    { productId: '5', quantity: '2' },
    { productId: -1, quantity: 3 },
    { productId: 9, quantity: 0 },
    null,
    { productId: 12, quantity: 4 },
  ]);
  assert.deepEqual(normalized, [
    { productId: 5, quantity: 3 },
    { productId: 12, quantity: 4 },
  ]);
  assert.deepEqual(normalizeGuestCartItems('invalid'), []);
});

test('selectPartImageAsset matches specific part types across categories and every asset exists on disk', () => {
  for (const relPath of Object.values(PART_IMAGE_ASSETS)) {
    const absPath = path.resolve(process.cwd(), relPath);
    assert.equal(fs.existsSync(absPath), true, `Missing asset file: ${relPath}`);
  }

  assert.equal(
    selectPartImageAsset('Engine', 'NCY Motorsports N-20 Racing Drive Pulley Set'),
    PART_IMAGE_ASSETS.cvtPulley
  );
  assert.equal(
    selectPartImageAsset('Engine', 'NCY Motorsports Forged / CNC Clutch Bell'),
    PART_IMAGE_ASSETS.clutchBell
  );
  assert.equal(
    selectPartImageAsset('Engine', 'UMA Racing Throttle Body & Fuel Injector'),
    PART_IMAGE_ASSETS.throttleCarb
  );
  assert.equal(
    selectPartImageAsset('Engine', 'MTRT Ceramic Cylinder Block & Forged Piston'),
    PART_IMAGE_ASSETS.enginePiston
  );
  assert.equal(
    selectPartImageAsset('Brakes', 'NCY Motorsports Oversized Floating Brake Rotor'),
    PART_IMAGE_ASSETS.brakeRotor
  );
  assert.equal(
    selectPartImageAsset('Brakes', 'Frando Forged / CNC 4-Piston Caliper'),
    PART_IMAGE_ASSETS.brakeCaliper
  );
  assert.equal(
    selectPartImageAsset('Electrical', 'KOSO Multifunction Digital Speedometer'),
    PART_IMAGE_ASSETS.speedoHeadlight
  );
  assert.equal(
    selectPartImageAsset('Electrical', 'aRacer SpeedTek Standalone Programmable ECU'),
    PART_IMAGE_ASSETS.electricalEcu
  );
  assert.equal(
    selectPartImageAsset('Body & Frame', 'JRP Thailand Custom Flat Seat'),
    PART_IMAGE_ASSETS.swingarmSeat
  );
  assert.equal(
    selectPartImageAsset('Accessories', 'NCY Motorsports Quick-Action Throttle & Levers'),
    PART_IMAGE_ASSETS.accessoriesLever
  );
});

test('all 93 catalog products have a valid per-part image downloaded in data/part-images', () => {
  const catalogPath = path.resolve(process.cwd(), 'data', 'products.json');
  const items = JSON.parse(fs.readFileSync(catalogPath, 'utf-8')) as Array<{
    name: string;
    image_filename: string;
  }>;
  const partImagesDir = path.resolve(process.cwd(), 'data', 'part-images');

  assert.equal(items.length, 93);
  for (const item of items) {
    const baseName = path.basename(item.image_filename, path.extname(item.image_filename));
    const found = ['.jpg', '.png', '.webp'].find((ext) =>
      fs.existsSync(path.join(partImagesDir, `${baseName}${ext}`))
    );
    assert.ok(found, `Missing per-part image for ${item.name} (${baseName})`);
    const stat = fs.statSync(path.join(partImagesDir, `${baseName}${found}`));
    assert.ok(stat.size >= 5000, `Image too small (${stat.size} bytes) for ${item.name}`);
  }
});


