const express = require('express');
const router = express.Router();
const db = require('../database');

// Get all invoices
router.get('/', (req, res) => {
  db.all(`SELECT i.*, c.name as customer_name, v.make, v.model, v.license_plate 
          FROM invoices i 
          JOIN customers c ON i.customer_id = c.id 
          JOIN vehicles v ON i.vehicle_id = v.id 
          ORDER BY i.issue_date DESC`, [], (err, invoices) => {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }
    res.json(invoices);
  });
});

// Get invoice by ID with items
router.get('/:id', (req, res) => {
  db.get(`SELECT i.*, c.name as customer_name, c.email, c.phone, v.make, v.model, v.license_plate 
          FROM invoices i 
          JOIN customers c ON i.customer_id = c.id 
          JOIN vehicles v ON i.vehicle_id = v.id 
          WHERE i.id = ?`, [req.params.id], (err, invoice) => {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }
    if (!invoice) {
      return res.status(404).json({ error: 'Invoice not found' });
    }

    db.all('SELECT * FROM invoice_items WHERE invoice_id = ?', [req.params.id], (err, items) => {
      if (err) {
        return res.status(500).json({ error: 'Database error' });
      }
      res.json({ ...invoice, items });
    });
  });
});

// Create invoice
router.post('/', (req, res) => {
  const { customer_id, vehicle_id, appointment_id, total_amount, status, notes, items } = req.body;

  if (!customer_id || !vehicle_id || !total_amount || !items || items.length === 0) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  db.run(
    'INSERT INTO invoices (customer_id, vehicle_id, appointment_id, total_amount, status, notes) VALUES (?, ?, ?, ?, ?, ?)',
    [customer_id, vehicle_id, appointment_id, total_amount, status || 'pending', notes],
    function(err) {
      if (err) {
        return res.status(500).json({ error: 'Database error' });
      }

      const invoiceId = this.lastID;

      // Insert invoice items
      const itemPromises = items.map(item => {
        return new Promise((resolve, reject) => {
          db.run(
            'INSERT INTO invoice_items (invoice_id, description, quantity, price) VALUES (?, ?, ?, ?)',
            [invoiceId, item.description, item.quantity, item.price],
            function(err) {
              if (err) reject(err);
              else resolve();
            }
          );
        });
      });

      Promise.all(itemPromises)
        .then(() => {
          db.get(`SELECT i.*, c.name as customer_name, v.make, v.model, v.license_plate 
                  FROM invoices i 
                  JOIN customers c ON i.customer_id = c.id 
                  JOIN vehicles v ON i.vehicle_id = v.id 
                  WHERE i.id = ?`, [invoiceId], (err, invoice) => {
            if (err) {
              return res.status(500).json({ error: 'Database error' });
            }

            db.all('SELECT * FROM invoice_items WHERE invoice_id = ?', [invoiceId], (err, items) => {
              if (err) {
                return res.status(500).json({ error: 'Database error' });
              }
              res.status(201).json({ ...invoice, items });
            });
          });
        })
        .catch(err => {
          res.status(500).json({ error: 'Error creating invoice items' });
        });
    }
  );
});

// Update invoice status
router.patch('/:id/status', (req, res) => {
  const { status } = req.body;

  if (!status) {
    return res.status(400).json({ error: 'Status is required' });
  }

  const paidDate = status === 'paid' ? new Date().toISOString() : null;

  db.run(
    'UPDATE invoices SET status = ?, paid_date = ? WHERE id = ?',
    [status, paidDate, req.params.id],
    function(err) {
      if (err) {
        return res.status(500).json({ error: 'Database error' });
      }
      if (this.changes === 0) {
        return res.status(404).json({ error: 'Invoice not found' });
      }

      db.get('SELECT * FROM invoices WHERE id = ?', [req.params.id], (err, invoice) => {
        if (err) {
          return res.status(500).json({ error: 'Database error' });
        }
        res.json(invoice);
      });
    }
  );
});

// Delete invoice
router.delete('/:id', (req, res) => {
  db.run('DELETE FROM invoice_items WHERE invoice_id = ?', [req.params.id], (err) => {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }

    db.run('DELETE FROM invoices WHERE id = ?', [req.params.id], function(err) {
      if (err) {
        return res.status(500).json({ error: 'Database error' });
      }
      if (this.changes === 0) {
        return res.status(404).json({ error: 'Invoice not found' });
      }
      res.json({ message: 'Invoice deleted successfully' });
    });
  });
});

module.exports = router;
