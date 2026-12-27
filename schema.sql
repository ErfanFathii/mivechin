PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  phone TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  recovery_hash TEXT
);

CREATE TABLE IF NOT EXISTS sessions (
  token TEXT PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id),
  expires INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS favorites (
  user_id INTEGER REFERENCES users(id),
  product TEXT NOT NULL,
  PRIMARY KEY (user_id, product)
);

CREATE TABLE IF NOT EXISTS addresses (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES users(id),
  title TEXT NOT NULL,
  city TEXT NOT NULL,
  street TEXT NOT NULL
);

-- Keep a copy of the delivery details and prices as they were at checkout.
CREATE TABLE IF NOT EXISTS orders (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES users(id),
  created INTEGER NOT NULL,
  recipient TEXT NOT NULL,
  destination TEXT NOT NULL,
  slot TEXT NOT NULL,
  shipping INTEGER NOT NULL,
  total INTEGER NOT NULL,
  canceled INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS order_items (
  order_id INTEGER REFERENCES orders(id),
  product TEXT NOT NULL,
  name TEXT NOT NULL,
  unit TEXT NOT NULL,
  price INTEGER NOT NULL,
  quantity INTEGER NOT NULL CHECK(quantity BETWEEN 1 AND 20),
  used INTEGER NOT NULL DEFAULT 0 CHECK(used BETWEEN 0 AND quantity),
  PRIMARY KEY (order_id, product)
);

CREATE TABLE IF NOT EXISTS baskets (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES users(id),
  title TEXT NOT NULL,
  product_ids TEXT NOT NULL,
  UNIQUE (user_id, product_ids)
);
