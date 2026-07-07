const express = require('express');
const router = express.Router();
const db = require('../database');

// Get all vehicles
router.get('/', (req, res) => {
  db.all(`SELECT v.*, c.name as customer_name 
          FROM vehicles v 
          JOIN customers c ON v.customer_id = c.id 
          ORDER BY v.created_at DESC`, [], (err, vehicles) => {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }
    res.json(vehicles);
  });
});

// Get vehicles by customer ID
router.get('/customer/:customerId', (req, res) => {
  db.all('SELECT * FROM vehicles WHERE customer_id = ?', [req.params.customerId], (err, vehicles) => {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }
    res.json(vehicles);
  });
});

// Get vehicle by ID
router.get('/:id', (req, res) => {
  db.get(`SELECT v.*, c.name as customer_name 
          FROM vehicles v 
          JOIN customers c ON v.customer_id = c.id 
          WHERE v.id = ?`, [req.params.id], (err, vehicle) => {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }
    if (!vehicle) {
      return res.status(404).json({ error: 'Vehicle not found' });
    }
    res.json(vehicle);
  });
});

// Create vehicle
router.post('/', (req, res) => {
  const { customer_id, make, model, year, license_plate, vin, color } = req.body;

  if (!customer_id || !make || !model || !year || !license_plate) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  db.run(
    'INSERT INTO vehicles (customer_id, make, model, year, license_plate, vin, color) VALUES (?, ?, ?, ?, ?, ?, ?)',
    [customer_id, make, model, year, license_plate, vin, color],
    function(err) {
      if (err) {
        if (err.message.includes('UNIQUE')) {
          return res.status(400).json({ error: 'License plate already exists' });
        }
        return res.status(500).json({ error: 'Database error' });
      }

      db.get(`SELECT v.*, c.name as customer_name 
              FROM vehicles v 
              JOIN customers c ON v.customer_id = c.id 
              WHERE v.id = ?`, [this.lastID], (err, vehicle) => {
        if (err) {
          return res.status(500).json({ error: 'Database error' });
        }
        res.status(201).json(vehicle);
      });
    }
  );
});

// Update vehicle
router.put('/:id', (req, res) => {
  const { customer_id, make, model, year, license_plate, vin, color } = req.body;

  db.run(
    'UPDATE vehicles SET customer_id = ?, make = ?, model = ?, year = ?, license_plate = ?, vin = ?, color = ? WHERE id = ?',
    [customer_id, make, model, year, license_plate, vin, color, req.params.id],
    function(err) {
      if (err) {
        return res.status(500).json({ error: 'Database error' });
      }
      if (this.changes === 0) {
        return res.status(404).json({ error: 'Vehicle not found' });
      }

      db.get(`SELECT v.*, c.name as customer_name 
              FROM vehicles v 
              JOIN customers c ON v.customer_id = c.id 
              WHERE v.id = ?`, [req.params.id], (err, vehicle) => {
        if (err) {
          return res.status(500).json({ error: 'Database error' });
        }
        res.json(vehicle);
      });
    }
  );
});

// Delete vehicle
router.delete('/:id', (req, res) => {
  db.run('DELETE FROM vehicles WHERE id = ?', [req.params.id], function(err) {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }
    if (this.changes === 0) {
      return res.status(404).json({ error: 'Vehicle not found' });
    }
    res.json({ message: 'Vehicle deleted successfully' });
  });
});

module.exports = router;
