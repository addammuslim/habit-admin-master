-- ============================================================================
-- AuraMaster POS, Orders, Customers & Loyalty SQL Schema (phpMyAdmin / MySQL)
-- Import file ini ke database `master-admin` di phpMyAdmin.
-- Catatan: Tabel `products` diasumsikan sudah ada dari modul Manajemen Produk.
-- ============================================================================

SET NAMES utf8mb4;

-- 1. Tabel Customers & Loyalty Members
CREATE TABLE IF NOT EXISTS `commerce_customers` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `customer_ref` VARCHAR(64) NOT NULL,
  `name` VARCHAR(150) NOT NULL,
  `email` VARCHAR(150) NOT NULL DEFAULT '',
  `phone` VARCHAR(50) NOT NULL DEFAULT '',
  `avatar` VARCHAR(255) NOT NULL DEFAULT 'assets/images/admin_avatar.jpg',
  `tier` VARCHAR(40) NOT NULL DEFAULT 'Bronze',
  `loyalty_points` INT NOT NULL DEFAULT 0,
  `stamps_count` INT NOT NULL DEFAULT 0,
  `last_stamp_date` DATE NULL,
  `orders_count` INT NOT NULL DEFAULT 0,
  `total_spending` DECIMAL(15,2) NOT NULL DEFAULT 0.00,
  `last_order_date` DATE NULL,
  `join_date` DATE NULL,
  `birth_date` DATE NULL,
  `status` VARCHAR(30) NOT NULL DEFAULT 'Active',
  `address` TEXT NULL,
  `notes` TEXT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uniq_customer_ref` (`customer_ref`),
  KEY `idx_customer_phone` (`phone`),
  KEY `idx_customer_tier` (`tier`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 2. Tabel Loyalty Tiers
CREATE TABLE IF NOT EXISTS `loyalty_tiers` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `name` VARCHAR(40) NOT NULL,
  `min_points` INT NOT NULL DEFAULT 0,
  `multiplier` DECIMAL(4,2) NOT NULL DEFAULT 1.00,
  `badge_color` VARCHAR(80) NOT NULL DEFAULT 'text-slate-600',
  `badge_bg` VARCHAR(80) NOT NULL DEFAULT 'bg-slate-500/15',
  `perks` VARCHAR(255) NOT NULL DEFAULT '',
  `sort_order` INT NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uniq_tier_name` (`name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 3. Tabel Loyalty Rewards
CREATE TABLE IF NOT EXISTS `loyalty_rewards` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `reward_ref` VARCHAR(64) NOT NULL,
  `title` VARCHAR(150) NOT NULL,
  `cost_points` INT NOT NULL DEFAULT 100,
  `reward_type` VARCHAR(40) NOT NULL DEFAULT 'discount',
  `reward_value` DECIMAL(15,2) NOT NULL DEFAULT 0.00,
  `stock` INT NOT NULL DEFAULT 100,
  `status` VARCHAR(30) NOT NULL DEFAULT 'Active',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uniq_reward_ref` (`reward_ref`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 4. Tabel Riwayat Stamp Loyalty V2 (Key unik per member per hari: 1 hari max 1 stempel)
CREATE TABLE IF NOT EXISTS `loyalty_stamp_history` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `customer_ref` VARCHAR(64) NOT NULL,
  `order_number` VARCHAR(64) NOT NULL,
  `slot_number` INT NOT NULL DEFAULT 1,
  `cycle_number` INT NOT NULL DEFAULT 1,
  `stamp_date` DATE NOT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uniq_customer_stamp_day` (`customer_ref`, `stamp_date`),
  KEY `idx_stamp_customer` (`customer_ref`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 4b. Tabel Pengaturan & Hadiah Milestone Loyalty Stamp V2
CREATE TABLE IF NOT EXISTS `loyalty_v2_settings` (
  `id` TINYINT UNSIGNED NOT NULL PRIMARY KEY,
  `card_title` VARCHAR(150) NOT NULL DEFAULT 'Loyalty Stamp Calendar',
  `total_slots` INT NOT NULL DEFAULT 30,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `loyalty_v2_milestones` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `slot_number` INT NOT NULL,
  `reward` VARCHAR(200) NOT NULL,
  `note` VARCHAR(255) NOT NULL DEFAULT '',
  `image` MEDIUMTEXT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uniq_milestone_slot` (`slot_number`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `loyalty_milestone_claims` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `customer_ref` VARCHAR(64) NOT NULL,
  `slot_number` INT NOT NULL,
  `order_number` VARCHAR(64) NOT NULL DEFAULT '',
  `claimed_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uniq_customer_slot_claim` (`customer_ref`, `slot_number`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 5. Tabel Orders (POS & Omnichannel)
CREATE TABLE IF NOT EXISTS `commerce_orders` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `order_ref` VARCHAR(64) NOT NULL,
  `order_number` VARCHAR(64) NOT NULL,
  `customer_ref` VARCHAR(64) NULL,
  `customer_name` VARCHAR(150) NOT NULL DEFAULT 'Walk-in Customer',
  `customer_email` VARCHAR(150) NOT NULL DEFAULT '',
  `customer_phone` VARCHAR(50) NOT NULL DEFAULT '',
  `order_type` VARCHAR(40) NOT NULL DEFAULT 'pos',
  `table_number` VARCHAR(40) NOT NULL DEFAULT '',
  `payment_method` VARCHAR(80) NOT NULL DEFAULT 'Tunai',
  `payment_status` VARCHAR(30) NOT NULL DEFAULT 'Paid',
  `order_status` VARCHAR(30) NOT NULL DEFAULT 'Completed',
  `subtotal` DECIMAL(15,2) NOT NULL DEFAULT 0.00,
  `discount` DECIMAL(15,2) NOT NULL DEFAULT 0.00,
  `tax` DECIMAL(15,2) NOT NULL DEFAULT 0.00,
  `grand_total` DECIMAL(15,2) NOT NULL DEFAULT 0.00,
  `cash_received` DECIMAL(15,2) NOT NULL DEFAULT 0.00,
  `change_amount` DECIMAL(15,2) NOT NULL DEFAULT 0.00,
  `points_earned` INT NOT NULL DEFAULT 0,
  `points_redeemed` INT NOT NULL DEFAULT 0,
  `promo_code` VARCHAR(64) NOT NULL DEFAULT '',
  `items_json` LONGTEXT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uniq_order_ref` (`order_ref`),
  KEY `idx_order_number` (`order_number`),
  KEY `idx_order_customer` (`customer_ref`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 6. Tabel Detail Item Order (Relasi ke `commerce_orders` & `products`)
CREATE TABLE IF NOT EXISTS `commerce_order_items` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `order_id` INT UNSIGNED NOT NULL,
  `order_ref` VARCHAR(64) NOT NULL,
  `product_id` INT UNSIGNED NULL,
  `sku` VARCHAR(80) NOT NULL DEFAULT '',
  `product_name` VARCHAR(200) NOT NULL,
  `price` DECIMAL(15,2) NOT NULL DEFAULT 0.00,
  `quantity` INT NOT NULL DEFAULT 1,
  `subtotal` DECIMAL(15,2) NOT NULL DEFAULT 0.00,
  `notes` VARCHAR(255) NOT NULL DEFAULT '',
  PRIMARY KEY (`id`),
  KEY `idx_oi_order` (`order_id`),
  KEY `idx_oi_product` (`product_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 7. Tabel POS Held Bills (Bill Pending Kasir)
CREATE TABLE IF NOT EXISTS `pos_held_orders` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `hold_ref` VARCHAR(64) NOT NULL,
  `order_number` VARCHAR(64) NOT NULL,
  `customer_ref` VARCHAR(64) NULL,
  `customer_name` VARCHAR(150) NOT NULL DEFAULT 'Pelanggan Umum',
  `customer_phone` VARCHAR(50) NOT NULL DEFAULT '',
  `order_type` VARCHAR(40) NOT NULL DEFAULT 'dine-in',
  `table_number` VARCHAR(40) NOT NULL DEFAULT '',
  `subtotal` DECIMAL(15,2) NOT NULL DEFAULT 0.00,
  `discount` DECIMAL(15,2) NOT NULL DEFAULT 0.00,
  `tax` DECIMAL(15,2) NOT NULL DEFAULT 0.00,
  `total` DECIMAL(15,2) NOT NULL DEFAULT 0.00,
  `items_json` LONGTEXT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uniq_hold_ref` (`hold_ref`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 8. Tabel Promotions & Coupons
CREATE TABLE IF NOT EXISTS `commerce_promotions` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `promo_ref` VARCHAR(64) NOT NULL,
  `code` VARCHAR(64) NOT NULL,
  `promo_type` VARCHAR(40) NOT NULL DEFAULT 'Percentage',
  `promo_value` DECIMAL(15,2) NOT NULL DEFAULT 0.00,
  `min_spend` DECIMAL(15,2) NOT NULL DEFAULT 0.00,
  `usage_count` INT NOT NULL DEFAULT 0,
  `usage_limit` INT NOT NULL DEFAULT 500,
  `start_date` DATE NULL,
  `end_date` DATE NULL,
  `status` VARCHAR(30) NOT NULL DEFAULT 'Active',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uniq_promo_ref` (`promo_ref`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 9. Tabel Operational Expenses
CREATE TABLE IF NOT EXISTS `commerce_expenses` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `expense_ref` VARCHAR(64) NOT NULL,
  `name` VARCHAR(200) NOT NULL,
  `category` VARCHAR(80) NOT NULL DEFAULT 'Operational',
  `amount` DECIMAL(15,2) NOT NULL DEFAULT 0.00,
  `expense_date` DATE NOT NULL,
  `notes` TEXT NULL,
  `status` VARCHAR(30) NOT NULL DEFAULT 'Approved',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uniq_expense_ref` (`expense_ref`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================================================
-- DATA AWAL (SEED) LOYALTY TIERS, REWARDS & SAMPLE CUSTOMERS
-- ============================================================================

INSERT IGNORE INTO `loyalty_tiers` (`name`, `min_points`, `multiplier`, `badge_color`, `badge_bg`, `perks`, `sort_order`) VALUES
('Bronze', 0, 1.00, 'text-amber-700', 'bg-amber-700/15', '1x Poin setiap transaksi POS', 1),
('Silver', 500, 1.25, 'text-slate-600', 'bg-slate-500/15', '1.25x Poin + Diskon Ulang Tahun 10%', 2),
('Gold', 1000, 1.50, 'text-amber-600', 'bg-amber-500/15', '1.5x Poin + Gratis Ongkir Reguler', 3),
('Platinum', 1500, 2.00, 'text-violet-600', 'bg-violet-500/15', '2x Poin + Priority VIP & Gift Eksklusif', 4);

INSERT IGNORE INTO `loyalty_rewards` (`reward_ref`, `title`, `cost_points`, `reward_type`, `reward_value`, `stock`, `status`) VALUES
('rew-01', 'Voucher Diskon Rp 25.000', 250, 'discount', 25000.00, 100, 'Active'),
('rew-02', 'Voucher Diskon Rp 75.000', 700, 'discount', 75000.00, 50, 'Active'),
('rew-03', 'Gratis Ongkir Instan', 150, 'shipping', 20000.00, 200, 'Active');

INSERT IGNORE INTO `commerce_customers` (`customer_ref`, `name`, `email`, `phone`, `tier`, `loyalty_points`, `stamps_count`, `orders_count`, `total_spending`, `last_order_date`, `join_date`, `status`) VALUES
('cust-01', 'Jessica Tanuwijaya', 'jess.tanu@gmail.com', '+62 811-9283-0011', 'Platinum', 1690, 16, 16, 16450000.00, '2026-10-02', '2025-11-10', 'Active'),
('cust-02', 'Dewi Lestari', 'dewi.lestari@outlook.com', '+62 818-4729-1100', 'Gold', 1224, 12, 12, 6120000.00, '2026-10-02', '2025-12-05', 'Active'),
('cust-03', 'Siti Rahmawati', 'siti.rahmawati@gmail.com', '+62 812-3456-7890', 'Gold', 778, 8, 8, 5290000.00, '2026-10-02', '2026-02-14', 'Active');

INSERT IGNORE INTO `loyalty_v2_settings` (`id`, `card_title`, `total_slots`) VALUES
(1, 'Loyalty Stamp Calendar (30 Kotak)', 30);

INSERT IGNORE INTO `loyalty_v2_milestones` (`slot_number`, `reward`, `note`, `image`) VALUES
(5, 'Diskon Rp 15.000', 'Potongan langsung saat checkout order ke-5', 'assets/images/skincare_serum.jpg'),
(10, 'Gratis 1 Gelas Es Kopi Susu', 'Klaim gratis di kasir POS atau dine-in', 'assets/images/artisan_coffee.jpg'),
(15, 'Gratis 1 Porsi Kentang Goreng', 'Berlaku untuk dine-in & take-away', 'assets/images/artisan_coffee.jpg'),
(20, 'Diskon 25% All Menu', 'Maksimal potongan Rp 75.000', 'assets/images/fashion_jacket.jpg'),
(25, 'Gratis 1 Merchandise Tumbler', 'Ambil langsung di outlet kasir', 'assets/images/skincare_serum.jpg'),
(30, 'Gratis 1 Paket Skincare / Menu Utama', 'Grand Milestone Reward (Penuh 30 Kotak)', 'assets/images/skincare_serum.jpg');
