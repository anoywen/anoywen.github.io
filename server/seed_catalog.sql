-- MotoParts Hub — Southeast Asia & Taiwan Motorcycle Parts Directory Seed Script
-- 93 parts across 19 manufacturers and 5 origin countries (plus Unverified fallback).
PRAGMA foreign_keys = ON;

-- 1. Countries
INSERT OR IGNORE INTO countries (name, flag_emoji) VALUES
  ('Taiwan', '🇹🇼'),
  ('Malaysia', '🇲🇾'),
  ('Thailand', '🇹🇭'),
  ('Indonesia', '🇮🇩'),
  ('Philippines', '🇵🇭'),
  ('Unverified', '🏳️');

-- 2. Brands (19 Directory Manufacturers)
INSERT OR IGNORE INTO brands (name, country_id, country_verified) SELECT 'NCY Motorsports', id, 1 FROM countries WHERE name = 'Taiwan';
INSERT OR IGNORE INTO brands (name, country_id, country_verified) SELECT 'KOSO', id, 1 FROM countries WHERE name = 'Taiwan';
INSERT OR IGNORE INTO brands (name, country_id, country_verified) SELECT 'JVT', id, 1 FROM countries WHERE name = 'Taiwan';
INSERT OR IGNORE INTO brands (name, country_id, country_verified) SELECT 'MTRT', id, 1 FROM countries WHERE name = 'Taiwan';
INSERT OR IGNORE INTO brands (name, country_id, country_verified) SELECT 'aRacer SpeedTek', id, 1 FROM countries WHERE name = 'Taiwan';
INSERT OR IGNORE INTO brands (name, country_id, country_verified) SELECT 'Frando', id, 1 FROM countries WHERE name = 'Taiwan';
INSERT OR IGNORE INTO brands (name, country_id, country_verified) SELECT 'KNO & TWH Motor', id, 1 FROM countries WHERE name = 'Taiwan';
INSERT OR IGNORE INTO brands (name, country_id, country_verified) SELECT 'RCB (Racing Boy)', id, 1 FROM countries WHERE name = 'Malaysia';
INSERT OR IGNORE INTO brands (name, country_id, country_verified) SELECT 'UMA Racing', id, 1 FROM countries WHERE name = 'Malaysia';
INSERT OR IGNORE INTO brands (name, country_id, country_verified) SELECT 'Fasstek Racing', id, 1 FROM countries WHERE name = 'Malaysia';
INSERT OR IGNORE INTO brands (name, country_id, country_verified) SELECT 'YSS Suspension', id, 1 FROM countries WHERE name = 'Thailand';
INSERT OR IGNORE INTO brands (name, country_id, country_verified) SELECT 'JRP Thailand, Piranha & Kamui', id, 1 FROM countries WHERE name = 'Thailand';
INSERT OR IGNORE INTO brands (name, country_id, country_verified) SELECT 'BRT (Bintang Racing Team)', id, 1 FROM countries WHERE name = 'Indonesia';
INSERT OR IGNORE INTO brands (name, country_id, country_verified) SELECT 'TDR Racing', id, 1 FROM countries WHERE name = 'Indonesia';
INSERT OR IGNORE INTO brands (name, country_id, country_verified) SELECT 'R9 Exhaust, Pro Liner & PROSPEED', id, 1 FROM countries WHERE name = 'Indonesia';
INSERT OR IGNORE INTO brands (name, country_id, country_verified) SELECT 'WR3', id, 1 FROM countries WHERE name = 'Indonesia';
INSERT OR IGNORE INTO brands (name, country_id, country_verified) SELECT 'RS8 (Racing Spec 8)', id, 1 FROM countries WHERE name = 'Philippines';
INSERT OR IGNORE INTO brands (name, country_id, country_verified) SELECT 'Sun Racing', id, 1 FROM countries WHERE name = 'Philippines';
INSERT OR IGNORE INTO brands (name, country_id, country_verified) SELECT 'Mutarru & Makoto', id, 1 FROM countries WHERE name = 'Philippines';

-- 3. Categories
INSERT OR IGNORE INTO categories (name, slug) VALUES
  ('Engine', 'engine'),
  ('Brakes', 'brakes'),
  ('Tires & Wheels', 'tires-wheels'),
  ('Electrical', 'electrical'),
  ('Exhaust', 'exhaust'),
  ('Suspension', 'suspension'),
  ('Body & Frame', 'body-frame'),
  ('Accessories', 'accessories'),
  ('Helmets & Gear', 'helmets-gear');

-- 4. Products & Product Images (/uploads/seed/<filename>.jpg)
-- #1: NCY Motorsports N-20 Racing Drive Pulley Set
INSERT INTO products (seller_id, category_id, brand_id, brand_name, country_id, country_name, country_verified, name, description, specs_json, price_php, price_estimated, condition, stock, compatibility, confidence, verify_note)
SELECT u.id, c.id, b.id, 'NCY Motorsports', co.id, 'Taiwan', 1, 'NCY Motorsports N-20 Racing Drive Pulley Set', 'CNC-finished N-20 variator pulley set engineered for smooth belt travel across 125cc to 300cc automatic scooters. Improves mid-range acceleration without sacrificing cruising stability.', '{"Directory Section":"CVT & Drivetrain","Available Sizes / Variants":"125cc–160cc & 300cc scooter sizes (Click, Mio, NMAX, Aerox, PCX, XMAX)","Origin":"Taiwan","Condition":"New"}', 2450, 1, 'New', 14, 'Honda Click 125/150 / PCX / Yamaha Mio / NMAX / Aerox / XMAX', 'High', 'Verify exact bike model/year variant (125cc–160cc & 300cc scooter sizes (Click, Mio, NMAX, Aerox, PCX, XMAX)) before installation.'
FROM users u, categories c, brands b, countries co
WHERE u.email = 'juan@motoparts.ph' AND c.name = 'Engine' AND b.name = 'NCY Motorsports' AND co.name = 'Taiwan';
INSERT INTO product_images (product_id, image_url, sort_order) VALUES (last_insert_rowid(), '/uploads/seed/ncy-n20-pulley-set-01.jpg', 0);

-- #2: NCY Motorsports CNC Lightened Drive Face
INSERT INTO products (seller_id, category_id, brand_id, brand_name, country_id, country_name, country_verified, name, description, specs_json, price_php, price_estimated, condition, stock, compatibility, confidence, verify_note)
SELECT u.id, c.id, b.id, 'NCY Motorsports', co.id, 'Taiwan', 1, 'NCY Motorsports CNC Lightened Drive Face', 'Lightweight machined outer drive face available in 13.5-degree and 14-degree face angles for faster CVT belt shift response and reduced rotational mass.', '{"Directory Section":"CVT & Drivetrain","Available Sizes / Variants":"13.5° and 14° pulley face angles","Origin":"Taiwan","Condition":"New"}', 1150, 1, 'New', 18, 'Honda Click 125/150 / Yamaha Mio / NMAX / Aerox 155', 'High', 'Verify exact bike model/year variant (13.5° and 14° pulley face angles) before installation.'
FROM users u, categories c, brands b, countries co
WHERE u.email = 'marco@motoparts.ph' AND c.name = 'Engine' AND b.name = 'NCY Motorsports' AND co.name = 'Taiwan';
INSERT INTO product_images (product_id, image_url, sort_order) VALUES (last_insert_rowid(), '/uploads/seed/ncy-lightened-drive-face-02.jpg', 0);

-- #3: NCY Motorsports Forged / CNC Clutch Bell
INSERT INTO products (seller_id, category_id, brand_id, brand_name, country_id, country_name, country_verified, name, description, specs_json, price_php, price_estimated, condition, stock, compatibility, confidence, verify_note)
SELECT u.id, c.id, b.id, 'NCY Motorsports', co.id, 'Taiwan', 1, 'NCY Motorsports Forged / CNC Clutch Bell', 'Forged and CNC-machined scooter clutch bell housing featuring vented cooling slots and knurled friction surface to cut down slipping during stop-and-go city traffic.', '{"Directory Section":"CVT & Drivetrain","Available Sizes / Variants":"112mm, 125mm, 130mm outer diameters (vented & knurled)","Origin":"Taiwan","Condition":"New"}', 1950, 1, 'New', 12, 'Honda Beat / Click 125/150 / Yamaha Mio / NMAX / Aerox', 'High', 'Verify exact bike model/year variant (112mm, 125mm, 130mm outer diameters (vented & knurled)) before installation.'
FROM users u, categories c, brands b, countries co
WHERE u.email = 'carlo@motoparts.ph' AND c.name = 'Engine' AND b.name = 'NCY Motorsports' AND co.name = 'Taiwan';
INSERT INTO product_images (product_id, image_url, sort_order) VALUES (last_insert_rowid(), '/uploads/seed/ncy-forged-clutch-bell-03.jpg', 0);

-- #4: NCY Motorsports High-Grip Clutch Shoe Assembly
INSERT INTO products (seller_id, category_id, brand_id, brand_name, country_id, country_name, country_verified, name, description, specs_json, price_php, price_estimated, condition, stock, compatibility, confidence, verify_note)
SELECT u.id, c.id, b.id, 'NCY Motorsports', co.id, 'Taiwan', 1, 'NCY Motorsports High-Grip Clutch Shoe Assembly', 'Complete rear CVT clutch shoe assembly with carbon-organic friction pads designed for consistent takeoff bite and reduced chatter when paired with vented clutch bells.', '{"Directory Section":"CVT & Drivetrain","Available Sizes / Variants":"112mm, 125mm, 130mm carbon/organic friction linings","Origin":"Taiwan","Condition":"New"}', 1850, 1, 'New', 11, 'Honda Click 125/150 / Beat / Yamaha Mio / NMAX / PCX', 'High', 'Verify exact bike model/year variant (112mm, 125mm, 130mm carbon/organic friction linings) before installation.'
FROM users u, categories c, brands b, countries co
WHERE u.email = 'juan@motoparts.ph' AND c.name = 'Engine' AND b.name = 'NCY Motorsports' AND co.name = 'Taiwan';
INSERT INTO product_images (product_id, image_url, sort_order) VALUES (last_insert_rowid(), '/uploads/seed/ncy-clutch-shoe-assembly-04.jpg', 0);

-- #5: NCY Motorsports Tunable Torque Driver
INSERT INTO products (seller_id, category_id, brand_id, brand_name, country_id, country_name, country_verified, name, description, specs_json, price_php, price_estimated, condition, stock, compatibility, confidence, verify_note)
SELECT u.id, c.id, b.id, 'NCY Motorsports', co.id, 'Taiwan', 1, 'NCY Motorsports Tunable Torque Driver', 'Adjustable rear CVT torque cam sheave featuring selectable straight and curved guide pin tracks so mechanics can tailor takeoff torque versus top-end pull.', '{"Directory Section":"CVT & Drivetrain","Available Sizes / Variants":"Dual-track straight & curved pin grooves (34mm / 36mm pin spacing)","Origin":"Taiwan","Condition":"New"}', 3200, 1, 'New', 8, 'Yamaha Mio / NMAX / Aerox 155 / Honda Click 125/150', 'High', 'Verify exact bike model/year variant (Dual-track straight & curved pin grooves (34mm / 36mm pin spacing)) before installation.'
FROM users u, categories c, brands b, countries co
WHERE u.email = 'marco@motoparts.ph' AND c.name = 'Engine' AND b.name = 'NCY Motorsports' AND co.name = 'Taiwan';
INSERT INTO product_images (product_id, image_url, sort_order) VALUES (last_insert_rowid(), '/uploads/seed/ncy-tunable-torque-driver-05.jpg', 0);

-- #6: NCY Motorsports Center Spring & Clutch Springs
INSERT INTO products (seller_id, category_id, brand_id, brand_name, country_id, country_name, country_verified, name, description, specs_json, price_php, price_estimated, condition, stock, compatibility, confidence, verify_note)
SELECT u.id, c.id, b.id, 'NCY Motorsports', co.id, 'Taiwan', 1, 'NCY Motorsports Center Spring & Clutch Springs', 'Tempered CVT center torque spring and matching clutch shoe springs available in four tension rates from 1000 RPM street setups up to 2000 RPM race builds.', '{"Directory Section":"CVT & Drivetrain","Available Sizes / Variants":"1000 RPM, 1200 RPM, 1500 RPM, 2000 RPM tension rates","Origin":"Taiwan","Condition":"New"}', 780, 1, 'New', 30, 'Honda Click 125/150 / Beat / Yamaha Mio / NMAX / Aerox', 'High', 'Verify exact bike model/year variant (1000 RPM, 1200 RPM, 1500 RPM, 2000 RPM tension rates) before installation.'
FROM users u, categories c, brands b, countries co
WHERE u.email = 'carlo@motoparts.ph' AND c.name = 'Engine' AND b.name = 'NCY Motorsports' AND co.name = 'Taiwan';
INSERT INTO product_images (product_id, image_url, sort_order) VALUES (last_insert_rowid(), '/uploads/seed/ncy-center-clutch-springs-06.jpg', 0);

-- #7: NCY Motorsports Roller Weights (Flyballs)
INSERT INTO products (seller_id, category_id, brand_id, brand_name, country_id, country_name, country_verified, name, description, specs_json, price_php, price_estimated, condition, stock, compatibility, confidence, verify_note)
SELECT u.id, c.id, b.id, 'NCY Motorsports', co.id, 'Taiwan', 1, 'NCY Motorsports Roller Weights (Flyballs)', 'Precision-balanced CVT variator roller weights offered across standard scooter dimensions and gram weights from 6g to 16g for dialing in shift RPM.', '{"Directory Section":"CVT & Drivetrain","Available Sizes / Variants":"15×12mm, 18×14mm, 20×12mm, 20×15mm (6g to 16g weights)","Origin":"Taiwan","Condition":"New"}', 480, 1, 'New', 42, 'Automatic Scooters (Click, Beat, Mio, NMAX, Aerox, PCX)', 'High', 'Verify exact bike model/year variant (15×12mm, 18×14mm, 20×12mm, 20×15mm (6g to 16g weights)) before installation.'
FROM users u, categories c, brands b, countries co
WHERE u.email = 'juan@motoparts.ph' AND c.name = 'Engine' AND b.name = 'NCY Motorsports' AND co.name = 'Taiwan';
INSERT INTO product_images (product_id, image_url, sort_order) VALUES (last_insert_rowid(), '/uploads/seed/ncy-roller-weights-07.jpg', 0);

-- #8: NCY Motorsports Secondary Final Drive Gear Set
INSERT INTO products (seller_id, category_id, brand_id, brand_name, country_id, country_name, country_verified, name, description, specs_json, price_php, price_estimated, condition, stock, compatibility, confidence, verify_note)
SELECT u.id, c.id, b.id, 'NCY Motorsports', co.id, 'Taiwan', 1, 'NCY Motorsports Secondary Final Drive Gear Set', 'Hardened steel secondary transmission gear set engineered for high-speed cruising and big-bore scooter builds needing taller final drive ratios.', '{"Directory Section":"CVT & Drivetrain","Available Sizes / Variants":"13/41T, 14/40T, 15/39T, 16/38T, 17/41T high-speed ratios","Origin":"Taiwan","Condition":"New"}', 2650, 1, 'New', 9, 'Yamaha Mio / NMAX / Aerox 155 / Honda Click 125/150', 'High', 'Verify exact bike model/year variant (13/41T, 14/40T, 15/39T, 16/38T, 17/41T high-speed ratios) before installation.'
FROM users u, categories c, brands b, countries co
WHERE u.email = 'marco@motoparts.ph' AND c.name = 'Engine' AND b.name = 'NCY Motorsports' AND co.name = 'Taiwan';
INSERT INTO product_images (product_id, image_url, sort_order) VALUES (last_insert_rowid(), '/uploads/seed/ncy-final-drive-gear-08.jpg', 0);

-- #9: NCY Motorsports Ceramic Cylinder Bore Kit
INSERT INTO products (seller_id, category_id, brand_id, brand_name, country_id, country_name, country_verified, name, description, specs_json, price_php, price_estimated, condition, stock, compatibility, confidence, verify_note)
SELECT u.id, c.id, b.id, 'NCY Motorsports', co.id, 'Taiwan', 1, 'NCY Motorsports Ceramic Cylinder Bore Kit', 'Ceramic-lined aluminum cylinder block kit engineered for sustained thermal stability and minimal piston ring wear on street and touring upgrades.', '{"Directory Section":"Engine & Intake","Available Sizes / Variants":"58.5mm, 59mm, 61mm, 62mm, 63mm, 65mm, 66mm","Origin":"Taiwan","Condition":"New"}', 5900, 1, 'New', 6, 'Yamaha NMAX / Aerox 155 / Mio / Honda Click 125/150', 'High', 'Verify exact bike model/year variant (58.5mm, 59mm, 61mm, 62mm, 63mm, 65mm, 66mm) before installation.'
FROM users u, categories c, brands b, countries co
WHERE u.email = 'carlo@motoparts.ph' AND c.name = 'Engine' AND b.name = 'NCY Motorsports' AND co.name = 'Taiwan';
INSERT INTO product_images (product_id, image_url, sort_order) VALUES (last_insert_rowid(), '/uploads/seed/ncy-ceramic-cylinder-kit-09.jpg', 0);

-- #10: NCY Motorsports Forged High-Compression Piston Kit
INSERT INTO products (seller_id, category_id, brand_id, brand_name, country_id, country_name, country_verified, name, description, specs_json, price_php, price_estimated, condition, stock, compatibility, confidence, verify_note)
SELECT u.id, c.id, b.id, 'NCY Motorsports', co.id, 'Taiwan', 1, 'NCY Motorsports Forged High-Compression Piston Kit', 'Forged alloy high-compression piston complete with rings, wrist pin, and clips across 58.5mm to 66mm bore sizes and 13mm to 15mm pins.', '{"Directory Section":"Engine & Intake","Available Sizes / Variants":"58.5mm–66mm (13mm, 14mm, 15mm wrist pins)","Origin":"Taiwan","Condition":"New"}', 2400, 1, 'New', 10, 'Yamaha Mio / NMAX / Honda Click / Sniper / Raider Builds', 'High', 'Verify exact bike model/year variant (58.5mm–66mm (13mm, 14mm, 15mm wrist pins)) before installation.'
FROM users u, categories c, brands b, countries co
WHERE u.email = 'juan@motoparts.ph' AND c.name = 'Engine' AND b.name = 'NCY Motorsports' AND co.name = 'Taiwan';
INSERT INTO product_images (product_id, image_url, sort_order) VALUES (last_insert_rowid(), '/uploads/seed/ncy-forged-piston-kit-10.jpg', 0);

-- #11: NCY Motorsports Stroker Crankshaft Assembly
INSERT INTO products (seller_id, category_id, brand_id, brand_name, country_id, country_name, country_verified, name, description, specs_json, price_php, price_estimated, condition, stock, compatibility, confidence, verify_note)
SELECT u.id, c.id, b.id, 'NCY Motorsports', co.id, 'Taiwan', 1, 'NCY Motorsports Stroker Crankshaft Assembly', 'Balanced forged stroker crankshaft assembly available in +2mm through +6mm stroke increments for increased engine displacement and low-end torque.', '{"Directory Section":"Engine & Intake","Available Sizes / Variants":"+2mm, +3mm, +4mm, +6mm stroke lengths","Origin":"Taiwan","Condition":"New"}', 6800, 1, 'New', 4, 'Yamaha Mio Sporty / NMAX / Honda Click 125/150', 'High', 'Verify exact bike model/year variant (+2mm, +3mm, +4mm, +6mm stroke lengths) before installation.'
FROM users u, categories c, brands b, countries co
WHERE u.email = 'marco@motoparts.ph' AND c.name = 'Engine' AND b.name = 'NCY Motorsports' AND co.name = 'Taiwan';
INSERT INTO product_images (product_id, image_url, sort_order) VALUES (last_insert_rowid(), '/uploads/seed/ncy-stroker-crankshaft-11.jpg', 0);

-- #12: NCY Motorsports PTFE-Coated Intake Manifold
INSERT INTO products (seller_id, category_id, brand_id, brand_name, country_id, country_name, country_verified, name, description, specs_json, price_php, price_estimated, condition, stock, compatibility, confidence, verify_note)
SELECT u.id, c.id, b.id, 'NCY Motorsports', co.id, 'Taiwan', 1, 'NCY Motorsports PTFE-Coated Intake Manifold', 'Low-friction PTFE-coated intake manifold available in 28mm to 36mm bore sizes in both EGR and non-EGR configurations for upgraded throttle bodies.', '{"Directory Section":"Engine & Intake","Available Sizes / Variants":"28mm, 30mm, 32mm, 34mm, 36mm bore sizes (EGR & non-EGR)","Origin":"Taiwan","Condition":"New"}', 1350, 1, 'New', 15, 'Honda Click / Yamaha NMAX / Mio / Universal Intake Builds', 'High', 'Verify exact bike model/year variant (28mm, 30mm, 32mm, 34mm, 36mm bore sizes (EGR & non-EGR)) before installation.'
FROM users u, categories c, brands b, countries co
WHERE u.email = 'carlo@motoparts.ph' AND c.name = 'Engine' AND b.name = 'NCY Motorsports' AND co.name = 'Taiwan';
INSERT INTO product_images (product_id, image_url, sort_order) VALUES (last_insert_rowid(), '/uploads/seed/ncy-intake-manifold-12.jpg', 0);

-- #13: NCY Motorsports Big-Valve Cylinder Head
INSERT INTO products (seller_id, category_id, brand_id, brand_name, country_id, country_name, country_verified, name, description, specs_json, price_php, price_estimated, condition, stock, compatibility, confidence, verify_note)
SELECT u.id, c.id, b.id, 'NCY Motorsports', co.id, 'Taiwan', 1, 'NCY Motorsports Big-Valve Cylinder Head', 'High-flow big-valve cylinder head assembly designed to match big-bore kits and performance camshafts for improved volumetric efficiency.', '{"Directory Section":"Engine & Intake","Available Sizes / Variants":"19/22mm, 20/23mm, 22/25mm intake/exhaust valve sizes","Origin":"Taiwan","Condition":"New"}', 7500, 1, 'New', 5, 'Yamaha Mio / NMAX / Aerox 155 / Honda Click', 'High', 'Verify exact bike model/year variant (19/22mm, 20/23mm, 22/25mm intake/exhaust valve sizes) before installation.'
FROM users u, categories c, brands b, countries co
WHERE u.email = 'juan@motoparts.ph' AND c.name = 'Engine' AND b.name = 'NCY Motorsports' AND co.name = 'Taiwan';
INSERT INTO product_images (product_id, image_url, sort_order) VALUES (last_insert_rowid(), '/uploads/seed/ncy-big-valve-head-13.jpg', 0);

-- #14: NCY Motorsports Oversized Floating Brake Rotor
INSERT INTO products (seller_id, category_id, brand_id, brand_name, country_id, country_name, country_verified, name, description, specs_json, price_php, price_estimated, condition, stock, compatibility, confidence, verify_note)
SELECT u.id, c.id, b.id, 'NCY Motorsports', co.id, 'Taiwan', 1, 'NCY Motorsports Oversized Floating Brake Rotor', 'Full-floating stainless steel front brake rotor with anodized alloy center carrier, offered in 200mm to 300mm diameters for upgraded stopping power.', '{"Directory Section":"Brakes & Controls","Available Sizes / Variants":"200mm, 220mm, 245mm, 260mm, 267mm, 300mm diameters","Origin":"Taiwan","Condition":"New"}', 2750, 1, 'New', 12, 'Honda Click / Beat / Yamaha Mio / NMAX / Sniper / Raider', 'High', 'Verify exact bike model/year variant (200mm, 220mm, 245mm, 260mm, 267mm, 300mm diameters) before installation.'
FROM users u, categories c, brands b, countries co
WHERE u.email = 'marco@motoparts.ph' AND c.name = 'Brakes' AND b.name = 'NCY Motorsports' AND co.name = 'Taiwan';
INSERT INTO product_images (product_id, image_url, sort_order) VALUES (last_insert_rowid(), '/uploads/seed/ncy-floating-brake-rotor-14.jpg', 0);

-- #15: NCY Motorsports Hydraulic Brake Caliper
INSERT INTO products (seller_id, category_id, brand_id, brand_name, country_id, country_name, country_verified, name, description, specs_json, price_php, price_estimated, condition, stock, compatibility, confidence, verify_note)
SELECT u.id, c.id, b.id, 'NCY Motorsports', co.id, 'Taiwan', 1, 'NCY Motorsports Hydraulic Brake Caliper', 'Lightly used CNC hydraulic brake caliper inspected for clean piston seals and firm lever bite. Available in 2-piston and 4-piston configurations.', '{"Directory Section":"Brakes & Controls","Available Sizes / Variants":"2-Piston (32mm/34mm) & 4-Piston (25mm/30mm) axial/radial","Origin":"Taiwan","Condition":"Used"}', 4200, 1, 'Used', 3, 'Universal Axial & Radial Front Caliper Brackets', 'High', 'Verify exact bike model/year variant (2-Piston (32mm/34mm) & 4-Piston (25mm/30mm) axial/radial) before installation.'
FROM users u, categories c, brands b, countries co
WHERE u.email = 'carlo@motoparts.ph' AND c.name = 'Brakes' AND b.name = 'NCY Motorsports' AND co.name = 'Taiwan';
INSERT INTO product_images (product_id, image_url, sort_order) VALUES (last_insert_rowid(), '/uploads/seed/ncy-hydraulic-caliper-15.jpg', 0);

-- #16: NCY Motorsports Quick-Action Throttle & Levers
INSERT INTO products (seller_id, category_id, brand_id, brand_name, country_id, country_name, country_verified, name, description, specs_json, price_php, price_estimated, condition, stock, compatibility, confidence, verify_note)
SELECT u.id, c.id, b.id, 'NCY Motorsports', co.id, 'Taiwan', 1, 'NCY Motorsports Quick-Action Throttle & Levers', 'Quarter-turn quick-action throttle assembly paired with 6-step reach-adjustable CNC aluminum brake levers for crisper street control.', '{"Directory Section":"Brakes & Controls","Available Sizes / Variants":"1/4-turn throttle tubes; 6-step adjustable CNC brake levers","Origin":"Taiwan","Condition":"New"}', 1450, 1, 'New', 20, 'Universal 22mm Handlebar', 'High', 'Verify exact bike model/year variant (1/4-turn throttle tubes; 6-step adjustable CNC brake levers) before installation.'
FROM users u, categories c, brands b, countries co
WHERE u.email = 'juan@motoparts.ph' AND c.name = 'Accessories' AND b.name = 'NCY Motorsports' AND co.name = 'Taiwan';
INSERT INTO product_images (product_id, image_url, sort_order) VALUES (last_insert_rowid(), '/uploads/seed/ncy-throttle-levers-16.jpg', 0);

-- #17: NCY Motorsports Front Fork Inner Tube & Rear Shocks
INSERT INTO products (seller_id, category_id, brand_id, brand_name, country_id, country_name, country_verified, name, description, specs_json, price_php, price_estimated, condition, stock, compatibility, confidence, verify_note)
SELECT u.id, c.id, b.id, 'NCY Motorsports', co.id, 'Taiwan', 1, 'NCY Motorsports Front Fork Inner Tube & Rear Shocks', 'Hard-coated front fork inner stanchion tubes and preload-adjustable rear shock absorbers spanning standard commuter and scooter lengths.', '{"Directory Section":"Suspension & Chassis","Available Sizes / Variants":"26mm, 27mm, 30mm, 31mm, 33mm fork tubes; 280mm–365mm shocks","Origin":"Taiwan","Condition":"New"}', 3600, 1, 'New', 7, 'Honda Click / Beat / Yamaha Mio / NMAX / Aerox', 'High', 'Verify exact bike model/year variant (26mm, 27mm, 30mm, 31mm, 33mm fork tubes; 280mm–365mm shocks) before installation.'
FROM users u, categories c, brands b, countries co
WHERE u.email = 'marco@motoparts.ph' AND c.name = 'Suspension' AND b.name = 'NCY Motorsports' AND co.name = 'Taiwan';
INSERT INTO product_images (product_id, image_url, sort_order) VALUES (last_insert_rowid(), '/uploads/seed/ncy-fork-rear-shocks-17.jpg', 0);

-- #18: KOSO Multifunction Digital Speedometer
INSERT INTO products (seller_id, category_id, brand_id, brand_name, country_id, country_name, country_verified, name, description, specs_json, price_php, price_estimated, condition, stock, compatibility, confidence, verify_note)
SELECT u.id, c.id, b.id, 'KOSO', co.id, 'Taiwan', 1, 'KOSO Multifunction Digital Speedometer', 'Backlit LCD multifunction instrument cluster combining digital speed, RPM bar graph, trip odometer, and fuel gauge across popular KOSO gauge series.', '{"Directory Section":"Gauges & Electronics","Available Sizes / Variants":"D2, DB-01RN, DB-02R, DB-03R, RX2N, RX3, RX4, TNT-01, TNT-B","Origin":"Taiwan","Condition":"New"}', 4850, 1, 'New', 10, 'Universal 12V Motorcycles & Scooters', 'High', 'Verify exact bike model/year variant (D2, DB-01RN, DB-02R, DB-03R, RX2N, RX3, RX4, TNT-01, TNT-B) before installation.'
FROM users u, categories c, brands b, countries co
WHERE u.email = 'carlo@motoparts.ph' AND c.name = 'Electrical' AND b.name = 'KOSO' AND co.name = 'Taiwan';
INSERT INTO product_images (product_id, image_url, sort_order) VALUES (last_insert_rowid(), '/uploads/seed/koso-digital-speedometer-18.jpg', 0);

-- #19: KOSO Mini Auxiliary Meters
INSERT INTO products (seller_id, category_id, brand_id, brand_name, country_id, country_name, country_verified, name, description, specs_json, price_php, price_estimated, condition, stock, compatibility, confidence, verify_note)
SELECT u.id, c.id, b.id, 'KOSO', co.id, 'Taiwan', 1, 'KOSO Mini Auxiliary Meters', 'Compact weather-sealed Super Slim and Mini 3 auxiliary gauges for monitoring battery voltage, coolant temperature, oil temperature, or AFR.', '{"Directory Section":"Gauges & Electronics","Available Sizes / Variants":"Super Slim & Mini 3 (Voltmeter, Water Temp, Oil Temp, Clock, AFR)","Origin":"Taiwan","Condition":"New"}', 1650, 1, 'New', 16, 'Universal 12V DC Motorcycles', 'High', 'Verify exact bike model/year variant (Super Slim & Mini 3 (Voltmeter, Water Temp, Oil Temp, Clock, AFR)) before installation.'
FROM users u, categories c, brands b, countries co
WHERE u.email = 'juan@motoparts.ph' AND c.name = 'Electrical' AND b.name = 'KOSO' AND co.name = 'Taiwan';
INSERT INTO product_images (product_id, image_url, sort_order) VALUES (last_insert_rowid(), '/uploads/seed/koso-mini-meters-19.jpg', 0);

-- #20: KOSO Indicator Lamp & Shift Light Kit
INSERT INTO products (seller_id, category_id, brand_id, brand_name, country_id, country_name, country_verified, name, description, specs_json, price_php, price_estimated, condition, stock, compatibility, confidence, verify_note)
SELECT u.id, c.id, b.id, 'KOSO', co.id, 'Taiwan', 1, 'KOSO Indicator Lamp & Shift Light Kit', 'Eight-indicator warning lamp bezel and programmable multi-stage LED shift light module for crisp dashboard alerts in daylight or night riding.', '{"Directory Section":"Gauges & Electronics","Available Sizes / Variants":"DB-02 / DB-02R 8-indicator frame; programmable LED shift lights","Origin":"Taiwan","Condition":"New"}', 1450, 1, 'New', 14, 'Universal 12V Bikes / KOSO DB-02 & DB-02R Clusters', 'High', 'Verify exact bike model/year variant (DB-02 / DB-02R 8-indicator frame; programmable LED shift lights) before installation.'
FROM users u, categories c, brands b, countries co
WHERE u.email = 'marco@motoparts.ph' AND c.name = 'Electrical' AND b.name = 'KOSO' AND co.name = 'Taiwan';
INSERT INTO product_images (product_id, image_url, sort_order) VALUES (last_insert_rowid(), '/uploads/seed/koso-indicator-shift-light-20.jpg', 0);

-- #21: KOSO HG-13 Integrated Heated Grips
INSERT INTO products (seller_id, category_id, brand_id, brand_name, country_id, country_name, country_verified, name, description, specs_json, price_php, price_estimated, condition, stock, compatibility, confidence, verify_note)
SELECT u.id, c.id, b.id, 'KOSO', co.id, 'Taiwan', 1, 'KOSO HG-13 Integrated Heated Grips', 'Integrated thumb-switch heated handlebar grips with 5-level heat controller built cleanly into the left grip for cool Baguio or highland rides.', '{"Directory Section":"Controls & Lighting","Available Sizes / Variants":"120mm and 130mm lengths for 22mm (7/8\") handlebars","Origin":"Taiwan","Condition":"New"}', 3200, 1, 'New', 8, 'Universal 22mm (7/8") Handlebars', 'High', 'Verify exact bike model/year variant (120mm and 130mm lengths for 22mm (7/8") handlebars) before installation.'
FROM users u, categories c, brands b, countries co
WHERE u.email = 'carlo@motoparts.ph' AND c.name = 'Accessories' AND b.name = 'KOSO' AND co.name = 'Taiwan';
INSERT INTO product_images (product_id, image_url, sort_order) VALUES (last_insert_rowid(), '/uploads/seed/koso-hg13-heated-grips-21.jpg', 0);

-- #22: KOSO LED Headlights & Turn Signals
INSERT INTO products (seller_id, category_id, brand_id, brand_name, country_id, country_name, country_verified, name, description, specs_json, price_php, price_estimated, condition, stock, compatibility, confidence, verify_note)
SELECT u.id, c.id, b.id, 'KOSO', co.id, 'Taiwan', 1, 'KOSO LED Headlights & Turn Signals', 'High-output LED headlight projector assemblies and slim LED turn signal pairs engineered for clean cutoff visibility and low battery draw.', '{"Directory Section":"Controls & Lighting","Available Sizes / Variants":"Thunderbolt, Hawkeye, Predator headlights; Mars, Blade, Infinity signals","Origin":"Taiwan","Condition":"New"}', 3650, 1, 'New', 9, 'Universal 12V DC Street & Commuter Bikes', 'High', 'Verify exact bike model/year variant (Thunderbolt, Hawkeye, Predator headlights; Mars, Blade, Infinity signals) before installation.'
FROM users u, categories c, brands b, countries co
WHERE u.email = 'juan@motoparts.ph' AND c.name = 'Electrical' AND b.name = 'KOSO' AND co.name = 'Taiwan';
INSERT INTO product_images (product_id, image_url, sort_order) VALUES (last_insert_rowid(), '/uploads/seed/koso-led-headlights-signals-22.jpg', 0);

-- #23: KOSO Throttle Body & Intake Manifold
INSERT INTO products (seller_id, category_id, brand_id, brand_name, country_id, country_name, country_verified, name, description, specs_json, price_php, price_estimated, condition, stock, compatibility, confidence, verify_note)
SELECT u.id, c.id, b.id, 'KOSO', co.id, 'Taiwan', 1, 'KOSO Throttle Body & Intake Manifold', 'Precision CNC throttle body and matched intake manifold offered from 28mm to 40mm bore sizes for fuel-injected scooter and underbone upgrades.', '{"Directory Section":"Engine & CVT","Available Sizes / Variants":"28mm, 30mm, 32mm, 34mm, 36mm, 38mm, 40mm bore sizes","Origin":"Taiwan","Condition":"New"}', 3900, 1, 'New', 7, 'Yamaha NMAX / Aerox / Honda Click / Sniper 155', 'High', 'Verify exact bike model/year variant (28mm, 30mm, 32mm, 34mm, 36mm, 38mm, 40mm bore sizes) before installation.'
FROM users u, categories c, brands b, countries co
WHERE u.email = 'marco@motoparts.ph' AND c.name = 'Engine' AND b.name = 'KOSO' AND co.name = 'Taiwan';
INSERT INTO product_images (product_id, image_url, sort_order) VALUES (last_insert_rowid(), '/uploads/seed/koso-throttle-body-manifold-23.jpg', 0);

-- #24: KOSO Lightweight Cooling Fan & Air Filter
INSERT INTO products (seller_id, category_id, brand_id, brand_name, country_id, country_name, country_verified, name, description, specs_json, price_php, price_estimated, condition, stock, compatibility, confidence, verify_note)
SELECT u.id, c.id, b.id, 'KOSO', co.id, 'Taiwan', 1, 'KOSO Lightweight Cooling Fan & Air Filter', 'High-efficiency radiator and flywheel cooling fans paired with 35mm to 55mm cone air filters to reduce engine heat in standstill traffic.', '{"Directory Section":"Engine & CVT","Available Sizes / Variants":"High-blade-pitch radiator/flywheel fans; 35mm–55mm cone filters","Origin":"Taiwan","Condition":"New"}', 850, 1, 'New', 25, 'Yamaha Mio / NMAX / Aerox / Honda Click / Beat', 'High', 'Verify exact bike model/year variant (High-blade-pitch radiator/flywheel fans; 35mm–55mm cone filters) before installation.'
FROM users u, categories c, brands b, countries co
WHERE u.email = 'carlo@motoparts.ph' AND c.name = 'Engine' AND b.name = 'KOSO' AND co.name = 'Taiwan';
INSERT INTO product_images (product_id, image_url, sort_order) VALUES (last_insert_rowid(), '/uploads/seed/koso-cooling-fan-filter-24.jpg', 0);

-- #25: JVT (Jie Li) Racing Pulley Set
INSERT INTO products (seller_id, category_id, brand_id, brand_name, country_id, country_name, country_verified, name, description, specs_json, price_php, price_estimated, condition, stock, compatibility, confidence, verify_note)
SELECT u.id, c.id, b.id, 'JVT', co.id, 'Taiwan', 1, 'JVT (Jie Li) Racing Pulley Set', 'Version 1 and Version 2 CVT variator pulley and drive face kits machined for smoother acceleration and stronger mid-range belt climb.', '{"Directory Section":"CVT & Transmission","Available Sizes / Variants":"Version 1 & Version 2 (Click 125/150/160, Mio i125, NMAX, Aerox, PCX)","Origin":"Taiwan","Condition":"New"}', 2250, 1, 'New', 16, 'Honda Click 125/150/160 / PCX / Yamaha Mio i125 / NMAX / Aerox', 'High', 'Verify exact bike model/year variant (Version 1 & Version 2 (Click 125/150/160, Mio i125, NMAX, Aerox, PCX)) before installation.'
FROM users u, categories c, brands b, countries co
WHERE u.email = 'juan@motoparts.ph' AND c.name = 'Engine' AND b.name = 'JVT' AND co.name = 'Taiwan';
INSERT INTO product_images (product_id, image_url, sort_order) VALUES (last_insert_rowid(), '/uploads/seed/jvt-racing-pulley-set-25.jpg', 0);

-- #26: JVT (Jie Li) CNC Regrooved Clutch Bell
INSERT INTO products (seller_id, category_id, brand_id, brand_name, country_id, country_name, country_verified, name, description, specs_json, price_php, price_estimated, condition, stock, compatibility, confidence, verify_note)
SELECT u.id, c.id, b.id, 'JVT', co.id, 'Taiwan', 1, 'JVT (Jie Li) CNC Regrooved Clutch Bell', 'Lightweight regrooved steel clutch bell designed to evacuate clutch dust quickly and eliminate launch shudder on daily commuter scooters.', '{"Directory Section":"CVT & Transmission","Available Sizes / Variants":"112mm, 125mm, 130mm lightweight knurled bells","Origin":"Taiwan","Condition":"New"}', 1750, 1, 'New', 14, 'Honda Click / Beat / Yamaha Mio / NMAX / Aerox', 'High', 'Verify exact bike model/year variant (112mm, 125mm, 130mm lightweight knurled bells) before installation.'
FROM users u, categories c, brands b, countries co
WHERE u.email = 'marco@motoparts.ph' AND c.name = 'Engine' AND b.name = 'JVT' AND co.name = 'Taiwan';
INSERT INTO product_images (product_id, image_url, sort_order) VALUES (last_insert_rowid(), '/uploads/seed/jvt-regrooved-clutch-bell-26.jpg', 0);

-- #27: JVT (Jie Li) Clutch Lining Assembly
INSERT INTO products (seller_id, category_id, brand_id, brand_name, country_id, country_name, country_verified, name, description, specs_json, price_php, price_estimated, condition, stock, compatibility, confidence, verify_note)
SELECT u.id, c.id, b.id, 'JVT', co.id, 'Taiwan', 1, 'JVT (Jie Li) Clutch Lining Assembly', 'High-friction carbon-copper three-shoe CVT clutch lining assembly built to grip cleanly under heat and heavy two-up riding.', '{"Directory Section":"CVT & Transmission","Available Sizes / Variants":"112mm, 125mm, 130mm high-friction carbon-copper shoes","Origin":"Taiwan","Condition":"New"}', 1650, 1, 'New', 13, 'Honda Click / Beat / Yamaha Mio / NMAX / PCX', 'High', 'Verify exact bike model/year variant (112mm, 125mm, 130mm high-friction carbon-copper shoes) before installation.'
FROM users u, categories c, brands b, countries co
WHERE u.email = 'carlo@motoparts.ph' AND c.name = 'Engine' AND b.name = 'JVT' AND co.name = 'Taiwan';
INSERT INTO product_images (product_id, image_url, sort_order) VALUES (last_insert_rowid(), '/uploads/seed/jvt-clutch-lining-assembly-27.jpg', 0);

-- #28: JVT (Jie Li) Torque Drive, Center Spring & Flyballs
INSERT INTO products (seller_id, category_id, brand_id, brand_name, country_id, country_name, country_verified, name, description, specs_json, price_php, price_estimated, condition, stock, compatibility, confidence, verify_note)
SELECT u.id, c.id, b.id, 'JVT', co.id, 'Taiwan', 1, 'JVT (Jie Li) Torque Drive, Center Spring & Flyballs', 'Lightly used CVT torque drive, center spring, and roller weight bundle removed from a clean scooter setup. Bearing seats and grooves remain smooth.', '{"Directory Section":"CVT & Transmission","Available Sizes / Variants":"1000, 1200, 1500, 2000 RPM springs; 7g–15g flyballs","Origin":"Taiwan","Condition":"Used"}', 2450, 1, 'Used', 3, 'Honda Click 125/150 / Yamaha Mio / NMAX / Aerox', 'High', 'Verify exact bike model/year variant (1000, 1200, 1500, 2000 RPM springs; 7g–15g flyballs) before installation.'
FROM users u, categories c, brands b, countries co
WHERE u.email = 'juan@motoparts.ph' AND c.name = 'Engine' AND b.name = 'JVT' AND co.name = 'Taiwan';
INSERT INTO product_images (product_id, image_url, sort_order) VALUES (last_insert_rowid(), '/uploads/seed/jvt-torque-drive-springs-28.jpg', 0);

-- #29: JVT (Jie Li) Power Pipe Exhaust System
INSERT INTO products (seller_id, category_id, brand_id, brand_name, country_id, country_name, country_verified, name, description, specs_json, price_php, price_estimated, condition, stock, compatibility, confidence, verify_note)
SELECT u.id, c.id, b.id, 'JVT', co.id, 'Taiwan', 1, 'JVT (Jie Li) Power Pipe Exhaust System', 'Stainless steel power pipe exhaust available in V2, V2.1, V3, and Game Changer V2 trims with burnt titanium-look tip and clean street tone.', '{"Directory Section":"Exhausts","Available Sizes / Variants":"V2, V2.1, V3, and Game Changer V2 (Stainless pipe / Burnt Ti tip)","Origin":"Taiwan","Condition":"New"}', 4200, 1, 'New', 8, 'Honda Click 125/150 / Beat / Yamaha Mio / NMAX / Aerox', 'High', 'Verify exact bike model/year variant (V2, V2.1, V3, and Game Changer V2 (Stainless pipe / Burnt Ti tip)) before installation.'
FROM users u, categories c, brands b, countries co
WHERE u.email = 'marco@motoparts.ph' AND c.name = 'Exhaust' AND b.name = 'JVT' AND co.name = 'Taiwan';
INSERT INTO product_images (product_id, image_url, sort_order) VALUES (last_insert_rowid(), '/uploads/seed/jvt-power-pipe-exhaust-29.jpg', 0);

-- #30: JVT (Jie Li) Big-Bore Cylinder Block & Camshaft
INSERT INTO products (seller_id, category_id, brand_id, brand_name, country_id, country_name, country_verified, name, description, specs_json, price_php, price_estimated, condition, stock, compatibility, confidence, verify_note)
SELECT u.id, c.id, b.id, 'JVT', co.id, 'Taiwan', 1, 'JVT (Jie Li) Big-Bore Cylinder Block & Camshaft', 'Matched big-bore cylinder block kit paired with Stage 1, 2, or 3 camshaft options for street-to-touring scooter engine builds.', '{"Directory Section":"Engine","Available Sizes / Variants":"58.5mm, 59mm, 61mm, 62mm, 63mm, 65mm; Stage 1, 2, 3 cams","Origin":"Taiwan","Condition":"New"}', 5150, 1, 'New', 6, 'Yamaha Mio / NMAX / Aerox / Honda Click 125/150', 'High', 'Verify exact bike model/year variant (58.5mm, 59mm, 61mm, 62mm, 63mm, 65mm; Stage 1, 2, 3 cams) before installation.'
FROM users u, categories c, brands b, countries co
WHERE u.email = 'carlo@motoparts.ph' AND c.name = 'Engine' AND b.name = 'JVT' AND co.name = 'Taiwan';
INSERT INTO product_images (product_id, image_url, sort_order) VALUES (last_insert_rowid(), '/uploads/seed/jvt-big-bore-camshaft-30.jpg', 0);

-- #31: MTRT CNC-Ported Big-Valve Cylinder Head
INSERT INTO products (seller_id, category_id, brand_id, brand_name, country_id, country_name, country_verified, name, description, specs_json, price_php, price_estimated, condition, stock, compatibility, confidence, verify_note)
SELECT u.id, c.id, b.id, 'MTRT', co.id, 'Taiwan', 1, 'MTRT CNC-Ported Big-Valve Cylinder Head', 'CNC-ported cylinder head equipped with oversized intake and exhaust valves (19/22mm up to 23/26mm) for strong high-RPM airflow.', '{"Directory Section":"Engine Top-End","Available Sizes / Variants":"19/22mm, 20/23mm, 21/24mm, 22/25mm, 23/26mm valve sizes","Origin":"Taiwan","Condition":"New"}', 7800, 1, 'New', 4, 'Yamaha Mio / NMAX / Sniper / Suzuki Raider R150', 'High', 'Verify exact bike model/year variant (19/22mm, 20/23mm, 21/24mm, 22/25mm, 23/26mm valve sizes) before installation.'
FROM users u, categories c, brands b, countries co
WHERE u.email = 'juan@motoparts.ph' AND c.name = 'Engine' AND b.name = 'MTRT' AND co.name = 'Taiwan';
INSERT INTO product_images (product_id, image_url, sort_order) VALUES (last_insert_rowid(), '/uploads/seed/mtrt-big-valve-head-31.jpg', 0);

-- #32: MTRT Ceramic Cylinder Block & Forged Piston
INSERT INTO products (seller_id, category_id, brand_id, brand_name, country_id, country_name, country_verified, name, description, specs_json, price_php, price_estimated, condition, stock, compatibility, confidence, verify_note)
SELECT u.id, c.id, b.id, 'MTRT', co.id, 'Taiwan', 1, 'MTRT Ceramic Cylinder Block & Forged Piston', 'Wear-resistant ceramic cylinder block matched with a lightweight forged piston kit across bore sizes from 57mm to 66mm.', '{"Directory Section":"Engine Top-End","Available Sizes / Variants":"57mm, 58.5mm, 59mm, 61mm, 62mm, 63mm, 65mm, 66mm","Origin":"Taiwan","Condition":"New"}', 5400, 1, 'New', 7, 'Honda Click / Yamaha Mio / NMAX / Sniper 155', 'High', 'Verify exact bike model/year variant (57mm, 58.5mm, 59mm, 61mm, 62mm, 63mm, 65mm, 66mm) before installation.'
FROM users u, categories c, brands b, countries co
WHERE u.email = 'marco@motoparts.ph' AND c.name = 'Engine' AND b.name = 'MTRT' AND co.name = 'Taiwan';
INSERT INTO product_images (product_id, image_url, sort_order) VALUES (last_insert_rowid(), '/uploads/seed/mtrt-ceramic-block-piston-32.jpg', 0);

-- #33: MTRT Racing Camshaft & Valve Springs
INSERT INTO products (seller_id, category_id, brand_id, brand_name, country_id, country_name, country_verified, name, description, specs_json, price_php, price_estimated, condition, stock, compatibility, confidence, verify_note)
SELECT u.id, c.id, b.id, 'MTRT', co.id, 'Taiwan', 1, 'MTRT Racing Camshaft & Valve Springs', 'Precision-ground racing camshaft and double valve spring set offered in Stage 1 Street, Stage 2 Touring, and Stage 3 Race lift profiles.', '{"Directory Section":"Engine Top-End","Available Sizes / Variants":"Stage 1 (Street), Stage 2 (Touring), Stage 3 (Race); double springs","Origin":"Taiwan","Condition":"New"}', 2150, 1, 'New', 12, 'Yamaha Mio / NMAX / Honda Click / Sniper', 'High', 'Verify exact bike model/year variant (Stage 1 (Street), Stage 2 (Touring), Stage 3 (Race); double springs) before installation.'
FROM users u, categories c, brands b, countries co
WHERE u.email = 'carlo@motoparts.ph' AND c.name = 'Engine' AND b.name = 'MTRT' AND co.name = 'Taiwan';
INSERT INTO product_images (product_id, image_url, sort_order) VALUES (last_insert_rowid(), '/uploads/seed/mtrt-camshaft-valve-springs-33.jpg', 0);

-- #34: MTRT CVT Pulley Set, Brake Shoes & Pads
INSERT INTO products (seller_id, category_id, brand_id, brand_name, country_id, country_name, country_verified, name, description, specs_json, price_php, price_estimated, condition, stock, compatibility, confidence, verify_note)
SELECT u.id, c.id, b.id, 'MTRT', co.id, 'Taiwan', 1, 'MTRT CVT Pulley Set, Brake Shoes & Pads', 'Everyday CVT pulley tuning kit alongside MTRT standard and oversized rear drum brake shoes and front disc pads.', '{"Directory Section":"CVT & Brakes","Available Sizes / Variants":"Scooter pulley kits; standard & oversized drum brake shoes","Origin":"Taiwan","Condition":"New"}', 1950, 1, 'New', 15, 'Honda Beat / Click 125/150 / Yamaha Mio', 'High', 'Verify exact bike model/year variant (Scooter pulley kits; standard & oversized drum brake shoes) before installation.'
FROM users u, categories c, brands b, countries co
WHERE u.email = 'juan@motoparts.ph' AND c.name = 'Engine' AND b.name = 'MTRT' AND co.name = 'Taiwan';
INSERT INTO product_images (product_id, image_url, sort_order) VALUES (last_insert_rowid(), '/uploads/seed/mtrt-cvt-pulley-brakes-34.jpg', 0);

-- #35: aRacer SpeedTek Standalone Programmable ECU
INSERT INTO products (seller_id, category_id, brand_id, brand_name, country_id, country_name, country_verified, name, description, specs_json, price_php, price_estimated, condition, stock, compatibility, confidence, verify_note)
SELECT u.id, c.id, b.id, 'aRacer SpeedTek', co.id, 'Taiwan', 1, 'aRacer SpeedTek Standalone Programmable ECU', 'Full standalone programmable ECU lineup from RC Mini5 up to RC SuperX allowing complete fuel, ignition, and rev-limit mapping on FI bikes.', '{"Directory Section":"Electronics & Tuning","Available Sizes / Variants":"RC Mini5, RC MiniX, RC1 Super, RC2 Super, RC Super2, RC SuperX","Origin":"Taiwan","Condition":"New"}', 14800, 1, 'New', 5, 'Yamaha NMAX / Aerox / Sniper / Honda Click / Raider Fi', 'High', 'Verify exact bike model/year variant (RC Mini5, RC MiniX, RC1 Super, RC2 Super, RC Super2, RC SuperX) before installation.'
FROM users u, categories c, brands b, countries co
WHERE u.email = 'marco@motoparts.ph' AND c.name = 'Electrical' AND b.name = 'aRacer SpeedTek' AND co.name = 'Taiwan';
INSERT INTO product_images (product_id, image_url, sort_order) VALUES (last_insert_rowid(), '/uploads/seed/aracer-standalone-ecu-35.jpg', 0);

-- #36: aRacer SpeedTek Wideband O2 Auto-Tune Module
INSERT INTO products (seller_id, category_id, brand_id, brand_name, country_id, country_name, country_verified, name, description, specs_json, price_php, price_estimated, condition, stock, compatibility, confidence, verify_note)
SELECT u.id, c.id, b.id, 'aRacer SpeedTek', co.id, 'Taiwan', 1, 'aRacer SpeedTek Wideband O2 Auto-Tune Module', 'Closed-loop wideband air-fuel ratio controller with Bosch LSU 4.9 sensor for live street or dyno auto-tuning.', '{"Directory Section":"Electronics & Tuning","Available Sizes / Variants":"AF1, AF2, and AF3 Bosch LSU 4.9 wideband AFR sensors","Origin":"Taiwan","Condition":"New"}', 7200, 1, 'New', 6, 'Fuel-Injected Motorcycles with aRacer SpeedTek ECU', 'High', 'Verify exact bike model/year variant (AF1, AF2, and AF3 Bosch LSU 4.9 wideband AFR sensors) before installation.'
FROM users u, categories c, brands b, countries co
WHERE u.email = 'carlo@motoparts.ph' AND c.name = 'Electrical' AND b.name = 'aRacer SpeedTek' AND co.name = 'Taiwan';
INSERT INTO product_images (product_id, image_url, sort_order) VALUES (last_insert_rowid(), '/uploads/seed/aracer-wideband-autotune-36.jpg', 0);

-- #37: aRacer SpeedTek Display & Tuning Controllers
INSERT INTO products (seller_id, category_id, brand_id, brand_name, country_id, country_name, country_verified, name, description, specs_json, price_php, price_estimated, condition, stock, compatibility, confidence, verify_note)
SELECT u.id, c.id, b.id, 'aRacer SpeedTek', co.id, 'Taiwan', 1, 'aRacer SpeedTek Display & Tuning Controllers', 'Pre-owned display and tuning controller unit tested working for live engine telemetry, fault checking, and quick map switching.', '{"Directory Section":"Electronics & Tuning","Available Sizes / Variants":"iMode Gen III, iMode4, CubeG, bLink2 Bluetooth wireless module","Origin":"Taiwan","Condition":"Used"}', 4500, 1, 'Used', 2, 'Compatible with aRacer SpeedTek ECUs', 'High', 'Verify exact bike model/year variant (iMode Gen III, iMode4, CubeG, bLink2 Bluetooth wireless module) before installation.'
FROM users u, categories c, brands b, countries co
WHERE u.email = 'juan@motoparts.ph' AND c.name = 'Electrical' AND b.name = 'aRacer SpeedTek' AND co.name = 'Taiwan';
INSERT INTO product_images (product_id, image_url, sort_order) VALUES (last_insert_rowid(), '/uploads/seed/aracer-display-controllers-37.jpg', 0);

-- #38: aRacer SpeedTek Quickshifter & Ignition Coil
INSERT INTO products (seller_id, category_id, brand_id, brand_name, country_id, country_name, country_verified, name, description, specs_json, price_php, price_estimated, condition, stock, compatibility, confidence, verify_note)
SELECT u.id, c.id, b.id, 'aRacer SpeedTek', co.id, 'Taiwan', 1, 'aRacer SpeedTek Quickshifter & Ignition Coil', 'Electronic quickshifter rod sensor (QS2/QSS) and Power Spark high-energy ignition coil for crisp clutchless upshifts on manual FI bikes.', '{"Directory Section":"Electronics & Tuning","Available Sizes / Variants":"QS2 / QSS quickshifter sensors; Power Spark high-energy coils","Origin":"Taiwan","Condition":"New"}', 5600, 1, 'New', 5, 'Yamaha Sniper 155 / Suzuki Raider R150 Fi', 'High', 'Verify exact bike model/year variant (QS2 / QSS quickshifter sensors; Power Spark high-energy coils) before installation.'
FROM users u, categories c, brands b, countries co
WHERE u.email = 'marco@motoparts.ph' AND c.name = 'Electrical' AND b.name = 'aRacer SpeedTek' AND co.name = 'Taiwan';
INSERT INTO product_images (product_id, image_url, sort_order) VALUES (last_insert_rowid(), '/uploads/seed/aracer-quickshifter-coil-38.jpg', 0);

-- #39: Frando Forged / CNC 2-Piston Caliper
INSERT INTO products (seller_id, category_id, brand_id, brand_name, country_id, country_name, country_verified, name, description, specs_json, price_php, price_estimated, condition, stock, compatibility, confidence, verify_note)
SELECT u.id, c.id, b.id, 'Frando', co.id, 'Taiwan', 1, 'Frando Forged / CNC 2-Piston Caliper', 'Precision-forged and CNC-milled 2-piston caliper delivering firm, predictable lever modulation for commuter scooters and underbones.', '{"Directory Section":"Braking Systems","Available Sizes / Variants":"9GA (Axial 84mm), F901 (CNC), HC-8 (2×32mm / 2×34mm pistons)","Origin":"Taiwan","Condition":"New"}', 4400, 1, 'New', 7, 'Honda Click / Beat / Yamaha Mio / Sniper 150', 'High', 'Verify exact bike model/year variant (9GA (Axial 84mm), F901 (CNC), HC-8 (2×32mm / 2×34mm pistons)) before installation.'
FROM users u, categories c, brands b, countries co
WHERE u.email = 'carlo@motoparts.ph' AND c.name = 'Brakes' AND b.name = 'Frando' AND co.name = 'Taiwan';
INSERT INTO product_images (product_id, image_url, sort_order) VALUES (last_insert_rowid(), '/uploads/seed/frando-2pot-caliper-39.jpg', 0);

-- #40: Frando Forged / CNC 4-Piston Caliper
INSERT INTO products (seller_id, category_id, brand_id, brand_name, country_id, country_name, country_verified, name, description, specs_json, price_php, price_estimated, condition, stock, compatibility, confidence, verify_note)
SELECT u.id, c.id, b.id, 'Frando', co.id, 'Taiwan', 1, 'Frando Forged / CNC 4-Piston Caliper', 'High-rigidity 4-piston axial and radial brake calipers engineered for strong two-finger stopping power and heat resistance.', '{"Directory Section":"Braking Systems","Available Sizes / Variants":"HF-6 (40mm axial), HF-8, 7NB-4P, F101-4P (100mm / 108mm radial)","Origin":"Taiwan","Condition":"New"}', 6900, 1, 'New', 5, 'Yamaha NMAX / Aerox / Sniper / Suzuki Raider R150', 'High', 'Verify exact bike model/year variant (HF-6 (40mm axial), HF-8, 7NB-4P, F101-4P (100mm / 108mm radial)) before installation.'
FROM users u, categories c, brands b, countries co
WHERE u.email = 'juan@motoparts.ph' AND c.name = 'Brakes' AND b.name = 'Frando' AND co.name = 'Taiwan';
INSERT INTO product_images (product_id, image_url, sort_order) VALUES (last_insert_rowid(), '/uploads/seed/frando-4pot-caliper-40.jpg', 0);

-- #41: Frando Radial Master Brake & Clutch Pump
INSERT INTO products (seller_id, category_id, brand_id, brand_name, country_id, country_name, country_verified, name, description, specs_json, price_php, price_estimated, condition, stock, compatibility, confidence, verify_note)
SELECT u.id, c.id, b.id, 'Frando', co.id, 'Taiwan', 1, 'Frando Radial Master Brake & Clutch Pump', 'Radial master brake and hydraulic clutch pump offered in 14mm to 19mm piston bore sizes with folding lever and crisp hydraulic feel.', '{"Directory Section":"Braking Systems","Available Sizes / Variants":"7NB (14mm, 15mm, 17mm, 19mm pistons), F101, 9NB","Origin":"Taiwan","Condition":"New"}', 5800, 1, 'New', 6, 'Universal 22mm Handlebar Hydraulic Setups', 'High', 'Verify exact bike model/year variant (7NB (14mm, 15mm, 17mm, 19mm pistons), F101, 9NB) before installation.'
FROM users u, categories c, brands b, countries co
WHERE u.email = 'marco@motoparts.ph' AND c.name = 'Brakes' AND b.name = 'Frando' AND co.name = 'Taiwan';
INSERT INTO product_images (product_id, image_url, sort_order) VALUES (last_insert_rowid(), '/uploads/seed/frando-radial-master-pump-41.jpg', 0);

-- #42: Frando Floating Brake Disc & Braided Hose
INSERT INTO products (seller_id, category_id, brand_id, brand_name, country_id, country_name, country_verified, name, description, specs_json, price_php, price_estimated, condition, stock, compatibility, confidence, verify_note)
SELECT u.id, c.id, b.id, 'Frando', co.id, 'Taiwan', 1, 'Frando Floating Brake Disc & Braided Hose', 'Floating stainless steel brake discs paired with braided hydraulic brake hoses spanning 550mm to 2000mm lengths.', '{"Directory Section":"Braking Systems","Available Sizes / Variants":"200mm, 220mm, 245mm, 260mm, 267mm rotors; 550mm–2000mm hoses","Origin":"Taiwan","Condition":"New"}', 3350, 1, 'New', 11, 'Honda Click / Yamaha NMAX / Sniper / Raider R150', 'High', 'Verify exact bike model/year variant (200mm, 220mm, 245mm, 260mm, 267mm rotors; 550mm–2000mm hoses) before installation.'
FROM users u, categories c, brands b, countries co
WHERE u.email = 'carlo@motoparts.ph' AND c.name = 'Brakes' AND b.name = 'Frando' AND co.name = 'Taiwan';
INSERT INTO product_images (product_id, image_url, sort_order) VALUES (last_insert_rowid(), '/uploads/seed/frando-disc-braided-hose-42.jpg', 0);

-- #43: KNO & TWH Motor High-Voltage Ignition Coil
INSERT INTO products (seller_id, category_id, brand_id, brand_name, country_id, country_name, country_verified, name, description, specs_json, price_php, price_estimated, condition, stock, compatibility, confidence, verify_note)
SELECT u.id, c.id, b.id, 'KNO & TWH Motor', co.id, 'Taiwan', 1, 'KNO & TWH Motor High-Voltage Ignition Coil', 'High-voltage 15 kV+ replacement ignition coil built for strong, reliable spark across both carbureted and fuel-injected motorcycles.', '{"Directory Section":"Ignition & Engine","Available Sizes / Variants":"15 kV+ Universal Carburetor & Fuel-Injected racing coils","Origin":"Taiwan","Condition":"New"}', 950, 1, 'New', 20, 'Universal Carburetor & Fuel-Injected Motorcycles', 'High', 'Verify exact bike model/year variant (15 kV+ Universal Carburetor & Fuel-Injected racing coils) before installation.'
FROM users u, categories c, brands b, countries co
WHERE u.email = 'juan@motoparts.ph' AND c.name = 'Electrical' AND b.name = 'KNO & TWH Motor' AND co.name = 'Taiwan';
INSERT INTO product_images (product_id, image_url, sort_order) VALUES (last_insert_rowid(), '/uploads/seed/kno-twh-ignition-coil-43.jpg', 0);

-- #44: KNO & TWH Motor Racing CDI & Stroker Crankshaft
INSERT INTO products (seller_id, category_id, brand_id, brand_name, country_id, country_name, country_verified, name, description, specs_json, price_php, price_estimated, condition, stock, compatibility, confidence, verify_note)
SELECT u.id, c.id, b.id, 'KNO & TWH Motor', co.id, 'Taiwan', 1, 'KNO & TWH Motor Racing CDI & Stroker Crankshaft', 'Unrestricted AC/DC racing CDI modules paired with +2mm to +6mm stroker crankshaft assemblies for carbureted commuter and underbone builds.', '{"Directory Section":"Ignition & Engine","Available Sizes / Variants":"AC/DC unlimiter CDIs; +2mm to +6mm stroker crankshafts","Origin":"Taiwan","Condition":"New"}', 3850, 1, 'New', 8, 'Yamaha Mio Sporty / Honda XRM 125 / TMX 125', 'High', 'Verify exact bike model/year variant (AC/DC unlimiter CDIs; +2mm to +6mm stroker crankshafts) before installation.'
FROM users u, categories c, brands b, countries co
WHERE u.email = 'marco@motoparts.ph' AND c.name = 'Electrical' AND b.name = 'KNO & TWH Motor' AND co.name = 'Taiwan';
INSERT INTO product_images (product_id, image_url, sort_order) VALUES (last_insert_rowid(), '/uploads/seed/kno-twh-cdi-stroker-44.jpg', 0);

-- #45: KNO & TWH Motor Cylinder Bore & Carburetor Jet Kit
INSERT INTO products (seller_id, category_id, brand_id, brand_name, country_id, country_name, country_verified, name, description, specs_json, price_php, price_estimated, condition, stock, compatibility, confidence, verify_note)
SELECT u.id, c.id, b.id, 'KNO & TWH Motor', co.id, 'Taiwan', 1, 'KNO & TWH Motor Cylinder Bore & Carburetor Jet Kit', 'Iron and ceramic cylinder bore kits from 54mm to 65mm paired with PE/PWK main and pilot jet kits for accurate carburetor tuning.', '{"Directory Section":"Ignition & Engine","Available Sizes / Variants":"54mm–65mm iron/ceramic bore kits; PE/PWK 24mm–34mm jet kits","Origin":"Taiwan","Condition":"New"}', 3400, 1, 'New', 10, 'Honda XRM 125 / TMX 125 / Yamaha Mio Sporty / Raider Carb', 'High', 'Verify exact bike model/year variant (54mm–65mm iron/ceramic bore kits; PE/PWK 24mm–34mm jet kits) before installation.'
FROM users u, categories c, brands b, countries co
WHERE u.email = 'carlo@motoparts.ph' AND c.name = 'Engine' AND b.name = 'KNO & TWH Motor' AND co.name = 'Taiwan';
INSERT INTO product_images (product_id, image_url, sort_order) VALUES (last_insert_rowid(), '/uploads/seed/kno-twh-bore-jet-kit-45.jpg', 0);

-- #46: RCB (Racing Boy) Alloy Sport Rims
INSERT INTO products (seller_id, category_id, brand_id, brand_name, country_id, country_name, country_verified, name, description, specs_json, price_php, price_estimated, condition, stock, compatibility, confidence, verify_note)
SELECT u.id, c.id, b.id, 'RCB (Racing Boy)', co.id, 'Malaysia', 1, 'RCB (Racing Boy) Alloy Sport Rims', 'Lightweight cast and forged alloy sport wheels in 5-spoke and 8-spoke designs from 1.40 to 4.50 widths for crisp cornering agility.', '{"Directory Section":"Wheels & Chassis","Available Sizes / Variants":"SP522 (5-spoke), FG505 / FG510 (Forged), SP800 (8-spoke) — 1.40 to 4.50×14/17\"","Origin":"Malaysia","Condition":"New"}', 6800, 1, 'New', 6, 'Yamaha Sniper 155 / Honda RS150 / Suzuki Raider / Mio / Click', 'High', 'Verify exact bike model/year variant (SP522 (5-spoke), FG505 / FG510 (Forged), SP800 (8-spoke) — 1.40 to 4.50×14/17") before installation.'
FROM users u, categories c, brands b, countries co
WHERE u.email = 'juan@motoparts.ph' AND c.name = 'Tires & Wheels' AND b.name = 'RCB (Racing Boy)' AND co.name = 'Malaysia';
INSERT INTO product_images (product_id, image_url, sort_order) VALUES (last_insert_rowid(), '/uploads/seed/rcb-alloy-sport-rims-46.jpg', 0);

-- #47: RCB (Racing Boy) CNC Aluminum Swingarm
INSERT INTO products (seller_id, category_id, brand_id, brand_name, country_id, country_name, country_verified, name, description, specs_json, price_php, price_estimated, condition, stock, compatibility, confidence, verify_note)
SELECT u.id, c.id, b.id, 'RCB (Racing Boy)', co.id, 'Malaysia', 1, 'RCB (Racing Boy) CNC Aluminum Swingarm', 'Rigid CNC-extruded aluminum swingarm available in standard and +2-inch extended lengths with integrated chain adjuster blocks.', '{"Directory Section":"Wheels & Chassis","Available Sizes / Variants":"Standard & +2-inch extended lengths (Sniper, RS150, Raider, Y15ZR)","Origin":"Malaysia","Condition":"New"}', 5900, 1, 'New', 5, 'Yamaha Sniper 150/155 / Honda RS150 / Suzuki Raider R150', 'High', 'Verify exact bike model/year variant (Standard & +2-inch extended lengths (Sniper, RS150, Raider, Y15ZR)) before installation.'
FROM users u, categories c, brands b, countries co
WHERE u.email = 'marco@motoparts.ph' AND c.name = 'Body & Frame' AND b.name = 'RCB (Racing Boy)' AND co.name = 'Malaysia';
INSERT INTO product_images (product_id, image_url, sort_order) VALUES (last_insert_rowid(), '/uploads/seed/rcb-cnc-swingarm-47.jpg', 0);

-- #48: RCB (Racing Boy) Adjustable Rearsets / Footrests
INSERT INTO products (seller_id, category_id, brand_id, brand_name, country_id, country_name, country_verified, name, description, specs_json, price_php, price_estimated, condition, stock, compatibility, confidence, verify_note)
SELECT u.id, c.id, b.id, 'RCB (Racing Boy)', co.id, 'Malaysia', 1, 'RCB (Racing Boy) Adjustable Rearsets / Footrests', 'Multi-position CNC rider rearsets featuring knurled anti-slip pegs and sealed bearings across S2, R2, and V3/V4 series.', '{"Directory Section":"Wheels & Chassis","Available Sizes / Variants":"S2 Series, R2 Series, V3/V4 CNC full-adjustable rider footpegs","Origin":"Malaysia","Condition":"New"}', 4650, 1, 'New', 8, 'Yamaha Sniper 155 / Suzuki Raider R150 / Honda RS150', 'High', 'Verify exact bike model/year variant (S2 Series, R2 Series, V3/V4 CNC full-adjustable rider footpegs) before installation.'
FROM users u, categories c, brands b, countries co
WHERE u.email = 'carlo@motoparts.ph' AND c.name = 'Body & Frame' AND b.name = 'RCB (Racing Boy)' AND co.name = 'Malaysia';
INSERT INTO product_images (product_id, image_url, sort_order) VALUES (last_insert_rowid(), '/uploads/seed/rcb-adjustable-rearsets-48.jpg', 0);

-- #49: RCB (Racing Boy) Radial & Axial Master Brake Pump
INSERT INTO products (seller_id, category_id, brand_id, brand_name, country_id, country_name, country_verified, name, description, specs_json, price_php, price_estimated, condition, stock, compatibility, confidence, verify_note)
SELECT u.id, c.id, b.id, 'RCB (Racing Boy)', co.id, 'Malaysia', 1, 'RCB (Racing Boy) Radial & Axial Master Brake Pump', 'Forged S1 radial and E2/E3 axial hydraulic master cylinder pumps delivering smooth lever feel across single- and dual-caliper setups.', '{"Directory Section":"Braking","Available Sizes / Variants":"S1 (14mm/17mm), S1-FL, E2 (12.7mm/14mm), E3, S2, S3","Origin":"Malaysia","Condition":"New"}', 2950, 1, 'New', 14, 'Universal 22mm Handlebar Hydraulic Setups', 'High', 'Verify exact bike model/year variant (S1 (14mm/17mm), S1-FL, E2 (12.7mm/14mm), E3, S2, S3) before installation.'
FROM users u, categories c, brands b, countries co
WHERE u.email = 'juan@motoparts.ph' AND c.name = 'Brakes' AND b.name = 'RCB (Racing Boy)' AND co.name = 'Malaysia';
INSERT INTO product_images (product_id, image_url, sort_order) VALUES (last_insert_rowid(), '/uploads/seed/rcb-master-brake-pump-49.jpg', 0);

-- #50: RCB (Racing Boy) Hydraulic Brake Caliper
INSERT INTO products (seller_id, category_id, brand_id, brand_name, country_id, country_name, country_verified, name, description, specs_json, price_php, price_estimated, condition, stock, compatibility, confidence, verify_note)
SELECT u.id, c.id, b.id, 'RCB (Racing Boy)', co.id, 'Malaysia', 1, 'RCB (Racing Boy) Hydraulic Brake Caliper', 'Anodized 2-piston and 4-piston RCB calipers engineered for balanced pad pressure and consistent braking on wet or dry roads.', '{"Directory Section":"Braking","Available Sizes / Variants":"R1 (4-Pot), R55 (2-Pot Forged), S2 (2-Pot), S3 (2-Pot), E-Series","Origin":"Malaysia","Condition":"New"}', 3450, 1, 'New', 10, 'Yamaha NMAX / Sniper / Honda Click / Raider R150', 'High', 'Verify exact bike model/year variant (R1 (4-Pot), R55 (2-Pot Forged), S2 (2-Pot), S3 (2-Pot), E-Series) before installation.'
FROM users u, categories c, brands b, countries co
WHERE u.email = 'marco@motoparts.ph' AND c.name = 'Brakes' AND b.name = 'RCB (Racing Boy)' AND co.name = 'Malaysia';
INSERT INTO product_images (product_id, image_url, sort_order) VALUES (last_insert_rowid(), '/uploads/seed/rcb-hydraulic-caliper-50.jpg', 0);

-- #51: RCB (Racing Boy) Brake Disc Rotor & Braided Hose
INSERT INTO products (seller_id, category_id, brand_id, brand_name, country_id, country_name, country_verified, name, description, specs_json, price_php, price_estimated, condition, stock, compatibility, confidence, verify_note)
SELECT u.id, c.id, b.id, 'RCB (Racing Boy)', co.id, 'Malaysia', 1, 'RCB (Racing Boy) Brake Disc Rotor & Braided Hose', 'E-Series and S-Series ventilated brake rotors paired with stainless steel braided brake lines from 550mm to 2000mm.', '{"Directory Section":"Braking","Available Sizes / Variants":"E-Series & S-Series discs (220mm–300mm); S-Series hoses (550mm–2000mm)","Origin":"Malaysia","Condition":"New"}', 1850, 1, 'New', 16, 'Honda Click / Yamaha NMAX / Sniper / Raider R150', 'High', 'Verify exact bike model/year variant (E-Series & S-Series discs (220mm–300mm); S-Series hoses (550mm–2000mm)) before installation.'
FROM users u, categories c, brands b, countries co
WHERE u.email = 'carlo@motoparts.ph' AND c.name = 'Brakes' AND b.name = 'RCB (Racing Boy)' AND co.name = 'Malaysia';
INSERT INTO product_images (product_id, image_url, sort_order) VALUES (last_insert_rowid(), '/uploads/seed/rcb-disc-braided-hose-51.jpg', 0);

-- #52: RCB (Racing Boy) Rear Shock Absorber (Mono / Twin)
INSERT INTO products (seller_id, category_id, brand_id, brand_name, country_id, country_name, country_verified, name, description, specs_json, price_php, price_estimated, condition, stock, compatibility, confidence, verify_note)
SELECT u.id, c.id, b.id, 'RCB (Racing Boy)', co.id, 'Malaysia', 1, 'RCB (Racing Boy) Rear Shock Absorber (Mono / Twin)', 'Adjustable gas-charged monoshocks and twin scooter shocks spanning 275mm to 365mm lengths to handle Philippine potholes comfortably.', '{"Directory Section":"Suspension","Available Sizes / Variants":"DB-2 Line, DB-5, Flow Pro, VD, VS, MB-2, A2, A3 Series (275mm–365mm)","Origin":"Malaysia","Condition":"New"}', 5800, 1, 'New', 9, 'Yamaha NMAX / Aerox / Sniper / Suzuki Raider R150 / Click', 'High', 'Verify exact bike model/year variant (DB-2 Line, DB-5, Flow Pro, VD, VS, MB-2, A2, A3 Series (275mm–365mm)) before installation.'
FROM users u, categories c, brands b, countries co
WHERE u.email = 'juan@motoparts.ph' AND c.name = 'Suspension' AND b.name = 'RCB (Racing Boy)' AND co.name = 'Malaysia';
INSERT INTO product_images (product_id, image_url, sort_order) VALUES (last_insert_rowid(), '/uploads/seed/rcb-rear-shock-absorber-52.jpg', 0);

-- #53: RCB (Racing Boy) Bar-End Mirror, Lever & Guard
INSERT INTO products (seller_id, category_id, brand_id, brand_name, country_id, country_name, country_verified, name, description, specs_json, price_php, price_estimated, condition, stock, compatibility, confidence, verify_note)
SELECT u.id, c.id, b.id, 'RCB (Racing Boy)', co.id, 'Malaysia', 1, 'RCB (Racing Boy) Bar-End Mirror, Lever & Guard', 'Pre-owned CNC bar-end mirrors, lever guards, and adjustable levers in clean condition with crisp anti-glare mirror glass.', '{"Directory Section":"Controls","Available Sizes / Variants":"S5, S6, S21 mirrors; GP1/GP2/GP3 lever guards; S1/E2 CNC levers","Origin":"Malaysia","Condition":"Used"}', 1650, 1, 'Used', 4, 'Universal 22mm Handlebar', 'High', 'Verify exact bike model/year variant (S5, S6, S21 mirrors; GP1/GP2/GP3 lever guards; S1/E2 CNC levers) before installation.'
FROM users u, categories c, brands b, countries co
WHERE u.email = 'marco@motoparts.ph' AND c.name = 'Accessories' AND b.name = 'RCB (Racing Boy)' AND co.name = 'Malaysia';
INSERT INTO product_images (product_id, image_url, sort_order) VALUES (last_insert_rowid(), '/uploads/seed/rcb-mirrors-lever-guard-53.jpg', 0);

-- #54: UMA Racing Superhead Cylinder Head
INSERT INTO products (seller_id, category_id, brand_id, brand_name, country_id, country_name, country_verified, name, description, specs_json, price_php, price_estimated, condition, stock, compatibility, confidence, verify_note)
SELECT u.id, c.id, b.id, 'UMA Racing', co.id, 'Malaysia', 1, 'UMA Racing Superhead Cylinder Head', '4-valve Superhead performance cylinder head engineered for high-flow big-bore builds, offered in valve sizes from 19/22mm up to 25/28mm.', '{"Directory Section":"Engine Internals","Available Sizes / Variants":"19/22mm, 20/23mm, 22/25mm, 23/26mm, 24/27mm, 25/28mm 4-valve heads","Origin":"Malaysia","Condition":"New"}', 11500, 1, 'New', 4, 'Yamaha Sniper 150/155 / Honda RS150 / Suzuki Raider R150', 'High', 'Verify exact bike model/year variant (19/22mm, 20/23mm, 22/25mm, 23/26mm, 24/27mm, 25/28mm 4-valve heads) before installation.'
FROM users u, categories c, brands b, countries co
WHERE u.email = 'carlo@motoparts.ph' AND c.name = 'Engine' AND b.name = 'UMA Racing' AND co.name = 'Malaysia';
INSERT INTO product_images (product_id, image_url, sort_order) VALUES (last_insert_rowid(), '/uploads/seed/uma-superhead-cylinder-head-54.jpg', 0);

-- #55: UMA Racing Ceramic / Composite Cylinder Block
INSERT INTO products (seller_id, category_id, brand_id, brand_name, country_id, country_name, country_verified, name, description, specs_json, price_php, price_estimated, condition, stock, compatibility, confidence, verify_note)
SELECT u.id, c.id, b.id, 'UMA Racing', co.id, 'Malaysia', 1, 'UMA Racing Ceramic / Composite Cylinder Block', 'Ceramic and composite-coated cylinder block kit complete with forged piston, rings, and gaskets across 57mm to 70mm bore sizes.', '{"Directory Section":"Engine Internals","Available Sizes / Variants":"57mm, 60mm, 62mm, 63mm, 65mm, 66mm, 68mm, 70mm bore kits","Origin":"Malaysia","Condition":"New"}', 5600, 1, 'New', 8, 'Yamaha Sniper / NMAX / Suzuki Raider R150 / Honda Click', 'High', 'Verify exact bike model/year variant (57mm, 60mm, 62mm, 63mm, 65mm, 66mm, 68mm, 70mm bore kits) before installation.'
FROM users u, categories c, brands b, countries co
WHERE u.email = 'juan@motoparts.ph' AND c.name = 'Engine' AND b.name = 'UMA Racing' AND co.name = 'Malaysia';
INSERT INTO product_images (product_id, image_url, sort_order) VALUES (last_insert_rowid(), '/uploads/seed/uma-ceramic-cylinder-block-55.jpg', 0);

-- #56: UMA Racing Stroker Crankshaft & Forged Conrod
INSERT INTO products (seller_id, category_id, brand_id, brand_name, country_id, country_name, country_verified, name, description, specs_json, price_php, price_estimated, condition, stock, compatibility, confidence, verify_note)
SELECT u.id, c.id, b.id, 'UMA Racing', co.id, 'Malaysia', 1, 'UMA Racing Stroker Crankshaft & Forged Conrod', 'Heavy-duty I-beam forged connecting rod and crankshaft assemblies from standard up to +8mm stroke for sustained high-RPM durability.', '{"Directory Section":"Engine Internals","Available Sizes / Variants":"Standard, +2mm, +4mm, +6mm, +8mm stroke; I-beam forged rods","Origin":"Malaysia","Condition":"New"}', 7400, 1, 'New', 5, 'Yamaha Sniper 150/155 / Honda RS150 / Mio', 'High', 'Verify exact bike model/year variant (Standard, +2mm, +4mm, +6mm, +8mm stroke; I-beam forged rods) before installation.'
FROM users u, categories c, brands b, countries co
WHERE u.email = 'marco@motoparts.ph' AND c.name = 'Engine' AND b.name = 'UMA Racing' AND co.name = 'Malaysia';
INSERT INTO product_images (product_id, image_url, sort_order) VALUES (last_insert_rowid(), '/uploads/seed/uma-stroker-crankshaft-56.jpg', 0);

-- #57: UMA Racing Racing Camshaft & Valve Train
INSERT INTO products (seller_id, category_id, brand_id, brand_name, country_id, country_name, country_verified, name, description, specs_json, price_php, price_estimated, condition, stock, compatibility, confidence, verify_note)
SELECT u.id, c.id, b.id, 'UMA Racing', co.id, 'Malaysia', 1, 'UMA Racing Racing Camshaft & Valve Train', 'R1 through R4 camshaft profiles paired with stellite valves and 2.8mm/3.0mm progressive valve springs to prevent float at high RPM.', '{"Directory Section":"Engine Internals","Available Sizes / Variants":"R1, R2, R3, R4 cams; stellite valves; 2.8mm/3.0mm valve springs","Origin":"Malaysia","Condition":"New"}', 2850, 1, 'New', 11, 'Yamaha Sniper / NMAX / Suzuki Raider R150', 'High', 'Verify exact bike model/year variant (R1, R2, R3, R4 cams; stellite valves; 2.8mm/3.0mm valve springs) before installation.'
FROM users u, categories c, brands b, countries co
WHERE u.email = 'carlo@motoparts.ph' AND c.name = 'Engine' AND b.name = 'UMA Racing' AND co.name = 'Malaysia';
INSERT INTO product_images (product_id, image_url, sort_order) VALUES (last_insert_rowid(), '/uploads/seed/uma-camshaft-valvetrain-57.jpg', 0);

-- #58: UMA Racing Throttle Body & Fuel Injector
INSERT INTO products (seller_id, category_id, brand_id, brand_name, country_id, country_name, country_verified, name, description, specs_json, price_php, price_estimated, condition, stock, compatibility, confidence, verify_note)
SELECT u.id, c.id, b.id, 'UMA Racing', co.id, 'Malaysia', 1, 'UMA Racing Throttle Body & Fuel Injector', 'High-flow FI throttle bodies from 28mm to 42mm matched with 140cc to 360cc multi-hole fuel injectors for accurate fueling on modified motors.', '{"Directory Section":"Fuel & Air","Available Sizes / Variants":"28mm, 30mm, 32mm, 34mm, 36mm, 38mm, 40mm, 42mm; 140cc–360cc injectors","Origin":"Malaysia","Condition":"New"}', 4100, 1, 'New', 9, 'Yamaha NMAX / Aerox / Sniper / Honda Click / Raider Fi', 'High', 'Verify exact bike model/year variant (28mm, 30mm, 32mm, 34mm, 36mm, 38mm, 40mm, 42mm; 140cc–360cc injectors) before installation.'
FROM users u, categories c, brands b, countries co
WHERE u.email = 'juan@motoparts.ph' AND c.name = 'Engine' AND b.name = 'UMA Racing' AND co.name = 'Malaysia';
INSERT INTO product_images (product_id, image_url, sort_order) VALUES (last_insert_rowid(), '/uploads/seed/uma-throttle-body-injector-58.jpg', 0);

-- #59: UMA Racing Carburetor & Air Filter
INSERT INTO products (seller_id, category_id, brand_id, brand_name, country_id, country_name, country_verified, name, description, specs_json, price_php, price_estimated, condition, stock, compatibility, confidence, verify_note)
SELECT u.id, c.id, b.id, 'UMA Racing', co.id, 'Malaysia', 1, 'UMA Racing Carburetor & Air Filter', 'VR and PWK flat-slide racing carburetors paired with high-flow pod and drop-in air filters for crisp throttle pickup.', '{"Directory Section":"Fuel & Air","Available Sizes / Variants":"VR24, VR28, PWK28, PWK30, PWK32, PWK34; Pod & Drop-in filters","Origin":"Malaysia","Condition":"New"}', 2950, 1, 'New', 12, 'Honda XRM 125 / TMX 125 / Yamaha Mio Sporty / Raider Carb', 'High', 'Verify exact bike model/year variant (VR24, VR28, PWK28, PWK30, PWK32, PWK34; Pod & Drop-in filters) before installation.'
FROM users u, categories c, brands b, countries co
WHERE u.email = 'marco@motoparts.ph' AND c.name = 'Engine' AND b.name = 'UMA Racing' AND co.name = 'Malaysia';
INSERT INTO product_images (product_id, image_url, sort_order) VALUES (last_insert_rowid(), '/uploads/seed/uma-carburetor-air-filter-59.jpg', 0);

-- #60: UMA Racing Programmable ECU & Digital CDI
INSERT INTO products (seller_id, category_id, brand_id, brand_name, country_id, country_name, country_verified, name, description, specs_json, price_php, price_estimated, condition, stock, compatibility, confidence, verify_note)
SELECT u.id, c.id, b.id, 'UMA Racing', co.id, 'Malaysia', 1, 'UMA Racing Programmable ECU & Digital CDI', 'M5, M9, and M9+ Bluetooth-tunable ECUs for fuel-injected bikes alongside Dual-Map and Hyperband CDIs for carbureted setups.', '{"Directory Section":"Electronics","Available Sizes / Variants":"M5, M9, M9+ Bluetooth ECUs; Dual-Map & Hyperband CDIs","Origin":"Malaysia","Condition":"New"}', 9800, 1, 'New', 6, 'Yamaha Sniper / NMAX / Mio / Suzuki Raider', 'High', 'Verify exact bike model/year variant (M5, M9, M9+ Bluetooth ECUs; Dual-Map & Hyperband CDIs) before installation.'
FROM users u, categories c, brands b, countries co
WHERE u.email = 'carlo@motoparts.ph' AND c.name = 'Electrical' AND b.name = 'UMA Racing' AND co.name = 'Malaysia';
INSERT INTO product_images (product_id, image_url, sort_order) VALUES (last_insert_rowid(), '/uploads/seed/uma-ecu-digital-cdi-60.jpg', 0);

-- #61: UMA Racing Quickmission Gearbox & Exhaust Pipe
INSERT INTO products (seller_id, category_id, brand_id, brand_name, country_id, country_name, country_verified, name, description, specs_json, price_php, price_estimated, condition, stock, compatibility, confidence, verify_note)
SELECT u.id, c.id, b.id, 'UMA Racing', co.id, 'Malaysia', 1, 'UMA Racing Quickmission Gearbox & Exhaust Pipe', 'Used close-ratio Quickmission gear set and Back Pressure exhaust canister inspected clean for manual underbone track or street setups.', '{"Directory Section":"Transmission & Exhaust","Available Sizes / Variants":"4-speed, 5-speed, 6-speed close-ratio gears; Tru Pressure & Back Pressure V2/V3","Origin":"Malaysia","Condition":"Used"}', 6400, 1, 'Used', 2, 'Yamaha Sniper 150/155 / Suzuki Raider R150 / Honda RS150', 'High', 'Verify exact bike model/year variant (4-speed, 5-speed, 6-speed close-ratio gears; Tru Pressure & Back Pressure V2/V3) before installation.'
FROM users u, categories c, brands b, countries co
WHERE u.email = 'juan@motoparts.ph' AND c.name = 'Exhaust' AND b.name = 'UMA Racing' AND co.name = 'Malaysia';
INSERT INTO product_images (product_id, image_url, sort_order) VALUES (last_insert_rowid(), '/uploads/seed/uma-quickmission-exhaust-61.jpg', 0);

-- #62: Fasstek Racing Close-Ratio Racing Gearbox
INSERT INTO products (seller_id, category_id, brand_id, brand_name, country_id, country_name, country_verified, name, description, specs_json, price_php, price_estimated, condition, stock, compatibility, confidence, verify_note)
SELECT u.id, c.id, b.id, 'Fasstek Racing', co.id, 'Malaysia', 1, 'Fasstek Racing Close-Ratio Racing Gearbox', 'Hardened close-ratio transmission gear sets engineered to eliminate RPM drop between shifts on manual 4-, 5-, and 6-speed underbones.', '{"Directory Section":"Transmission & Engine","Available Sizes / Variants":"4-speed, 5-speed, and 6-speed custom ratio sets (1st to 6th gear)","Origin":"Malaysia","Condition":"New"}', 8900, 1, 'New', 4, 'Yamaha Sniper 150/155 / Suzuki Raider R150 / Honda RS150', 'High', 'Verify exact bike model/year variant (4-speed, 5-speed, and 6-speed custom ratio sets (1st to 6th gear)) before installation.'
FROM users u, categories c, brands b, countries co
WHERE u.email = 'marco@motoparts.ph' AND c.name = 'Engine' AND b.name = 'Fasstek Racing' AND co.name = 'Malaysia';
INSERT INTO product_images (product_id, image_url, sort_order) VALUES (last_insert_rowid(), '/uploads/seed/fasstek-close-ratio-gearbox-62.jpg', 0);

-- #63: Fasstek Racing Slipper Clutch & Billet Housing
INSERT INTO products (seller_id, category_id, brand_id, brand_name, country_id, country_name, country_verified, name, description, specs_json, price_php, price_estimated, condition, stock, compatibility, confidence, verify_note)
SELECT u.id, c.id, b.id, 'Fasstek Racing', co.id, 'Malaysia', 1, 'Fasstek Racing Slipper Clutch & Billet Housing', '4-spring and 6-spring slipper clutch kits housed in 7075-T6 billet aluminum baskets to keep rear-wheel hop controlled on aggressive downshifts.', '{"Directory Section":"Transmission & Engine","Available Sizes / Variants":"4-spring & 6-spring slipper clutches; 7075-T6 billet clutch baskets","Origin":"Malaysia","Condition":"New"}', 7200, 1, 'New', 5, 'Yamaha Sniper 150/155 / Honda RS150', 'High', 'Verify exact bike model/year variant (4-spring & 6-spring slipper clutches; 7075-T6 billet clutch baskets) before installation.'
FROM users u, categories c, brands b, countries co
WHERE u.email = 'carlo@motoparts.ph' AND c.name = 'Engine' AND b.name = 'Fasstek Racing' AND co.name = 'Malaysia';
INSERT INTO product_images (product_id, image_url, sort_order) VALUES (last_insert_rowid(), '/uploads/seed/fasstek-slipper-clutch-63.jpg', 0);

-- #64: Fasstek Racing Camshaft & Ceramic Cylinder Kit
INSERT INTO products (seller_id, category_id, brand_id, brand_name, country_id, country_name, country_verified, name, description, specs_json, price_php, price_estimated, condition, stock, compatibility, confidence, verify_note)
SELECT u.id, c.id, b.id, 'Fasstek Racing', co.id, 'Malaysia', 1, 'Fasstek Racing Camshaft & Ceramic Cylinder Kit', 'G1 to G3 racing camshaft profiles paired with 62mm to 68mm ceramic bore kits built for high-revving manual underbone engines.', '{"Directory Section":"Transmission & Engine","Available Sizes / Variants":"G1, G2, G3 racing cams; 62mm, 63mm, 65mm, 68mm ceramic bore kits","Origin":"Malaysia","Condition":"New"}', 6500, 1, 'New', 6, 'Yamaha Sniper 150/155 / Suzuki Raider R150', 'High', 'Verify exact bike model/year variant (G1, G2, G3 racing cams; 62mm, 63mm, 65mm, 68mm ceramic bore kits) before installation.'
FROM users u, categories c, brands b, countries co
WHERE u.email = 'juan@motoparts.ph' AND c.name = 'Engine' AND b.name = 'Fasstek Racing' AND co.name = 'Malaysia';
INSERT INTO product_images (product_id, image_url, sort_order) VALUES (last_insert_rowid(), '/uploads/seed/fasstek-camshaft-cylinder-64.jpg', 0);

-- #65: YSS Suspension G-Racing & G-Sport Shock Absorber
INSERT INTO products (seller_id, category_id, brand_id, brand_name, country_id, country_name, country_verified, name, description, specs_json, price_php, price_estimated, condition, stock, compatibility, confidence, verify_note)
SELECT u.id, c.id, b.id, 'YSS Suspension', co.id, 'Thailand', 1, 'YSS Suspension G-Racing & G-Sport Shock Absorber', 'Flagship piggyback reservoir shock absorbers featuring 30-click rebound, compression, and threaded spring preload adjustment.', '{"Directory Section":"Rear Suspension","Available Sizes / Variants":"Top/bottom piggyback reservoir (30-click rebound, compression, preload)","Origin":"Thailand","Condition":"New"}', 9800, 1, 'New', 5, 'Yamaha NMAX / Aerox 155 / Honda PCX / ADV', 'High', 'Verify exact bike model/year variant (Top/bottom piggyback reservoir (30-click rebound, compression, preload)) before installation.'
FROM users u, categories c, brands b, countries co
WHERE u.email = 'marco@motoparts.ph' AND c.name = 'Suspension' AND b.name = 'YSS Suspension' AND co.name = 'Thailand';
INSERT INTO product_images (product_id, image_url, sort_order) VALUES (last_insert_rowid(), '/uploads/seed/yss-gracing-gsport-shock-65.jpg', 0);

-- #66: YSS Suspension G-Plus, G-Series & G-ZA Shocks
INSERT INTO products (seller_id, category_id, brand_id, brand_name, country_id, country_name, country_verified, name, description, specs_json, price_php, price_estimated, condition, stock, compatibility, confidence, verify_note)
SELECT u.id, c.id, b.id, 'YSS Suspension', co.id, 'Thailand', 1, 'YSS Suspension G-Plus, G-Series & G-ZA Shocks', 'Nitrogen-gas external reservoir rear shocks spanning 280mm to 345mm lengths for smooth damping over uneven city pavement.', '{"Directory Section":"Rear Suspension","Available Sizes / Variants":"Nitrogen-gas external reservoir shocks (280mm, 300mm, 305mm, 330mm, 345mm)","Origin":"Thailand","Condition":"New"}', 5900, 1, 'New', 9, 'Yamaha NMAX / Aerox / Honda Click / Beat', 'High', 'Verify exact bike model/year variant (Nitrogen-gas external reservoir shocks (280mm, 300mm, 305mm, 330mm, 345mm)) before installation.'
FROM users u, categories c, brands b, countries co
WHERE u.email = 'carlo@motoparts.ph' AND c.name = 'Suspension' AND b.name = 'YSS Suspension' AND co.name = 'Thailand';
INSERT INTO product_images (product_id, image_url, sort_order) VALUES (last_insert_rowid(), '/uploads/seed/yss-gplus-gseries-shocks-66.jpg', 0);

-- #67: YSS Suspension Top Line (MZ / RZ) & Eco Line (RE302)
INSERT INTO products (seller_id, category_id, brand_id, brand_name, country_id, country_name, country_verified, name, description, specs_json, price_php, price_estimated, condition, stock, compatibility, confidence, verify_note)
SELECT u.id, c.id, b.id, 'YSS Suspension', co.id, 'Thailand', 1, 'YSS Suspension Top Line (MZ / RZ) & Eco Line (RE302)', 'Reliable emulsion gas monoshocks and twin shocks with heavy-duty shafts engineered as direct upgrades over soft stock dampers.', '{"Directory Section":"Rear Suspension","Available Sizes / Variants":"Emulsion gas shocks (30mm/36mm/45mm piston; 12mm/14mm/16mm shaft)","Origin":"Thailand","Condition":"New"}', 3400, 1, 'New', 14, 'Yamaha Sniper / Suzuki Raider R150 / Honda Click / Mio', 'High', 'Verify exact bike model/year variant (Emulsion gas shocks (30mm/36mm/45mm piston; 12mm/14mm/16mm shaft)) before installation.'
FROM users u, categories c, brands b, countries co
WHERE u.email = 'juan@motoparts.ph' AND c.name = 'Suspension' AND b.name = 'YSS Suspension' AND co.name = 'Thailand';
INSERT INTO product_images (product_id, image_url, sort_order) VALUES (last_insert_rowid(), '/uploads/seed/yss-topline-ecoline-shocks-67.jpg', 0);

-- #68: YSS Suspension Front Fork Kit & Steering Damper
INSERT INTO products (seller_id, category_id, brand_id, brand_name, country_id, country_name, country_verified, name, description, specs_json, price_php, price_estimated, condition, stock, compatibility, confidence, verify_note)
SELECT u.id, c.id, b.id, 'YSS Suspension', co.id, 'Thailand', 1, 'YSS Suspension Front Fork Kit & Steering Damper', 'Used YSS PD fork valve kit and EG188 steering damper bundle in clean, leak-free condition for sharper front-end stability.', '{"Directory Section":"Front & Steering","Available Sizes / Variants":"PD Valves (20mm–33.5mm), fork springs; EG188 (75mm/90mm/120mm/150mm stroke)","Origin":"Thailand","Condition":"Used"}', 4800, 1, 'Used', 2, 'Universal Scooters & Underbone Front Forks', 'High', 'Verify exact bike model/year variant (PD Valves (20mm–33.5mm), fork springs; EG188 (75mm/90mm/120mm/150mm stroke)) before installation.'
FROM users u, categories c, brands b, countries co
WHERE u.email = 'marco@motoparts.ph' AND c.name = 'Suspension' AND b.name = 'YSS Suspension' AND co.name = 'Thailand';
INSERT INTO product_images (product_id, image_url, sort_order) VALUES (last_insert_rowid(), '/uploads/seed/yss-fork-kit-damper-68.jpg', 0);

-- #69: JRP Thailand Custom Flat Seat
INSERT INTO products (seller_id, category_id, brand_id, brand_name, country_id, country_name, country_verified, name, description, specs_json, price_php, price_estimated, condition, stock, compatibility, confidence, verify_note)
SELECT u.id, c.id, b.id, 'JRP Thailand, Piranha & Kamui', co.id, 'Thailand', 1, 'JRP Thailand Custom Flat Seat', 'Thai-spec slim-cut flat seat with waterproof stitched cover and firm foam base for cleaner rider posture and easier flat-footing.', '{"Directory Section":"Dress-Up & Chassis","Available Sizes / Variants":"Slim-cut waterproof stitched seats (Wave, Raider, Sniper, Click, Mio, NMAX)","Origin":"Thailand","Condition":"New"}', 1850, 1, 'New', 15, 'Honda Wave / Click / Beat / Yamaha Mio / NMAX / Sniper / Raider', 'High', 'Verify exact bike model/year variant (Slim-cut waterproof stitched seats (Wave, Raider, Sniper, Click, Mio, NMAX)) before installation.'
FROM users u, categories c, brands b, countries co
WHERE u.email = 'carlo@motoparts.ph' AND c.name = 'Body & Frame' AND b.name = 'JRP Thailand, Piranha & Kamui' AND co.name = 'Thailand';
INSERT INTO product_images (product_id, image_url, sort_order) VALUES (last_insert_rowid(), '/uploads/seed/jrp-custom-flat-seat-69.jpg', 0);

-- #70: Piranha & Kamui CNC Billet Covers & Sliders
INSERT INTO products (seller_id, category_id, brand_id, brand_name, country_id, country_name, country_verified, name, description, specs_json, price_php, price_estimated, condition, stock, compatibility, confidence, verify_note)
SELECT u.id, c.id, b.id, 'JRP Thailand, Piranha & Kamui', co.id, 'Thailand', 1, 'Piranha & Kamui CNC Billet Covers & Sliders', 'Anodized CNC billet dress-up crankcase covers, sprocket guards, oil dipsticks, and front axle crash sliders.', '{"Directory Section":"Dress-Up & Chassis","Available Sizes / Variants":"Crankcase covers, front sprocket covers, oil dipsticks, axle sliders","Origin":"Thailand","Condition":"New"}', 1250, 1, 'New', 22, 'Honda Click / Beat / Yamaha NMAX / Aerox / Sniper', 'High', 'Verify exact bike model/year variant (Crankcase covers, front sprocket covers, oil dipsticks, axle sliders) before installation.'
FROM users u, categories c, brands b, countries co
WHERE u.email = 'juan@motoparts.ph' AND c.name = 'Body & Frame' AND b.name = 'JRP Thailand, Piranha & Kamui' AND co.name = 'Thailand';
INSERT INTO product_images (product_id, image_url, sort_order) VALUES (last_insert_rowid(), '/uploads/seed/piranha-kamui-cnc-covers-70.jpg', 0);

-- #71: JRP / Kamui Titanium & Stainless Hardware
INSERT INTO products (seller_id, category_id, brand_id, brand_name, country_id, country_name, country_verified, name, description, specs_json, price_php, price_estimated, condition, stock, compatibility, confidence, verify_note)
SELECT u.id, c.id, b.id, 'JRP Thailand, Piranha & Kamui', co.id, 'Thailand', 1, 'JRP / Kamui Titanium & Stainless Hardware', 'Corrosion-resistant grade-5 titanium and stainless steel bolts, rear brake rod arms, and CNC kickstand extensions.', '{"Directory Section":"Dress-Up & Chassis","Available Sizes / Variants":"Heng/Thailand grade-5 titanium bolts, brake rod arms, kickstand extensions","Origin":"Thailand","Condition":"New"}', 950, 1, 'New', 35, 'Universal Motorcycle Bolt & Lever Trim', 'High', 'Verify exact bike model/year variant (Heng/Thailand grade-5 titanium bolts, brake rod arms, kickstand extensions) before installation.'
FROM users u, categories c, brands b, countries co
WHERE u.email = 'marco@motoparts.ph' AND c.name = 'Body & Frame' AND b.name = 'JRP Thailand, Piranha & Kamui' AND co.name = 'Thailand';
INSERT INTO product_images (product_id, image_url, sort_order) VALUES (last_insert_rowid(), '/uploads/seed/kamui-titanium-hardware-71.jpg', 0);

-- #72: BRT Juken 5+ Programmable ECU
INSERT INTO products (seller_id, category_id, brand_id, brand_name, country_id, country_name, country_verified, name, description, specs_json, price_php, price_estimated, condition, stock, compatibility, confidence, verify_note)
SELECT u.id, c.id, b.id, 'BRT (Bintang Racing Team)', co.id, 'Indonesia', 1, 'BRT Juken 5+ Programmable ECU', 'BRT Juken 5+ standalone ECU available from Basic through Pro editions with remote or laptop map tuning for modified FI bikes.', '{"Directory Section":"Electronics","Available Sizes / Variants":"Basic, Dualband, Racing Turbo, and Pro editions (with remote/laptop tuning)","Origin":"Indonesia","Condition":"New"}', 7400, 1, 'New', 8, 'Honda Click / Beat / Yamaha NMAX / Aerox / Sniper / Raider Fi', 'High', 'Verify exact bike model/year variant (Basic, Dualband, Racing Turbo, and Pro editions (with remote/laptop tuning)) before installation.'
FROM users u, categories c, brands b, countries co
WHERE u.email = 'carlo@motoparts.ph' AND c.name = 'Electrical' AND b.name = 'BRT (Bintang Racing Team)' AND co.name = 'Indonesia';
INSERT INTO product_images (product_id, image_url, sort_order) VALUES (last_insert_rowid(), '/uploads/seed/brt-juken-5-plus-ecu-72.jpg', 0);

-- #73: BRT Racing CDI & Super Ignition Coil
INSERT INTO products (seller_id, category_id, brand_id, brand_name, country_id, country_name, country_verified, name, description, specs_json, price_php, price_estimated, condition, stock, compatibility, confidence, verify_note)
SELECT u.id, c.id, b.id, 'BRT (Bintang Racing Team)', co.id, 'Indonesia', 1, 'BRT Racing CDI & Super Ignition Coil', 'Hyperband, Dualband, and 24-step programmable i-Max CDIs paired with BRT Super Coils for stronger spark timing on carbureted bikes.', '{"Directory Section":"Electronics","Available Sizes / Variants":"Hyperband, Dualband (ST/TR/RK), and i-Max 24-Step CDIs; Super Coils","Origin":"Indonesia","Condition":"New"}', 2350, 1, 'New', 13, 'Yamaha Mio Sporty / Honda XRM 125 / Suzuki Raider Carb', 'High', 'Verify exact bike model/year variant (Hyperband, Dualband (ST/TR/RK), and i-Max 24-Step CDIs; Super Coils) before installation.'
FROM users u, categories c, brands b, countries co
WHERE u.email = 'juan@motoparts.ph' AND c.name = 'Electrical' AND b.name = 'BRT (Bintang Racing Team)' AND co.name = 'Indonesia';
INSERT INTO product_images (product_id, image_url, sort_order) VALUES (last_insert_rowid(), '/uploads/seed/brt-racing-cdi-coil-73.jpg', 0);

-- #74: BRT Master Cam & Super Cylinder Block
INSERT INTO products (seller_id, category_id, brand_id, brand_name, country_id, country_name, country_verified, name, description, specs_json, price_php, price_estimated, condition, stock, compatibility, confidence, verify_note)
SELECT u.id, c.id, b.id, 'BRT (Bintang Racing Team)', co.id, 'Indonesia', 1, 'BRT Master Cam & Super Cylinder Block', 'Matched BRT Master Cam (S, T, and R series) and Super Cylinder Block kits from 58mm to 66mm for reliable street and touring power.', '{"Directory Section":"Engine & CVT","Available Sizes / Variants":"S-Series (Street), T-Series (Touring), R-Series (Race); 58mm–66mm blocks","Origin":"Indonesia","Condition":"New"}', 4950, 1, 'New', 7, 'Honda Click / Beat / Yamaha NMAX / Mio / Sniper', 'High', 'Verify exact bike model/year variant (S-Series (Street), T-Series (Touring), R-Series (Race); 58mm–66mm blocks) before installation.'
FROM users u, categories c, brands b, countries co
WHERE u.email = 'marco@motoparts.ph' AND c.name = 'Engine' AND b.name = 'BRT (Bintang Racing Team)' AND co.name = 'Indonesia';
INSERT INTO product_images (product_id, image_url, sort_order) VALUES (last_insert_rowid(), '/uploads/seed/brt-master-cam-cylinder-74.jpg', 0);

-- #75: BRT Super Valve, CVT Pulley & Belt
INSERT INTO products (seller_id, category_id, brand_id, brand_name, country_id, country_name, country_verified, name, description, specs_json, price_php, price_estimated, condition, stock, compatibility, confidence, verify_note)
SELECT u.id, c.id, b.id, 'BRT (Bintang Racing Team)', co.id, 'Indonesia', 1, 'BRT Super Valve, CVT Pulley & Belt', 'Hardened Super Valve sets alongside scooter Super Roller, CVT pulley, and reinforced Kevlar belt packages.', '{"Directory Section":"Engine & CVT","Available Sizes / Variants":"19/22mm to 25/28mm valves; Super Roller & Pulley sets; Kevlar belts","Origin":"Indonesia","Condition":"New"}', 2450, 1, 'New', 15, 'Honda Click / Beat / Yamaha Mio / NMAX / Aerox', 'High', 'Verify exact bike model/year variant (19/22mm to 25/28mm valves; Super Roller & Pulley sets; Kevlar belts) before installation.'
FROM users u, categories c, brands b, countries co
WHERE u.email = 'carlo@motoparts.ph' AND c.name = 'Engine' AND b.name = 'BRT (Bintang Racing Team)' AND co.name = 'Indonesia';
INSERT INTO product_images (product_id, image_url, sort_order) VALUES (last_insert_rowid(), '/uploads/seed/brt-super-valve-cvt-75.jpg', 0);

-- #76: TDR Racing Full CVT Upgrade Package
INSERT INTO products (seller_id, category_id, brand_id, brand_name, country_id, country_name, country_verified, name, description, specs_json, price_php, price_estimated, condition, stock, compatibility, confidence, verify_note)
SELECT u.id, c.id, b.id, 'TDR Racing', co.id, 'Indonesia', 1, 'TDR Racing Full CVT Upgrade Package', 'All-in-one TDR CVT upgrade bundle combining variator pulley, drive face, clutch shoes, springs, and roller weights for balanced scooter acceleration.', '{"Directory Section":"Drivetrain & CVT","Available Sizes / Variants":"Pulley, drive face, clutch shoe, 1000/1500/2000 RPM springs, 7g–15g rollers","Origin":"Indonesia","Condition":"New"}', 4800, 1, 'New', 10, 'Yamaha NMAX / Aerox 155 / Mio / Honda Click 125/150', 'High', 'Verify exact bike model/year variant (Pulley, drive face, clutch shoe, 1000/1500/2000 RPM springs, 7g–15g rollers) before installation.'
FROM users u, categories c, brands b, countries co
WHERE u.email = 'juan@motoparts.ph' AND c.name = 'Engine' AND b.name = 'TDR Racing' AND co.name = 'Indonesia';
INSERT INTO product_images (product_id, image_url, sort_order) VALUES (last_insert_rowid(), '/uploads/seed/tdr-full-cvt-package-76.jpg', 0);

-- #77: TDR Racing Kevlar CVT Belt & Drive Chain Set
INSERT INTO products (seller_id, category_id, brand_id, brand_name, country_id, country_name, country_verified, name, description, specs_json, price_php, price_estimated, condition, stock, compatibility, confidence, verify_note)
SELECT u.id, c.id, b.id, 'TDR Racing', co.id, 'Indonesia', 1, 'TDR Racing Kevlar CVT Belt & Drive Chain Set', 'Aramid-reinforced scooter CVT drive belts and heavy-duty gold 415/428/520 chains with matched 13T to 48T steel sprockets.', '{"Directory Section":"Drivetrain & CVT","Available Sizes / Variants":"Aramid belts; 415, 428, and 520 heavy-duty gold chains; 13T–48T sprockets","Origin":"Indonesia","Condition":"New"}', 1650, 1, 'New', 20, 'Automatic Scooters (Aramid Belt) / Manual Underbones (415/428/520 Chain)', 'High', 'Verify exact bike model/year variant (Aramid belts; 415, 428, and 520 heavy-duty gold chains; 13T–48T sprockets) before installation.'
FROM users u, categories c, brands b, countries co
WHERE u.email = 'marco@motoparts.ph' AND c.name = 'Engine' AND b.name = 'TDR Racing' AND co.name = 'Indonesia';
INSERT INTO product_images (product_id, image_url, sort_order) VALUES (last_insert_rowid(), '/uploads/seed/tdr-cvt-belt-chain-set-77.jpg', 0);

-- #78: TDR Racing Alloy Wheel Rim & Floating Rotor
INSERT INTO products (seller_id, category_id, brand_id, brand_name, country_id, country_name, country_verified, name, description, specs_json, price_php, price_estimated, condition, stock, compatibility, confidence, verify_note)
SELECT u.id, c.id, b.id, 'TDR Racing', co.id, 'Indonesia', 1, 'TDR Racing Alloy Wheel Rim & Floating Rotor', 'Pre-owned U-Shape and WM-Shape 17-inch alloy spoked wheel rims paired with a 220mm–300mm floating brake rotor in straight condition.', '{"Directory Section":"Brakes & Wheels","Available Sizes / Variants":"U-Shape & WM-Shape alloy rims (1.40×17 to 3.50×17); 220mm–300mm discs","Origin":"Indonesia","Condition":"Used"}', 3900, 1, 'Used', 2, 'Honda XRM / Wave / Suzuki Raider / Yamaha Sniper', 'High', 'Verify exact bike model/year variant (U-Shape & WM-Shape alloy rims (1.40×17 to 3.50×17); 220mm–300mm discs) before installation.'
FROM users u, categories c, brands b, countries co
WHERE u.email = 'carlo@motoparts.ph' AND c.name = 'Tires & Wheels' AND b.name = 'TDR Racing' AND co.name = 'Indonesia';
INSERT INTO product_images (product_id, image_url, sort_order) VALUES (last_insert_rowid(), '/uploads/seed/tdr-alloy-rim-rotor-78.jpg', 0);

-- #79: TDR Racing Braided Brake Line & Radiator
INSERT INTO products (seller_id, category_id, brand_id, brand_name, country_id, country_name, country_verified, name, description, specs_json, price_php, price_estimated, condition, stock, compatibility, confidence, verify_note)
SELECT u.id, c.id, b.id, 'TDR Racing', co.id, 'Indonesia', 1, 'TDR Racing Braided Brake Line & Radiator', 'Braided stainless hydraulic brake hoses (50cm to 215cm) and high-capacity aluminum radiators built to resist fade and overheating.', '{"Directory Section":"Brakes & Wheels","Available Sizes / Variants":"Black/Carbon/Silver hoses (50cm–215cm); high-capacity aluminum radiators","Origin":"Indonesia","Condition":"New"}', 2250, 1, 'New', 11, 'Universal Hydraulic Brakes / NMAX / Aerox / Sniper', 'High', 'Verify exact bike model/year variant (Black/Carbon/Silver hoses (50cm–215cm); high-capacity aluminum radiators) before installation.'
FROM users u, categories c, brands b, countries co
WHERE u.email = 'juan@motoparts.ph' AND c.name = 'Brakes' AND b.name = 'TDR Racing' AND co.name = 'Indonesia';
INSERT INTO product_images (product_id, image_url, sort_order) VALUES (last_insert_rowid(), '/uploads/seed/tdr-braided-line-radiator-79.jpg', 0);

-- #80: R9 / Pro Liner / PROSPEED Full-System Exhaust Pipe
INSERT INTO products (seller_id, category_id, brand_id, brand_name, country_id, country_name, country_verified, name, description, specs_json, price_php, price_estimated, condition, stock, compatibility, confidence, verify_note)
SELECT u.id, c.id, b.id, 'R9 Exhaust, Pro Liner & PROSPEED', co.id, 'Indonesia', 1, 'R9 / Pro Liner / PROSPEED Full-System Exhaust Pipe', 'Full-system stainless and titanium performance exhausts from R9, Pro Liner, and PROSPEED engineered for free-flowing mid-to-top power.', '{"Directory Section":"Exhaust Systems","Available Sizes / Variants":"R9 (Alpha, Mugello, H2, GP, Misano); Pro Liner (TR-1, TR-2, XR-1); PROSPEED (Black, Shark, Spider)","Origin":"Indonesia","Condition":"New"}', 6900, 1, 'New', 6, 'Yamaha NMAX / Aerox / Sniper / Suzuki Raider R150 / Honda Click', 'High', 'Verify exact bike model/year variant (R9 (Alpha, Mugello, H2, GP, Misano); Pro Liner (TR-1, TR-2, XR-1); PROSPEED (Black, Shark, Spider)) before installation.'
FROM users u, categories c, brands b, countries co
WHERE u.email = 'marco@motoparts.ph' AND c.name = 'Exhaust' AND b.name = 'R9 Exhaust, Pro Liner & PROSPEED' AND co.name = 'Indonesia';
INSERT INTO product_images (product_id, image_url, sort_order) VALUES (last_insert_rowid(), '/uploads/seed/r9-proliner-prospeed-exhaust-80.jpg', 0);

-- #81: WR3 Billet Rearset & Clip-On Handlebar
INSERT INTO products (seller_id, category_id, brand_id, brand_name, country_id, country_name, country_verified, name, description, specs_json, price_php, price_estimated, condition, stock, compatibility, confidence, verify_note)
SELECT u.id, c.id, b.id, 'WR3', co.id, 'Indonesia', 1, 'WR3 Billet Rearset & Clip-On Handlebar', '6061-T6 billet aluminum adjustable rearsets and clip-on handlebars available across 26mm to 51mm fork tube diameters.', '{"Directory Section":"CNC Hardware","Available Sizes / Variants":"6061-T6 CNC rearsets; 26mm, 31mm, 33mm, 37mm, 41mm, 45mm, 50mm, 51mm clip-ons","Origin":"Indonesia","Condition":"New"}', 5800, 1, 'New', 5, 'Manual Sport & Underbone Bikes (Sniper, Raider, R15)', 'High', 'Verify exact bike model/year variant (6061-T6 CNC rearsets; 26mm, 31mm, 33mm, 37mm, 41mm, 45mm, 50mm, 51mm clip-ons) before installation.'
FROM users u, categories c, brands b, countries co
WHERE u.email = 'carlo@motoparts.ph' AND c.name = 'Body & Frame' AND b.name = 'WR3' AND co.name = 'Indonesia';
INSERT INTO product_images (product_id, image_url, sort_order) VALUES (last_insert_rowid(), '/uploads/seed/wr3-rearset-clipon-81.jpg', 0);

-- #82: WR3 Caliper Bracket, Slider & Sprocket
INSERT INTO products (seller_id, category_id, brand_id, brand_name, country_id, country_name, country_verified, name, description, specs_json, price_php, price_estimated, condition, stock, compatibility, confidence, verify_note)
SELECT u.id, c.id, b.id, 'WR3', co.id, 'Indonesia', 1, 'WR3 Caliper Bracket, Slider & Sprocket', 'CNC caliper mounting brackets for Brembo and Frando upgrades alongside frame/axle sliders and lightweight rear sprockets.', '{"Directory Section":"CNC Hardware","Available Sizes / Variants":"Brembo/Frando axial/radial brackets; frame/axle sliders; 415/428/520 sprockets","Origin":"Indonesia","Condition":"New"}', 1850, 1, 'New', 14, 'Yamaha NMAX / Sniper / Suzuki Raider R150 / Honda RS150', 'High', 'Verify exact bike model/year variant (Brembo/Frando axial/radial brackets; frame/axle sliders; 415/428/520 sprockets) before installation.'
FROM users u, categories c, brands b, countries co
WHERE u.email = 'juan@motoparts.ph' AND c.name = 'Brakes' AND b.name = 'WR3' AND co.name = 'Indonesia';
INSERT INTO product_images (product_id, image_url, sort_order) VALUES (last_insert_rowid(), '/uploads/seed/wr3-caliper-bracket-slider-82.jpg', 0);

-- #83: RS8 (Racing Spec 8) Racing Pulley Set & CNC Clutch Bell
INSERT INTO products (seller_id, category_id, brand_id, brand_name, country_id, country_name, country_verified, name, description, specs_json, price_php, price_estimated, condition, stock, compatibility, confidence, verify_note)
SELECT u.id, c.id, b.id, 'RS8 (Racing Spec 8)', co.id, 'Philippines', 1, 'RS8 (Racing Spec 8) Racing Pulley Set & CNC Clutch Bell', 'Local race-tested 13.5°/13.8° CVT pulley set paired with knurled ventilated clutch bells tailored for Philippine commuter scooters.', '{"Directory Section":"CVT & Scooter","Available Sizes / Variants":"13.5°/13.8° pulley faces; knurled/ventilated bells (Click, Mio, NMAX, Aerox, ADV)","Origin":"Philippines","Condition":"New"}', 2150, 1, 'New', 18, 'Honda Click / Beat / ADV / Yamaha Mio / NMAX / Aerox', 'High', 'Verify exact bike model/year variant (13.5°/13.8° pulley faces; knurled/ventilated bells (Click, Mio, NMAX, Aerox, ADV)) before installation.'
FROM users u, categories c, brands b, countries co
WHERE u.email = 'marco@motoparts.ph' AND c.name = 'Engine' AND b.name = 'RS8 (Racing Spec 8)' AND co.name = 'Philippines';
INSERT INTO product_images (product_id, image_url, sort_order) VALUES (last_insert_rowid(), '/uploads/seed/rs8-pulley-clutch-bell-83.jpg', 0);

-- #84: RS8 (Racing Spec 8) Torque Drive, Springs & Flyballs
INSERT INTO products (seller_id, category_id, brand_id, brand_name, country_id, country_name, country_verified, name, description, specs_json, price_php, price_estimated, condition, stock, compatibility, confidence, verify_note)
SELECT u.id, c.id, b.id, 'RS8 (Racing Spec 8)', co.id, 'Philippines', 1, 'RS8 (Racing Spec 8) Torque Drive, Springs & Flyballs', 'Six-groove rear torque drive paired with 1000–1500 RPM center springs and 7g–15g roller weights for responsive city overtaking.', '{"Directory Section":"CVT & Scooter","Available Sizes / Variants":"6-groove torque drives; 1000/1200/1500 RPM springs; 7g–15g flyballs","Origin":"Philippines","Condition":"New"}', 1850, 1, 'New', 20, 'Honda Click 125/150 / Yamaha Mio / NMAX / Aerox', 'High', 'Verify exact bike model/year variant (6-groove torque drives; 1000/1200/1500 RPM springs; 7g–15g flyballs) before installation.'
FROM users u, categories c, brands b, countries co
WHERE u.email = 'carlo@motoparts.ph' AND c.name = 'Engine' AND b.name = 'RS8 (Racing Spec 8)' AND co.name = 'Philippines';
INSERT INTO product_images (product_id, image_url, sort_order) VALUES (last_insert_rowid(), '/uploads/seed/rs8-torque-drive-springs-84.jpg', 0);

-- #85: RS8 (Racing Spec 8) Kevlar CVT Drive Belt
INSERT INTO products (seller_id, category_id, brand_id, brand_name, country_id, country_name, country_verified, name, description, specs_json, price_php, price_estimated, condition, stock, compatibility, confidence, verify_note)
SELECT u.id, c.id, b.id, 'RS8 (Racing Spec 8)', co.id, 'Philippines', 1, 'RS8 (Racing Spec 8) Kevlar CVT Drive Belt', 'OEM-dimension reinforced Kevlar scooter drive belt designed to resist stretching and cracking in hot Manila stop-and-go commutes.', '{"Directory Section":"CVT & Scooter","Available Sizes / Variants":"OEM-length reinforced belts (Click 125/150/160, Mio i125/Sporty, NMAX, Aerox)","Origin":"Philippines","Condition":"New"}', 890, 1, 'New', 28, 'Honda Click 125/150/160 / Yamaha Mio i125/Sporty / NMAX / Aerox', 'High', 'Verify exact bike model/year variant (OEM-length reinforced belts (Click 125/150/160, Mio i125/Sporty, NMAX, Aerox)) before installation.'
FROM users u, categories c, brands b, countries co
WHERE u.email = 'juan@motoparts.ph' AND c.name = 'Engine' AND b.name = 'RS8 (Racing Spec 8)' AND co.name = 'Philippines';
INSERT INTO product_images (product_id, image_url, sort_order) VALUES (last_insert_rowid(), '/uploads/seed/rs8-kevlar-cvt-belt-85.jpg', 0);

-- #86: RS8 (Racing Spec 8) Manual Timing Chain Tensioner & Cams
INSERT INTO products (seller_id, category_id, brand_id, brand_name, country_id, country_name, country_verified, name, description, specs_json, price_php, price_estimated, condition, stock, compatibility, confidence, verify_note)
SELECT u.id, c.id, b.id, 'RS8 (Racing Spec 8)', co.id, 'Philippines', 1, 'RS8 (Racing Spec 8) Manual Timing Chain Tensioner & Cams', 'Pre-owned billet manual timing chain tensioner, Stage 1/2/3 cams, and valve springs checked clean for engine refresh builds.', '{"Directory Section":"Engine & Chassis","Available Sizes / Variants":"Billet tensioners; Stage 1/2/3 cams; valve springs; 305mm/330mm rear shocks","Origin":"Philippines","Condition":"Used"}', 1450, 1, 'Used', 3, 'Honda Click / Beat / Yamaha Mio / NMAX / Raider', 'High', 'Verify exact bike model/year variant (Billet tensioners; Stage 1/2/3 cams; valve springs; 305mm/330mm rear shocks) before installation.'
FROM users u, categories c, brands b, countries co
WHERE u.email = 'marco@motoparts.ph' AND c.name = 'Engine' AND b.name = 'RS8 (Racing Spec 8)' AND co.name = 'Philippines';
INSERT INTO product_images (product_id, image_url, sort_order) VALUES (last_insert_rowid(), '/uploads/seed/rs8-tensioner-cams-86.jpg', 0);

-- #87: Sun Racing CVT Kit (Version 1 & Version 2)
INSERT INTO products (seller_id, category_id, brand_id, brand_name, country_id, country_name, country_verified, name, description, specs_json, price_php, price_estimated, condition, stock, compatibility, confidence, verify_note)
SELECT u.id, c.id, b.id, 'Sun Racing', co.id, 'Philippines', 1, 'Sun Racing CVT Kit (Version 1 & Version 2)', 'Complete Sun Racing V1 and V2 CVT package bundling variator pulley, drive face, regrooved bell, 1000 RPM springs, and flyballs.', '{"Directory Section":"CVT & Drivetrain","Available Sizes / Variants":"Complete pulley, drive face, regrooved bell, 1000 RPM springs, and roller set","Origin":"Philippines","Condition":"New"}', 3250, 1, 'New', 15, 'Honda Click / Beat / Yamaha Mio / NMAX / Aerox', 'High', 'Verify exact bike model/year variant (Complete pulley, drive face, regrooved bell, 1000 RPM springs, and roller set) before installation.'
FROM users u, categories c, brands b, countries co
WHERE u.email = 'carlo@motoparts.ph' AND c.name = 'Engine' AND b.name = 'Sun Racing' AND co.name = 'Philippines';
INSERT INTO product_images (product_id, image_url, sort_order) VALUES (last_insert_rowid(), '/uploads/seed/sun-racing-cvt-kit-87.jpg', 0);

-- #88: Sun Racing Lightened Drive Face & Torque Drive
INSERT INTO products (seller_id, category_id, brand_id, brand_name, country_id, country_name, country_verified, name, description, specs_json, price_php, price_estimated, condition, stock, compatibility, confidence, verify_note)
SELECT u.id, c.id, b.id, 'Sun Racing', co.id, 'Philippines', 1, 'Sun Racing Lightened Drive Face & Torque Drive', 'CNC-lightened CVT drive face and forged high-angle rear torque drive assembly built for crisp mid-range acceleration.', '{"Directory Section":"CVT & Drivetrain","Available Sizes / Variants":"CNC-machined drive faces; forged high-angle torque drive assemblies","Origin":"Philippines","Condition":"New"}', 1950, 1, 'New', 12, 'Honda Click / Yamaha Mio / NMAX / Aerox', 'High', 'Verify exact bike model/year variant (CNC-machined drive faces; forged high-angle torque drive assemblies) before installation.'
FROM users u, categories c, brands b, countries co
WHERE u.email = 'juan@motoparts.ph' AND c.name = 'Engine' AND b.name = 'Sun Racing' AND co.name = 'Philippines';
INSERT INTO product_images (product_id, image_url, sort_order) VALUES (last_insert_rowid(), '/uploads/seed/sun-lightened-drive-face-88.jpg', 0);

-- #89: Sun Racing Heavy-Duty Clutch Assembly & Gears
INSERT INTO products (seller_id, category_id, brand_id, brand_name, country_id, country_name, country_verified, name, description, specs_json, price_php, price_estimated, condition, stock, compatibility, confidence, verify_note)
SELECT u.id, c.id, b.id, 'Sun Racing', co.id, 'Philippines', 1, 'Sun Racing Heavy-Duty Clutch Assembly & Gears', 'High-bite scooter clutch shoe set paired with 1000–2000 RPM springs and optional 14/40T to 16/38T final drive gear ratios.', '{"Directory Section":"CVT & Drivetrain","Available Sizes / Variants":"High-bite clutch shoe sets; 1000/1500/2000 RPM springs; 14/40T–16/38T gears","Origin":"Philippines","Condition":"New"}', 2150, 1, 'New', 10, 'Honda Click / Beat / Yamaha Mio / NMAX', 'High', 'Verify exact bike model/year variant (High-bite clutch shoe sets; 1000/1500/2000 RPM springs; 14/40T–16/38T gears) before installation.'
FROM users u, categories c, brands b, countries co
WHERE u.email = 'marco@motoparts.ph' AND c.name = 'Engine' AND b.name = 'Sun Racing' AND co.name = 'Philippines';
INSERT INTO product_images (product_id, image_url, sort_order) VALUES (last_insert_rowid(), '/uploads/seed/sun-clutch-assembly-gears-89.jpg', 0);

-- #90: Mutarru Budget CVT Set, Alloy Rims & Shocks
INSERT INTO products (seller_id, category_id, brand_id, brand_name, country_id, country_name, country_verified, name, description, specs_json, price_php, price_estimated, condition, stock, compatibility, confidence, verify_note)
SELECT u.id, c.id, b.id, 'Mutarru & Makoto', co.id, 'Philippines', 1, 'Mutarru Budget CVT Set, Alloy Rims & Shocks', 'Budget-friendly Mutarru daily scooter CVT sets, 17-inch alloy rims, and 280mm–340mm rear shock replacements built for everyday riders.', '{"Directory Section":"Mutarru (Aftermarket)","Available Sizes / Variants":"Daily scooter CVT sets; 1.40–2.50×17 alloy rims; 280mm–340mm rear shocks","Origin":"Philippines","Condition":"New"}', 1750, 1, 'New', 22, 'Daily Commuter Scooters & Underbones (Click, Mio, Beat, Wave, XRM)', 'High', 'Verify exact bike model/year variant (Daily scooter CVT sets; 1.40–2.50×17 alloy rims; 280mm–340mm rear shocks) before installation.'
FROM users u, categories c, brands b, countries co
WHERE u.email = 'carlo@motoparts.ph' AND c.name = 'Engine' AND b.name = 'Mutarru & Makoto' AND co.name = 'Philippines';
INSERT INTO product_images (product_id, image_url, sort_order) VALUES (last_insert_rowid(), '/uploads/seed/mutarru-cvt-rims-shocks-90.jpg', 0);

-- #91: Mutarru Controls, Crash Guards & Bodywork
INSERT INTO products (seller_id, category_id, brand_id, brand_name, country_id, country_name, country_verified, name, description, specs_json, price_php, price_estimated, condition, stock, compatibility, confidence, verify_note)
SELECT u.id, c.id, b.id, 'Mutarru & Makoto', co.id, 'Philippines', 1, 'Mutarru Controls, Crash Guards & Bodywork', 'Lightly used commuter crash guards, side mirrors, CNC levers, and replacement fairing panels in clean bolt-on condition.', '{"Directory Section":"Mutarru (Aftermarket)","Available Sizes / Variants":"Side mirrors, CNC levers, tubular crash guards, replacement body fairings","Origin":"Philippines","Condition":"Used"}', 1250, 1, 'Used', 4, 'Universal Commuters / Honda Click / TMX / Yamaha Mio', 'High', 'Verify exact bike model/year variant (Side mirrors, CNC levers, tubular crash guards, replacement body fairings) before installation.'
FROM users u, categories c, brands b, countries co
WHERE u.email = 'juan@motoparts.ph' AND c.name = 'Body & Frame' AND b.name = 'Mutarru & Makoto' AND co.name = 'Philippines';
INSERT INTO product_images (product_id, image_url, sort_order) VALUES (last_insert_rowid(), '/uploads/seed/mutarru-controls-bodywork-91.jpg', 0);

-- #92: Makoto OEM-Spec Brake Shoes, Pads & Cables
INSERT INTO products (seller_id, category_id, brand_id, brand_name, country_id, country_name, country_verified, name, description, specs_json, price_php, price_estimated, condition, stock, compatibility, confidence, verify_note)
SELECT u.id, c.id, b.id, 'Mutarru & Makoto', co.id, 'Philippines', 1, 'Makoto OEM-Spec Brake Shoes, Pads & Cables', 'Factory-spec OEM replacement drum brake shoes, front disc pads, and control cables for routine commuter motorcycle maintenance.', '{"Directory Section":"Makoto (OEM Spec)","Available Sizes / Variants":"Factory-dimension drum shoes, disc pads, throttle/clutch/speedo cables","Origin":"Philippines","Condition":"New"}', 420, 1, 'New', 40, 'Honda XRM / TMX / Click / Beat / Yamaha Mio / Suzuki Smash', 'High', 'Verify exact bike model/year variant (Factory-dimension drum shoes, disc pads, throttle/clutch/speedo cables) before installation.'
FROM users u, categories c, brands b, countries co
WHERE u.email = 'marco@motoparts.ph' AND c.name = 'Brakes' AND b.name = 'Mutarru & Makoto' AND co.name = 'Philippines';
INSERT INTO product_images (product_id, image_url, sort_order) VALUES (last_insert_rowid(), '/uploads/seed/makoto-brake-shoes-cables-92.jpg', 0);

-- #93: Makoto Stator Coil, Rectifier, Battery & Chains
INSERT INTO products (seller_id, category_id, brand_id, brand_name, country_id, country_name, country_verified, name, description, specs_json, price_php, price_estimated, condition, stock, compatibility, confidence, verify_note)
SELECT u.id, c.id, b.id, 'Mutarru & Makoto', co.id, 'Philippines', 1, 'Makoto Stator Coil, Rectifier, Battery & Chains', 'OEM-dimension stator coils, regulator rectifiers, 12V gel/MF batteries, and 428H chain & sprocket maintenance parts.', '{"Directory Section":"Makoto (OEM Spec)","Available Sizes / Variants":"OEM electrical charging parts; 12V gel/MF batteries; 428H chain & sprocket sets","Origin":"Philippines","Condition":"New"}', 1150, 1, 'New', 26, 'Honda XRM / TMX / Kawasaki Barako / Rusi / Yamaha Mio', 'High', 'Verify exact bike model/year variant (OEM electrical charging parts; 12V gel/MF batteries; 428H chain & sprocket sets) before installation.'
FROM users u, categories c, brands b, countries co
WHERE u.email = 'carlo@motoparts.ph' AND c.name = 'Electrical' AND b.name = 'Mutarru & Makoto' AND co.name = 'Philippines';
INSERT INTO product_images (product_id, image_url, sort_order) VALUES (last_insert_rowid(), '/uploads/seed/makoto-stator-battery-chains-93.jpg', 0);
