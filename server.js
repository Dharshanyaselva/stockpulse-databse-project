const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

const db = new sqlite3.Database('./inventory.sqlite');

// Initialize relational tables & seed data
db.serialize(() => {
  db.run(`CREATE TABLE IF NOT EXISTS categories (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL UNIQUE
  )`);

  db.run(`CREATE TABLE IF NOT EXISTS products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    price REAL NOT NULL,
    stock INTEGER DEFAULT 0,
    category_id INTEGER,
    FOREIGN KEY (category_id) REFERENCES categories(id)
  )`);

  db.run(`INSERT OR IGNORE INTO categories (id, name) VALUES (1, 'Electronics'), (2, 'Accessories'), (3, 'Office')`);

  db.get('SELECT COUNT(*) AS count FROM products', (err, row) => {
    if (row && row.count === 0) {
      db.run(`INSERT INTO products (name, price, stock, category_id) VALUES 
        ('Mechanical Keyboard', 89.99, 15, 1),
        ('USB-C Docking Station', 54.50, 8, 2),
        ('Ergonomic Desk Lamp', 39.00, 22, 3)`);
    }
  });
});

// GET: Fetch products with JOINed category name
app.get('/api/products', (req, res) => {
  const sql = `
    SELECT p.id, p.name, p.price, p.stock, c.name AS category
    FROM products p
    JOIN categories c ON p.category_id = c.id
    ORDER BY p.id DESC`;
  db.all(sql, [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

// POST: Insert new product
app.post('/api/products', (req, res) => {
  const { name, price, stock, category_id } = req.body;
  db.run(
    'INSERT INTO products (name, price, stock, category_id) VALUES (?, ?, ?, ?)',
    [name, price, stock, category_id],
    function (err) {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ id: this.lastID });
    }
  );
});

// PUT: Increment stock by 1
app.put('/api/products/:id/restock', (req, res) => {
  db.run('UPDATE products SET stock = stock + 1 WHERE id = ?', [req.params.id], (err) => {
    if (err) return res.status(500).json({ error: err.message });
    res.sendStatus(200);
  });
});

// DELETE: Remove product
app.delete('/api/products/:id', (req, res) => {
  db.run('DELETE FROM products WHERE id = ?', [req.params.id], (err) => {
    if (err) return res.status(500).json({ error: err.message });
    res.sendStatus(200);
  });
});

app.listen(3001, () => console.log('StockPulse running at http://localhost:3001'));