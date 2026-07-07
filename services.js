const express = require('express');
const router = express.Router();
const db = require('../database');

// Get all services
router.get('/', (req, res) => {
  db.all('SELECT * FROM services ORDER BY category, name', [], (err, services) => {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }
    res.json(services);
  });
});

// Get service by ID
router.get('/:id', (req, res) => {
  db.get('SELECT * FROM services WHERE id = ?', [req.params.id], (err, service) => {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }
    if (!service) {
      return res.status(404).json({ error: 'Service not found' });
    }
    res.json(service);
  });
});

// Create service
router.post('/', (req, res) => {
  const { name, description, price, duration, category } = req.body;

  if (!name || !price || !duration) {
    return res.status(400).json({ error: 'Name, price, and duration are required' });
  }

  db.run(
    'INSERT INTO services (name, description, price, duration, category) VALUES (?, ?, ?, ?, ?)',
    [name, description, price, duration, category],
    function(err) {
      if (err) {
        return res.status(500).json({ error: 'Database error' });
      }

      db.get('SELECT * FROM services WHERE id = ?', [this.lastID], (err, service) => {
        if (err) {
          return res.status(500).json({ error: 'Database error' });
        }
        res.status(201).json(service);
      });
    }
  );
});

// Update service
router.put('/:id', (req, res) => {
  const { name, description, price, duration, category } = req.body;

  db.run(
    'UPDATE services SET name = ?, description = ?, price = ?, duration = ?, category = ? WHERE id = ?',
    [name, description, price, duration, category, req.params.id],
    function(err) {
      if (err) {
        return res.status(500).json({ error: 'Database error' });
      }
      if (this.changes === 0) {
        return res.status(404).json({ error: 'Service not found' });
      }

      db.get('SELECT * FROM services WHERE id = ?', [req.params.id], (err, service) => {
        if (err) {
          return res.status(500).json({ error: 'Database error' });
        }
        res.json(service);
      });
    }
  );
});

// Delete service
router.delete('/:id', (req, res) => {
  db.run('DELETE FROM services WHERE id = ?', [req.params.id], function(err) {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }
    if (this.changes === 0) {
      return res.status(404).json({ error: 'Service not found' });
    }
    res.json({ message: 'Service deleted successfully' });
  });
});

module.exports = router;
