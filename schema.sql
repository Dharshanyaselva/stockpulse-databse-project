-- 1. Create Parent Table (Categories)
CREATE TABLE IF NOT EXISTS categories (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL UNIQUE
);

-- 2. Create Child Table (Products) with Foreign Key
CREATE TABLE IF NOT EXISTS products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    price REAL NOT NULL,
    stock INTEGER DEFAULT 0,
    category_id INTEGER,
    FOREIGN KEY (category_id) REFERENCES categories(id)
);

-- 3. Seed Initial Relational Data
INSERT OR IGNORE INTO categories (id, name) VALUES 
(1, 'Electronics'),
(2, 'Accessories'),
(3, 'Office');

INSERT INTO products (name, price, stock, category_id) VALUES 
('Mechanical Keyboard', 89.99, 15, 1),
('USB-C Docking Station', 54.50, 8, 2),
('Ergonomic Desk Lamp', 39.00, 22, 3);

-- 4. Relational JOIN Query (Fetch products with category names)
SELECT p.id, p.name, p.price, p.stock, c.name AS category
FROM products p
JOIN categories c ON p.category_id = c.id
ORDER BY p.id DESC;

-- 5. Aggregate Query (Total stock per category)
SELECT c.name AS category, COUNT(p.id) AS total_items, SUM(p.stock) AS total_units
FROM categories c
LEFT JOIN products p ON c.id = p.category_id
GROUP BY c.name;