const express = require('express');
const router = express.Router();
const db = require('../database');

// Get all appointments
router.get('/', (req, res) => {
  db.all(`SELECT a.*, c.name as customer_name, v.make, v.model, v.license_plate, s.name as service_name, s.price 
          FROM appointments a 
          JOIN customers c ON a.customer_id = c.id 
          JOIN vehicles v ON a.vehicle_id = v.id 
          JOIN services s ON a.service_id = s.id 
          ORDER BY a.appointment_date DESC`, [], (err, appointments) => {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }
    res.json(appointments);
  });
});

// Get appointment by ID
router.get('/:id', (req, res) => {
  db.get(`SELECT a.*, c.name as customer_name, v.make, v.model, v.license_plate, s.name as service_name, s.price 
          FROM appointments a 
          JOIN customers c ON a.customer_id = c.id 
          JOIN vehicles v ON a.vehicle_id = v.id 
          JOIN services s ON a.service_id = s.id 
          WHERE a.id = ?`, [req.params.id], (err, appointment) => {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }
    if (!appointment) {
      return res.status(404).json({ error: 'Appointment not found' });
    }
    res.json(appointment);
  });
});

// Create appointment
router.post('/', (req, res) => {
  const { customer_id, vehicle_id, service_id, appointment_date, notes } = req.body;

  if (!customer_id || !vehicle_id || !service_id || !appointment_date) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  db.run(
    'INSERT INTO appointments (customer_id, vehicle_id, service_id, appointment_date, notes) VALUES (?, ?, ?, ?, ?)',
    [customer_id, vehicle_id, service_id, appointment_date, notes],
    function(err) {
      if (err) {
        return res.status(500).json({ error: 'Database error' });
      }

      db.get(`SELECT a.*, c.name as customer_name, v.make, v.model, v.license_plate, s.name as service_name, s.price 
              FROM appointments a 
              JOIN customers c ON a.customer_id = c.id 
              JOIN vehicles v ON a.vehicle_id = v.id 
              JOIN services s ON a.service_id = s.id 
              WHERE a.id = ?`, [this.lastID], (err, appointment) => {
        if (err) {
          return res.status(500).json({ error: 'Database error' });
        }
        res.status(201).json(appointment);
      });
    }
  );
});

// Update appointment
router.put('/:id', (req, res) => {
  const { customer_id, vehicle_id, service_id, appointment_date, status, notes } = req.body;

  db.run(
    'UPDATE appointments SET customer_id = ?, vehicle_id = ?, service_id = ?, appointment_date = ?, status = ?, notes = ? WHERE id = ?',
    [customer_id, vehicle_id, service_id, appointment_date, status, notes, req.params.id],
    function(err) {
      if (err) {
        return res.status(500).json({ error: 'Database error' });
      }
      if (this.changes === 0) {
        return res.status(404).json({ error: 'Appointment not found' });
      }

      db.get(`SELECT a.*, c.name as customer_name, v.make, v.model, v.license_plate, s.name as service_name, s.price 
              FROM appointments a 
              JOIN customers c ON a.customer_id = c.id 
              JOIN vehicles v ON a.vehicle_id = v.id 
              JOIN services s ON a.service_id = s.id 
              WHERE a.id = ?`, [req.params.id], (err, appointment) => {
        if (err) {
          return res.status(500).json({ error: 'Database error' });
        }
        res.json(appointment);
      });
    }
  );
});

// Delete appointment
router.delete('/:id', (req, res) => {
  db.run('DELETE FROM appointments WHERE id = ?', [req.params.id], function(err) {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }
    if (this.changes === 0) {
      return res.status(404).json({ error: 'Appointment not found' });
    }
    res.json({ message: 'Appointment deleted successfully' });
  });
});

module.exports = router;
