const express = require('express');
const router = express.Router();
const db = require('../database');

// Get all inventory
router.get('/', (req, res) => {
  db.all('SELECT * FROM inventory ORDER BY name', [], (err, items) => {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }
    res.json(items);
  });
});

// Get low stock items
router.get('/low-stock', (req, res) => {
  db.all('SELECT * FROM inventory WHERE quantity <= min_quantity', [], (err, items) => {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }
    res.json(items);
  });
});

// Get item by ID
router.get('/:id', (req, res) => {
  db.get('SELECT * FROM inventory WHERE id = ?', [req.params.id], (err, item) => {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }
    if (!item) {
      return res.status(404).json({ error: 'Item not found' });
    }
    res.json(item);
  });
});

// Create inventory item
router.post('/', (req, res) => {
  const { name, part_number, quantity, min_quantity, price, supplier } = req.body;

  if (!name || !part_number || !quantity || !price) {
    return res.status(400).json({ error: 'Name, part number, quantity, and price are required' });
  }

  db.run(
    'INSERT INTO inventory (name, part_number, quantity, min_quantity, price, supplier) VALUES (?, ?, ?, ?, ?, ?)',
    [name, part_number, quantity, min_quantity || 10, price, supplier],
    function(err) {
      if (err) {
        if (err.message.includes('UNIQUE')) {
          return res.status(400).json({ error: 'Part number already exists' });
        }
        return res.status(500).json({ error: 'Database error' });
      }

      db.get('SELECT * FROM inventory WHERE id = ?', [this.lastID], (err, item) => {
        if (err) {
          return res.status(500).json({ error: 'Database error' });
        }
        res.status(201).json(item);
      });
    }
  );
});

// Update inventory item
router.put('/:id', (req, res) => {
  const { name, part_number, quantity, min_quantity, price, supplier } = req.body;

  db.run(
    'UPDATE inventory SET name = ?, part_number = ?, quantity = ?, min_quantity = ?, price = ?, supplier = ? WHERE id = ?',
    [name, part_number, quantity, min_quantity, price, supplier, req.params.id],
    function(err) {
      if (err) {
        return res.status(500).json({ error: 'Database error' });
      }
      if (this.changes === 0) {
        return res.status(404).json({ error: 'Item not found' });
      }

      db.get('SELECT * FROM inventory WHERE id = ?', [req.params.id], (err, item) => {
        if (err) {
          return res.status(500).json({ error: 'Database error' });
        }
        res.json(item);
      });
    }
  );
});

// Update stock quantity
router.patch('/:id/stock', (req, res) => {
  const { quantity } = req.body;

  if (quantity === undefined) {
    return res.status(400).json({ error: 'Quantity is required' });
  }

  db.run(
    'UPDATE inventory SET quantity = ? WHERE id = ?',
    [quantity, req.params.id],
    function(err) {
      if (err) {
        return res.status(500).json({ error: 'Database error' });
      }
      if (this.changes === 0) {
        return res.status(404).json({ error: 'Item not found' });
      }

      db.get('SELECT * FROM inventory WHERE id = ?', [req.params.id], (err, item) => {
        if (err) {
          return res.status(500).json({ error: 'Database error' });
        }
        res.json(item);
      });
    }
  );
});

// Delete inventory item
router.delete('/:id', (req, res) => {
  db.run('DELETE FROM inventory WHERE id = ?', [req.params.id], function(err) {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }
    if (this.changes === 0) {
      return res.status(404).json({ error: 'Item not found' });
    }
    res.json({ message: 'Item deleted successfully' });
  });
});

module.exports = router;
