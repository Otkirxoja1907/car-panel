# Car Repair Garage Management System

A complete web-based management system for car repair garages with a modern dashboard interface.

## Features

- **Dashboard** - Overview with statistics, revenue charts, and recent appointments
- **Customer Management** - Add, edit, and manage customer information
- **Vehicle Management** - Track customer vehicles with details
- **Appointment Scheduling** - Book and manage service appointments
- **Service Catalog** - Manage services with pricing and duration
- **Inventory Management** - Track parts and supplies with low-stock alerts
- **Invoicing** - Create and manage invoices with payment tracking

## Tech Stack

### Frontend
- React 18
- Vite
- React Router
- TailwindCSS
- Lucide Icons
- Recharts (for charts)
- Axios (for API calls)

### Backend
- Node.js
- Express
- SQLite (database)
- JWT (authentication)
- bcryptjs (password hashing)

## Installation

1. Install dependencies for all packages:
```bash
npm run install-all
```

2. Set up environment variables:
```bash
# Copy the example env file
cp backend/.env.example backend/.env
```

3. Start the development servers:
```bash
npm run dev
```

This will start both the backend (port 5000) and frontend (port 3000) simultaneously.

## Default Credentials

- **Username:** admin
- **Password:** admin123

## Project Structure

```
car-repair-garage/
├── backend/
│   ├── database.js          # SQLite database setup
│   ├── server.js            # Express server
│   ├── routes/              # API routes
│   │   ├── auth.js
│   │   ├── customers.js
│   │   ├── vehicles.js
│   │   ├── appointments.js
│   │   ├── services.js
│   │   ├── inventory.js
│   │   ├── invoices.js
│   │   └── dashboard.js
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/      # React components
│   │   │   └── Layout.jsx
│   │   ├── pages/           # Page components
│   │   │   ├── Login.jsx
│   │   │   ├── Dashboard.jsx
│   │   │   ├── Customers.jsx
│   │   │   ├── Vehicles.jsx
│   │   │   ├── Appointments.jsx
│   │   │   ├── Services.jsx
│   │   │   ├── Inventory.jsx
│   │   │   └── Invoices.jsx
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── index.html
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── package.json
└── package.json
```

## API Endpoints

### Authentication
- POST `/api/auth/login` - User login
- POST `/api/auth/register` - User registration
- GET `/api/auth/google` - Initiate Google OAuth login
- GET `/api/auth/google/callback` - Google OAuth callback

### Customers
- GET `/api/customers` - Get all customers
- GET `/api/customers/:id` - Get customer by ID
- POST `/api/customers` - Create customer
- PUT `/api/customers/:id` - Update customer
- DELETE `/api/customers/:id` - Delete customer

### Vehicles
- GET `/api/vehicles` - Get all vehicles
- GET `/api/vehicles/:id` - Get vehicle by ID
- GET `/api/vehicles/customer/:customerId` - Get vehicles by customer
- POST `/api/vehicles` - Create vehicle
- PUT `/api/vehicles/:id` - Update vehicle
- DELETE `/api/vehicles/:id` - Delete vehicle

### Appointments
- GET `/api/appointments` - Get all appointments
- GET `/api/appointments/:id` - Get appointment by ID
- POST `/api/appointments` - Create appointment
- PUT `/api/appointments/:id` - Update appointment
- DELETE `/api/appointments/:id` - Delete appointment

### Services
- GET `/api/services` - Get all services
- GET `/api/services/:id` - Get service by ID
- POST `/api/services` - Create service
- PUT `/api/services/:id` - Update service
- DELETE `/api/services/:id` - Delete service

### Inventory
- GET `/api/inventory` - Get all inventory items
- GET `/api/inventory/low-stock` - Get low stock items
- GET `/api/inventory/:id` - Get item by ID
- POST `/api/inventory` - Create inventory item
- PUT `/api/inventory/:id` - Update inventory item
- PATCH `/api/inventory/:id/stock` - Update stock quantity
- DELETE `/api/inventory/:id` - Delete inventory item

### Invoices
- GET `/api/invoices` - Get all invoices
- GET `/api/invoices/:id` - Get invoice by ID with items
- POST `/api/invoices` - Create invoice
- PATCH `/api/invoices/:id/status` - Update invoice status
- DELETE `/api/invoices/:id` - Delete invoice

### Dashboard
- GET `/api/dashboard/stats` - Get dashboard statistics
- GET `/api/dashboard/revenue` - Get revenue data
- GET `/api/dashboard/recent-appointments` - Get recent appointments
- GET `/api/dashboard/services-popularity` - Get service popularity

## Database

The application uses SQLite for data storage. The database file (`garage.db`) is automatically created on first run with the following tables:
- users
- customers
- vehicles
- services
- appointments
- inventory
- invoices
- invoice_items

Sample data is automatically inserted on first run including:
- Default admin user
- Sample services
- Sample inventory items

## Development

### Backend Only
```bash
cd backend
npm run dev
```

### Frontend Only
```bash
cd frontend
npm run dev
```

### Both Together
```bash
npm run dev
```

## Production Build

### Frontend
```bash
cd frontend
npm run build
```

### Backend
```bash
cd backend
npm start
```

## License

MIT

## Google OAuth Setup Guide

### Step 1: Create Google Cloud Project
1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. Create a new project or select an existing one
3. Enable the Google+ API (or People API) from the API Library

### Step 2: Create OAuth 2.0 Credentials
1. Navigate to APIs & Services → Credentials
2. Click "Create Credentials" → "OAuth client ID"
3. Select "Web application" as application type
4. Add the following authorized redirect URIs:
   - Development: `http://localhost:5000/api/auth/google/callback`
   - Production: `https://your-domain.com/api/auth/google/callback`
5. Copy the Client ID and Client Secret

### Step 3: Configure Environment Variables
Add the following to your `backend/.env` file:
```env
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret
GOOGLE_CALLBACK_URL=http://localhost:5000/api/auth/google/callback
FRONTEND_URL=http://localhost:3000
```

### Step 4: Restart the Server
After updating the `.env` file, restart the backend server for changes to take effect.

### Notes
- Google OAuth is optional - the app works with regular username/password login
- For production deployment, update the redirect URIs to your production domain
- Keep your Client Secret secure and never commit it to version control
