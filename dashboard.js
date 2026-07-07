const express = require('express');
const router = express.Router();
const db = require('../database');

// Get dashboard statistics
router.get('/stats', (req, res) => {
  const stats = {};

  db.get('SELECT COUNT(*) as count FROM customers', [], (err, row) => {
    if (err) return res.status(500).json({ error: 'Database error' });
    stats.totalCustomers = row.count;

    db.get('SELECT COUNT(*) as count FROM vehicles', [], (err, row) => {
      if (err) return res.status(500).json({ error: 'Database error' });
      stats.totalVehicles = row.count;

      db.get('SELECT COUNT(*) as count FROM appointments WHERE status = "pending"', [], (err, row) => {
        if (err) return res.status(500).json({ error: 'Database error' });
        stats.pendingAppointments = row.count;

        db.get('SELECT COUNT(*) as count FROM appointments WHERE status = "in_progress"', [], (err, row) => {
          if (err) return res.status(500).json({ error: 'Database error' });
          stats.inProgressAppointments = row.count;

          db.get('SELECT COUNT(*) as count FROM appointments WHERE status = "completed"', [], (err, row) => {
            if (err) return res.status(500).json({ error: 'Database error' });
            stats.completedAppointments = row.count;

            db.get('SELECT COUNT(*) as count FROM invoices WHERE status = "pending"', [], (err, row) => {
              if (err) return res.status(500).json({ error: 'Database error' });
              stats.pendingInvoices = row.count;

              db.get('SELECT COUNT(*) as count FROM invoices WHERE status = "paid"', [], (err, row) => {
                if (err) return res.status(500).json({ error: 'Database error' });
                stats.paidInvoices = row.count;

                db.get('SELECT SUM(total_amount) as total FROM invoices WHERE status = "paid"', [], (err, row) => {
                  if (err) return res.status(500).json({ error: 'Database error' });
                  stats.totalRevenue = row.total || 0;

                  db.get('SELECT COUNT(*) as count FROM inventory WHERE quantity <= min_quantity', [], (err, row) => {
                    if (err) return res.status(500).json({ error: 'Database error' });
                    stats.lowStockItems = row.count;

                    res.json(stats);
                  });
                });
              });
            });
          });
        });
      });
    });
  });
});

// Get recent appointments
router.get('/recent-appointments', (req, res) => {
  db.all(`SELECT a.*, c.name as customer_name, v.make, v.model, v.license_plate, s.name as service_name 
          FROM appointments a 
          JOIN customers c ON a.customer_id = c.id 
          JOIN vehicles v ON a.vehicle_id = v.id 
          JOIN services s ON a.service_id = s.id 
          ORDER BY a.appointment_date DESC 
          LIMIT 10`, [], (err, appointments) => {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }
    res.json(appointments);
  });
});

// Get revenue by month (last 6 months)
router.get('/revenue', (req, res) => {
  const months = [];
  const now = new Date();
  
  for (let i = 5; i >= 0; i--) {
    const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const monthName = date.toLocaleString('default', { month: 'short' });
    const startDate = date.toISOString().split('T')[0];
    const endDate = new Date(now.getFullYear(), now.getMonth() - i + 1, 0).toISOString().split('T')[0];
    
    months.push({ month: monthName, startDate, endDate });
  }

  const revenueData = months.map(month => {
    return new Promise((resolve) => {
      db.get(
        'SELECT SUM(total_amount) as total FROM invoices WHERE status = "paid" AND paid_date >= ? AND paid_date <= ?',
        [month.startDate, month.endDate],
        (err, row) => {
          resolve({
            month: month.month,
            revenue: row.total || 0
          });
        }
      );
    });
  });

  Promise.all(revenueData).then(data => {
    res.json(data);
  });
});

// Get service popularity
router.get('/services-popularity', (req, res) => {
  db.all(`SELECT s.name, COUNT(a.id) as count 
          FROM services s 
          LEFT JOIN appointments a ON s.id = a.service_id 
          GROUP BY s.id 
          ORDER BY count DESC 
          LIMIT 10`, [], (err, services) => {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }
    res.json(services);
  });
});

module.exports = router;
