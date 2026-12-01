// Pure validation, sanitization, rating, and order helpers for MotoParts Hub.
// Kept free of Express/SQLite dependencies so they can be unit-tested cleanly.

export type ProductCondition = 'New' | 'Used';
export type PaymentMethod = 'COD' | 'GCash' | 'Card';
export type OrderStatus =
  | 'to_pay'
  | 'pending'
  | 'shipped'
  | 'delivered'
  | 'return_requested'
  | 'returned'
  | 'cancelled';

export interface RatingStarBucket {
  stars: number;
  count: number;
  percent: number;
}

export interface RatingBreakdownResult {
  avgRating: number;
  reviewCount: number;
  breakdown: RatingStarBucket[];
}

/**
 * Escapes HTML special characters to neutralize XSS payloads in user-submitted text.
 * Trims surrounding whitespace and enforces an optional maximum character length.
 */
export function sanitizeText(input: unknown, maxLength = 500): string {
  if (typeof input !== 'string') {
    return '';
  }
  const trimmed = input.trim().slice(0, maxLength);
  return trimmed
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

export function validateEmail(email: unknown): string | null {
  if (typeof email !== 'string') return 'Email is required.';
  const cleaned = email.trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleaned)) {
    return 'Please enter a valid email address.';
  }
  return null;
}

export function validateRating(rating: unknown): number | null {
  const num = typeof rating === 'string' ? Number(rating) : rating;
  if (typeof num !== 'number' || !Number.isInteger(num) || num < 1 || num > 5) {
    return null;
  }
  return num;
}

export function parseSpecsInput(input: unknown): Record<string, string> {
  if (!input) return {};
  let rawObj: unknown = input;
  if (typeof input === 'string') {
    const trimmed = input.trim();
    if (!trimmed) return {};
    try {
      rawObj = JSON.parse(trimmed);
    } catch {
      return {};
    }
  }
  if (!rawObj || typeof rawObj !== 'object' || Array.isArray(rawObj)) {
    return {};
  }
  const clean: Record<string, string> = {};
  for (const [k, v] of Object.entries(rawObj)) {
    const key = sanitizeText(k, 60);
    const val = sanitizeText(String(v ?? ''), 140);
    if (key && val) {
      clean[key] = val;
    }
  }
  return clean;
}

export interface ProductPayload {
  name: unknown;
  description: unknown;
  categoryId: unknown;
  pricePhp: unknown;
  condition: unknown;
  stock: unknown;
  compatibility: unknown;
  brandId?: unknown;
  customBrand?: unknown;
  countryId?: unknown;
  specs?: unknown;
}

export function validateProductPayload(payload: ProductPayload): {
  valid: boolean;
  errors: string[];
  data?: {
    name: string;
    description: string;
    categoryId: number;
    pricePhp: number;
    condition: ProductCondition;
    stock: number;
    compatibility: string;
    brandMode: 'existing' | 'other' | 'unspecified';
    brandId: number | null;
    customBrand: string;
    countryId: number | null;
    specs: Record<string, string>;
  };
} {
  const errors: string[] = [];
  const name = sanitizeText(payload.name, 120);
  const description = sanitizeText(payload.description, 2000);
  const compatibility = sanitizeText(payload.compatibility, 200);
  const categoryId = Number(payload.categoryId);
  const pricePhp = Number(payload.pricePhp);
  const stock = Number(payload.stock);
  const condition = payload.condition === 'Used' ? 'Used' : payload.condition === 'New' ? 'New' : null;

  let brandMode: 'existing' | 'other' | 'unspecified' = 'unspecified';
  let brandId: number | null = null;
  let customBrand = '';

  if (payload.brandId === 'other') {
    brandMode = 'other';
    customBrand = sanitizeText(payload.customBrand, 60);
    if (customBrand.length < 2) {
      errors.push('Custom brand name must be at least 2 characters when "Other" is selected.');
    }
  } else if (payload.brandId !== undefined && payload.brandId !== null && String(payload.brandId).trim() !== '') {
    const parsedBrandId = Number(payload.brandId);
    if (!Number.isInteger(parsedBrandId) || parsedBrandId <= 0) {
      errors.push('Valid brand selection is required.');
    } else {
      brandMode = 'existing';
      brandId = parsedBrandId;
    }
  }

  let countryId: number | null = null;
  if (payload.countryId !== undefined && payload.countryId !== null && String(payload.countryId).trim() !== '') {
    const parsedCountryId = Number(payload.countryId);
    if (!Number.isInteger(parsedCountryId) || parsedCountryId <= 0) {
      errors.push('Valid country of origin is required.');
    } else {
      countryId = parsedCountryId;
    }
  }

  const specs = parseSpecsInput(payload.specs);

  if (name.length < 3) errors.push('Part name must be at least 3 characters.');
  if (description.length < 10) errors.push('Description must be at least 10 characters.');
  if (!Number.isInteger(categoryId) || categoryId <= 0) errors.push('Valid category is required.');
  if (!Number.isFinite(pricePhp) || pricePhp <= 0 || pricePhp > 1000000) {
    errors.push('Price must be between ₱1 and ₱1,000,000.');
  }
  if (!condition) errors.push('Condition must be either New or Used.');
  if (!Number.isInteger(stock) || stock < 0 || stock > 10000) {
    errors.push('Stock must be a whole number between 0 and 10,000.');
  }
  if (compatibility.length < 2) {
    errors.push('Motorcycle compatibility is required (e.g., Yamaha NMAX 155 2020-2025).');
  }

  if (errors.length > 0 || !condition) {
    return { valid: false, errors };
  }

  return {
    valid: true,
    errors: [],
    data: {
      name,
      description,
      categoryId,
      pricePhp: Math.round(pricePhp * 100) / 100,
      condition,
      stock,
      compatibility,
      brandMode,
      brandId,
      customBrand,
      countryId,
      specs,
    },
  };
}

export function validateCheckoutPayload(payload: {
  shippingName: unknown;
  shippingAddress: unknown;
  shippingPhone: unknown;
  paymentMethod: unknown;
}): {
  valid: boolean;
  errors: string[];
  data?: {
    shippingName: string;
    shippingAddress: string;
    shippingPhone: string;
    paymentMethod: PaymentMethod;
  };
} {
  const errors: string[] = [];
  const shippingName = sanitizeText(payload.shippingName, 100);
  const shippingAddress = sanitizeText(payload.shippingAddress, 300);
  const shippingPhoneRaw = typeof payload.shippingPhone === 'string' ? payload.shippingPhone.trim() : '';
  const paymentMethod =
    payload.paymentMethod === 'COD' || payload.paymentMethod === 'GCash' || payload.paymentMethod === 'Card'
      ? payload.paymentMethod
      : null;

  if (shippingName.length < 2) errors.push('Recipient full name is required.');
  if (shippingAddress.length < 10) errors.push('Complete Philippine delivery address is required.');
  if (!/^[0-9+\-\s()]{7,20}$/.test(shippingPhoneRaw)) {
    errors.push('Please enter a valid contact phone number.');
  }
  if (!paymentMethod) errors.push('Payment method must be COD, GCash, or Card.');

  if (errors.length > 0 || !paymentMethod) {
    return { valid: false, errors };
  }

  return {
    valid: true,
    errors: [],
    data: {
      shippingName,
      shippingAddress,
      shippingPhone: sanitizeText(shippingPhoneRaw, 20),
      paymentMethod,
    },
  };
}

export function computeRatingBreakdown(ratings: number[]): RatingBreakdownResult {
  const counts: Record<number, number> = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
  let sum = 0;
  let validCount = 0;

  for (const r of ratings) {
    if (Number.isInteger(r) && r >= 1 && r <= 5) {
      counts[r] += 1;
      sum += r;
      validCount += 1;
    }
  }

  const avgRating = validCount > 0 ? Math.round((sum / validCount) * 10) / 10 : 0;
  const breakdown: RatingStarBucket[] = [5, 4, 3, 2, 1].map((stars) => ({
    stars,
    count: counts[stars],
    percent: validCount > 0 ? Math.round((counts[stars] / validCount) * 100) : 0,
  }));

  return {
    avgRating,
    reviewCount: validCount,
    breakdown,
  };
}

export function generateOrderRef(orderId: number, date = new Date()): string {
  const year = date.getFullYear();
  const padded = String(orderId + 1000).padStart(4, '0');
  return `MPH-${year}-${padded}`;
}

export function canAdvanceOrderStatus(current: OrderStatus, next: OrderStatus): boolean {
  if (current === 'to_pay' && (next === 'pending' || next === 'cancelled')) return true;
  if (current === 'pending' && (next === 'shipped' || next === 'delivered' || next === 'cancelled')) return true;
  if (current === 'shipped' && next === 'delivered') return true;
  if (current === 'delivered' && next === 'return_requested') return true;
  if (current === 'return_requested' && next === 'returned') return true;
  return false;
}

export function normalizeGuestCartItems(
  rawItems: unknown,
  maxItems = 50
): Array<{ productId: number; quantity: number }> {
  if (!Array.isArray(rawItems)) return [];
  const qtyByProduct = new Map<number, number>();
  for (const entry of rawItems.slice(0, maxItems)) {
    if (!entry || typeof entry !== 'object') continue;
    const productId = Number((entry as { productId?: unknown }).productId);
    const quantity = Number((entry as { quantity?: unknown }).quantity);
    if (!Number.isInteger(productId) || productId <= 0) continue;
    if (!Number.isInteger(quantity) || quantity <= 0) continue;
    qtyByProduct.set(productId, (qtyByProduct.get(productId) ?? 0) + quantity);
  }
  return Array.from(qtyByProduct.entries()).map(([productId, quantity]) => ({
    productId,
    quantity,
  }));
}

export const PART_IMAGE_ASSETS = {
  cvtPulley: 'src/assets/images/part_cvt_pulley_1796086072384.jpg',
  clutchBell: 'src/assets/images/part_clutch_bell_1796086072155.jpg',
  throttleCarb: 'src/assets/images/part_throttle_carb_1796086073224.jpg',
  enginePiston: 'src/assets/images/part_engine_piston_1795680664874.jpg',
  brakeRotor: 'src/assets/images/part_brake_rotor_1796086072800.jpg',
  brakeCaliper: 'src/assets/images/part_brake_caliper_1795680665730.jpg',
  speedoHeadlight: 'src/assets/images/part_speedo_headlight_1796086074103.jpg',
  electricalEcu: 'src/assets/images/part_electrical_ecu_1795680666141.jpg',
  exhaustPipe: 'src/assets/images/part_exhaust_pipe_1795680667357.jpg',
  suspensionShock: 'src/assets/images/part_suspension_shock_1795680667301.jpg',
  tireWheel: 'src/assets/images/part_tire_wheel_1795680666238.jpg',
  swingarmSeat: 'src/assets/images/part_swingarm_seat_1796086075087.jpg',
  bodyFairing: 'src/assets/images/part_body_fairing_1795680668138.jpg',
  accessoriesLever: 'src/assets/images/part_accessories_lever_1795680669022.jpg',
  helmetGear: 'src/assets/images/part_helmet_gear_1795680668873.jpg',
} as const;

export function selectPartImageAsset(
  category: string,
  name: string,
  specs?: Record<string, string>
): string {
  const n = name.toLowerCase();
  const sec = (specs?.['Directory Section'] ?? '').toLowerCase();

  if (category === 'Exhaust' || /\bexhaust\b|power pipe/.test(n)) {
    return PART_IMAGE_ASSETS.exhaustPipe;
  }
  if (category === 'Suspension' || /shock|fork|damper/.test(n)) {
    return PART_IMAGE_ASSETS.suspensionShock;
  }
  if (category === 'Tires & Wheels' || /alloy.*rim|wheel rim|\btire\b/.test(n)) {
    return PART_IMAGE_ASSETS.tireWheel;
  }
  if (category === 'Helmets & Gear' || /helmet|jacket|glove/.test(n)) {
    return PART_IMAGE_ASSETS.helmetGear;
  }
  if (category === 'Accessories') {
    if (/heated grip|bar-end|mirror|lever|quick-action throttle/.test(n)) {
      return PART_IMAGE_ASSETS.accessoriesLever;
    }
    return PART_IMAGE_ASSETS.accessoriesLever;
  }
  if (category === 'Body & Frame') {
    if (/swingarm|rearset|footrest|flat seat|\bseat\b|billet cover|titanium|clip-on|handlebar/.test(n)) {
      return PART_IMAGE_ASSETS.swingarmSeat;
    }
    return PART_IMAGE_ASSETS.bodyFairing;
  }
  if (category === 'Brakes') {
    if (/rotor|disc|braided.*line|braided.*hose|brake shoe|pads/.test(n)) {
      return PART_IMAGE_ASSETS.brakeRotor;
    }
    return PART_IMAGE_ASSETS.brakeCaliper;
  }
  if (category === 'Electrical') {
    if (/speedometer|auxiliary meter|shift light|indicator lamp|headlight|turn signal|display/.test(n)) {
      return PART_IMAGE_ASSETS.speedoHeadlight;
    }
    return PART_IMAGE_ASSETS.electricalEcu;
  }

  // Engine & Drivetrain subcategories
  if (/clutch|torque drive|center spring|clutch spring|gearbox/.test(n)) {
    return PART_IMAGE_ASSETS.clutchBell;
  }
  if (/pulley|drive face|roller weight|flyball|cvt|drive belt|final drive gear/.test(n)) {
    return PART_IMAGE_ASSETS.cvtPulley;
  }
  if (/throttle body|intake manifold|carburetor|jet kit|air filter|fuel injector|cooling fan/.test(n)) {
    return PART_IMAGE_ASSETS.throttleCarb;
  }
  if (/piston|cylinder|crankshaft|camshaft|valve|timing chain|conrod/.test(n)) {
    return PART_IMAGE_ASSETS.enginePiston;
  }
  if (sec.includes('cvt')) {
    return PART_IMAGE_ASSETS.cvtPulley;
  }
  if (sec.includes('fuel')) {
    return PART_IMAGE_ASSETS.throttleCarb;
  }

  return PART_IMAGE_ASSETS.enginePiston;
}

