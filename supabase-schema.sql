-- ============================================================
-- TORIQ DIGITAL STORE - DATABASE SCHEMA (SUPABASE / POSTGRESQL)
-- ============================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. CATEGORIES TABLE
CREATE TABLE IF NOT EXISTS categories (
  id VARCHAR(50) PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  slug VARCHAR(100) UNIQUE NOT NULL,
  description TEXT,
  icon VARCHAR(50),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. PRODUCTS TABLE
CREATE TABLE IF NOT EXISTS products (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title VARCHAR(255) NOT NULL,
  slug VARCHAR(255) UNIQUE NOT NULL,
  category_id VARCHAR(50) REFERENCES categories(id) ON DELETE SET NULL,
  badge VARCHAR(50),
  short_description TEXT NOT NULL,
  full_description TEXT NOT NULL,
  price NUMERIC(12, 2) NOT NULL,
  promo_price NUMERIC(12, 2),
  discount_percentage INT,
  rating NUMERIC(3, 2) DEFAULT 5.0,
  sold_count INT DEFAULT 0,
  thumbnail TEXT NOT NULL,
  gallery TEXT[] DEFAULT '{}',
  benefits TEXT[] DEFAULT '{}',
  features TEXT[] DEFAULT '{}',
  package_content TEXT[] DEFAULT '{}',
  specifications JSONB DEFAULT '{}',
  delivery_method VARCHAR(50) NOT NULL DEFAULT 'zip',
  download_url TEXT NOT NULL,
  demo_url TEXT,
  status VARCHAR(20) DEFAULT 'published' CHECK (status IN ('published', 'draft', 'archived')),
  seo_title VARCHAR(255),
  seo_description TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_products_category ON products(category_id);
CREATE INDEX IF NOT EXISTS idx_products_status ON products(status);
CREATE INDEX IF NOT EXISTS idx_products_slug ON products(slug);

-- 3. COUPONS TABLE
CREATE TABLE IF NOT EXISTS coupons (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  code VARCHAR(50) UNIQUE NOT NULL,
  discount_percent INT,
  discount_nominal NUMERIC(12, 2),
  min_purchase NUMERIC(12, 2) DEFAULT 0,
  is_active BOOLEAN DEFAULT TRUE,
  valid_until DATE NOT NULL,
  usage_count INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_coupons_code ON coupons(code);

-- 4. ORDERS TABLE
CREATE TABLE IF NOT EXISTS orders (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  order_number VARCHAR(50) UNIQUE NOT NULL,
  customer_name VARCHAR(150) NOT NULL,
  customer_email VARCHAR(150) NOT NULL,
  customer_whatsapp VARCHAR(50) NOT NULL,
  notes TEXT,
  subtotal NUMERIC(12, 2) NOT NULL,
  discount_amount NUMERIC(12, 2) DEFAULT 0,
  coupon_code VARCHAR(50),
  total_amount NUMERIC(12, 2) NOT NULL,
  payment_method VARCHAR(50) NOT NULL,
  payment_status VARCHAR(20) DEFAULT 'pending' CHECK (payment_status IN ('pending', 'paid', 'failed', 'expired', 'cancelled')),
  qris_payload TEXT,
  va_number VARCHAR(50),
  paid_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_orders_order_number ON orders(order_number);
CREATE INDEX IF NOT EXISTS idx_orders_customer_email ON orders(customer_email);
CREATE INDEX IF NOT EXISTS idx_orders_customer_whatsapp ON orders(customer_whatsapp);
CREATE INDEX IF NOT EXISTS idx_orders_payment_status ON orders(payment_status);

-- 5. ORDER ITEMS TABLE
CREATE TABLE IF NOT EXISTS order_items (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  order_id UUID REFERENCES orders(id) ON DELETE CASCADE,
  product_id UUID REFERENCES products(id) ON DELETE RESTRICT,
  product_title VARCHAR(255) NOT NULL,
  price NUMERIC(12, 2) NOT NULL,
  download_url TEXT NOT NULL,
  delivery_method VARCHAR(50) NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_order_items_order_id ON order_items(order_id);

-- 6. REVIEWS TABLE
CREATE TABLE IF NOT EXISTS reviews (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  product_id UUID REFERENCES products(id) ON DELETE CASCADE,
  author_name VARCHAR(150) NOT NULL,
  role VARCHAR(150),
  rating INT CHECK (rating >= 1 AND rating <= 5),
  comment TEXT NOT NULL,
  is_approved BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- SEED INITIAL CATEGORIES
INSERT INTO categories (id, name, slug, description, icon) VALUES
  ('website', 'Website', 'website', 'Source code & template website siap pakai untuk sekolah, UMKM, dan profil lembaga.', 'Globe'),
  ('game-edukasi', 'Game Edukasi', 'game-edukasi', 'Game pembelajaran HTML5 interaktif anak usia dini, PAUD/TK, dan siswa sekolah.', 'Gamepad2'),
  ('canva', 'Template Canva', 'canva', 'Desain media ajar guru, LKPD, modul pembelajaran, dan feed Instagram siap edit.', 'Palette'),
  ('powerpoint', 'Template PowerPoint', 'powerpoint', 'Slide presentasi profesional untuk sidang skripsi, pitching bisnis, dan materi ajar.', 'BarChart3')
ON CONFLICT (id) DO NOTHING;
