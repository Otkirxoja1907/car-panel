const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, 'garage.db');
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Error opening database:', err);
  } else {
    console.log('Connected to SQLite database');
    initializeDatabase();
  }
});

function initializeDatabase() {
  // Users table
  db.run(`CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    role TEXT DEFAULT 'admin',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`);

  // Customers table
  db.run(`CREATE TABLE IF NOT EXISTS customers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    phone TEXT NOT NULL,
    email TEXT,
    address TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`);

  // Vehicles table
  db.run(`CREATE TABLE IF NOT EXISTS vehicles (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    customer_id INTEGER NOT NULL,
    make TEXT NOT NULL,
    model TEXT NOT NULL,
    year INTEGER NOT NULL,
    license_plate TEXT UNIQUE NOT NULL,
    vin TEXT,
    color TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (customer_id) REFERENCES customers(id)
  )`);

  // Services table
  db.run(`CREATE TABLE IF NOT EXISTS services (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    description TEXT,
    price REAL NOT NULL,
    duration INTEGER NOT NULL,
    category TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`);

  // Appointments table
  db.run(`CREATE TABLE IF NOT EXISTS appointments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    customer_id INTEGER NOT NULL,
    vehicle_id INTEGER NOT NULL,
    service_id INTEGER NOT NULL,
    appointment_date DATETIME NOT NULL,
    status TEXT DEFAULT 'pending',
    notes TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (customer_id) REFERENCES customers(id),
    FOREIGN KEY (vehicle_id) REFERENCES vehicles(id),
    FOREIGN KEY (service_id) REFERENCES services(id)
  )`);

  // Inventory table
  db.run(`CREATE TABLE IF NOT EXISTS inventory (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    part_number TEXT UNIQUE NOT NULL,
    quantity INTEGER NOT NULL,
    min_quantity INTEGER DEFAULT 10,
    price REAL NOT NULL,
    supplier TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`);

  // Invoices table
  db.run(`CREATE TABLE IF NOT EXISTS invoices (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    customer_id INTEGER NOT NULL,
    vehicle_id INTEGER NOT NULL,
    appointment_id INTEGER,
    total_amount REAL NOT NULL,
    status TEXT DEFAULT 'pending',
    issue_date DATETIME DEFAULT CURRENT_TIMESTAMP,
    paid_date DATETIME,
    notes TEXT,
    FOREIGN KEY (customer_id) REFERENCES customers(id),
    FOREIGN KEY (vehicle_id) REFERENCES vehicles(id),
    FOREIGN KEY (appointment_id) REFERENCES appointments(id)
  )`);

  // Invoice items table
  db.run(`CREATE TABLE IF NOT EXISTS invoice_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    invoice_id INTEGER NOT NULL,
    description TEXT NOT NULL,
    quantity INTEGER NOT NULL,
    price REAL NOT NULL,
    FOREIGN KEY (invoice_id) REFERENCES invoices(id)
  )`);

  // Insert default admin user
  const bcrypt = require('bcryptjs');
  const hashedPassword = bcrypt.hashSync('admin123', 10);
  db.run(`INSERT OR IGNORE INTO users (username, password, email, role) VALUES (?, ?, ?, ?)`,
    ['admin', hashedPassword, 'admin@garage.com', 'admin']);

  // Insert sample services
  const sampleServices = [
    { name: 'Oil Change', description: 'Full synthetic oil change', price: 49.99, duration: 30, category: 'Maintenance' },
    { name: 'Brake Service', description: 'Brake pad replacement and inspection', price: 199.99, duration: 120, category: 'Repair' },
    { name: 'Tire Rotation', description: 'Rotate and balance tires', price: 39.99, duration: 45, category: 'Maintenance' },
    { name: 'Engine Diagnostics', description: 'Full computer diagnostic scan', price: 89.99, duration: 60, category: 'Diagnostic' },
    { name: 'AC Service', description: 'Air conditioning recharge and repair', price: 149.99, duration: 90, category: 'Repair' },
    { name: 'Transmission Service', description: 'Transmission fluid change', price: 129.99, duration: 90, category: 'Maintenance' }
  ];

  sampleServices.forEach(service => {
    db.run(`INSERT OR IGNORE INTO services (name, description, price, duration, category) VALUES (?, ?, ?, ?, ?)`,
      [service.name, service.description, service.price, service.duration, service.category]);
  });

  // Insert sample inventory
  const sampleInventory = [
    { name: 'Motor Oil 5W-30', part_number: 'OIL-5W30', quantity: 50, min_quantity: 10, price: 29.99, supplier: 'AutoParts Co' },
    { name: 'Brake Pads (Front)', part_number: 'BRK-FRONT', quantity: 25, min_quantity: 5, price: 89.99, supplier: 'BrakeMaster' },
    { name: 'Air Filter', part_number: 'FLT-AIR', quantity: 30, min_quantity: 10, price: 19.99, supplier: 'FilterPro' },
    { name: 'Spark Plug', part_number: 'SPK-PLUG', quantity: 100, min_quantity: 20, price: 7.99, supplier: 'IgnitionParts' },
    { name: 'Coolant', part_number: 'CLT-ANT', quantity: 20, min_quantity: 5, price: 24.99, supplier: 'FluidMaster' }
  ];

  sampleInventory.forEach(item => {
    db.run(`INSERT OR IGNORE INTO inventory (name, part_number, quantity, min_quantity, price, supplier) VALUES (?, ?, ?, ?, ?, ?)`,
      [item.name, item.part_number, item.quantity, item.min_quantity, item.price, item.supplier]);
  });
}

module.exports = db;
