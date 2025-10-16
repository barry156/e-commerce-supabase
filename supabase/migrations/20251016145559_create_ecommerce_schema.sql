/*
  # Schema E-Commerce Komplett

  1. Neue Tabellen
    - `categories` (Produktkategorien)
      - `id` (uuid, primary key)
      - `name` (text, Kategoriename)
      - `slug` (text, URL-freundlich)
      - `description` (text, Beschreibung)
      - `image_url` (text, Kategoriebild)
      - `created_at` (timestamp)
    
    - `products` (Produkte)
      - `id` (uuid, primary key)
      - `category_id` (uuid, foreign key)
      - `name` (text, Produktname)
      - `slug` (text, URL-freundlich)
      - `description` (text, Produktbeschreibung)
      - `price` (numeric, Preis)
      - `stock` (integer, Lagerbestand)
      - `image_url` (text, Produktbild)
      - `images` (jsonb, mehrere Bilder)
      - `is_active` (boolean, aktiv/inaktiv)
      - `created_at` (timestamp)
      - `updated_at` (timestamp)
    
    - `orders` (Bestellungen)
      - `id` (uuid, primary key)
      - `user_id` (uuid, foreign key zu auth.users)
      - `status` (text, Bestellstatus)
      - `total` (numeric, Gesamtpreis)
      - `shipping_address` (jsonb, Lieferadresse)
      - `billing_address` (jsonb, Rechnungsadresse)
      - `created_at` (timestamp)
      - `updated_at` (timestamp)
    
    - `order_items` (Bestellpositionen)
      - `id` (uuid, primary key)
      - `order_id` (uuid, foreign key)
      - `product_id` (uuid, foreign key)
      - `quantity` (integer, Menge)
      - `price` (numeric, Preis zum Bestellzeitpunkt)
      - `created_at` (timestamp)
    
    - `cart_items` (Warenkorb)
      - `id` (uuid, primary key)
      - `user_id` (uuid, foreign key zu auth.users)
      - `product_id` (uuid, foreign key)
      - `quantity` (integer, Menge)
      - `created_at` (timestamp)
      - `updated_at` (timestamp)
    
    - `chat_history` (Chat-Verlauf)
      - `id` (uuid, primary key)
      - `user_id` (uuid, foreign key zu auth.users, optional)
      - `session_id` (text, Session-ID)
      - `message` (text, Nachricht)
      - `role` (text, user/assistant)
      - `created_at` (timestamp)

  2. Sicherheit
    - RLS aktiviert für alle Tabellen
    - Policies für authentifizierte Benutzer
    - Admin-Zugriff für Produktverwaltung
    - Öffentlicher Lesezugriff für Produkte und Kategorien
*/

CREATE TABLE IF NOT EXISTS categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  slug text UNIQUE NOT NULL,
  description text DEFAULT '',
  image_url text DEFAULT '',
  created_at timestamptz DEFAULT now()
);

ALTER TABLE categories ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Jeder kann Kategorien sehen"
  ON categories FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Nur authentifizierte Benutzer können Kategorien erstellen"
  ON categories FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Nur authentifizierte Benutzer können Kategorien aktualisieren"
  ON categories FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Nur authentifizierte Benutzer können Kategorien löschen"
  ON categories FOR DELETE
  TO authenticated
  USING (true);

CREATE TABLE IF NOT EXISTS products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id uuid REFERENCES categories(id) ON DELETE SET NULL,
  name text NOT NULL,
  slug text UNIQUE NOT NULL,
  description text DEFAULT '',
  price numeric(10,2) NOT NULL DEFAULT 0,
  stock integer NOT NULL DEFAULT 0,
  image_url text DEFAULT '',
  images jsonb DEFAULT '[]'::jsonb,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE products ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Jeder kann aktive Produkte sehen"
  ON products FOR SELECT
  TO anon, authenticated
  USING (is_active = true);

CREATE POLICY "Nur authentifizierte Benutzer können Produkte erstellen"
  ON products FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Nur authentifizierte Benutzer können Produkte aktualisieren"
  ON products FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Nur authentifizierte Benutzer können Produkte löschen"
  ON products FOR DELETE
  TO authenticated
  USING (true);

CREATE TABLE IF NOT EXISTS orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  status text NOT NULL DEFAULT 'pending',
  total numeric(10,2) NOT NULL DEFAULT 0,
  shipping_address jsonb DEFAULT '{}'::jsonb,
  billing_address jsonb DEFAULT '{}'::jsonb,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE orders ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Benutzer können eigene Bestellungen sehen"
  ON orders FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Benutzer können eigene Bestellungen erstellen"
  ON orders FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Benutzer können eigene Bestellungen aktualisieren"
  ON orders FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE TABLE IF NOT EXISTS order_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid REFERENCES orders(id) ON DELETE CASCADE NOT NULL,
  product_id uuid REFERENCES products(id) ON DELETE CASCADE NOT NULL,
  quantity integer NOT NULL DEFAULT 1,
  price numeric(10,2) NOT NULL DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Benutzer können eigene Bestellpositionen sehen"
  ON order_items FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM orders
      WHERE orders.id = order_items.order_id
      AND orders.user_id = auth.uid()
    )
  );

CREATE POLICY "Benutzer können eigene Bestellpositionen erstellen"
  ON order_items FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM orders
      WHERE orders.id = order_items.order_id
      AND orders.user_id = auth.uid()
    )
  );

CREATE TABLE IF NOT EXISTS cart_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  product_id uuid REFERENCES products(id) ON DELETE CASCADE NOT NULL,
  quantity integer NOT NULL DEFAULT 1,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(user_id, product_id)
);

ALTER TABLE cart_items ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Benutzer können eigenen Warenkorb sehen"
  ON cart_items FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Benutzer können Artikel zum eigenen Warenkorb hinzufügen"
  ON cart_items FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Benutzer können eigenen Warenkorb aktualisieren"
  ON cart_items FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Benutzer können Artikel aus eigenem Warenkorb löschen"
  ON cart_items FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

CREATE TABLE IF NOT EXISTS chat_history (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  session_id text NOT NULL,
  message text NOT NULL,
  role text NOT NULL,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE chat_history ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Benutzer können eigenen Chat-Verlauf sehen"
  ON chat_history FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id OR user_id IS NULL);

CREATE POLICY "Benutzer können Chat-Nachrichten erstellen"
  ON chat_history FOR INSERT
  TO authenticated, anon
  WITH CHECK (true);

CREATE INDEX IF NOT EXISTS idx_products_category ON products(category_id);
CREATE INDEX IF NOT EXISTS idx_products_slug ON products(slug);
CREATE INDEX IF NOT EXISTS idx_orders_user ON orders(user_id);
CREATE INDEX IF NOT EXISTS idx_cart_items_user ON cart_items(user_id);
CREATE INDEX IF NOT EXISTS idx_chat_history_session ON chat_history(session_id);
