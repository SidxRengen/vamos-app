# Vamos Mobility

A full-stack ride booking application built with Node.js, Express, MongoDB, React, Vite, Tailwind CSS, Socket.IO, and Leaflet.

The project started as an IIT Roorkee campus e-rickshaw booking system and now supports a more general ride-booking flow using real addresses and GPS coordinates.

## Features

- User, driver, and admin flows
- JWT-based login
- Email OTP signup verification
- Real-time driver location updates with Socket.IO
- General pickup/drop-off address search using OpenStreetMap/Nominatim
- Coordinate-based nearest-driver assignment
- Pending ride, current ride, and ride history tracking
- Driver availability toggle and live GPS reporting
- Responsive user booking UI for desktop and mobile

## Project Structure

```txt
.
├── app.js                 # Express + Socket.IO server
├── Routes/                # Backend route handlers
├── schema/                # Mongoose models
└── frontend/              # React/Vite frontend
```

## Environment Variables

Backend `.env`:

```env
BACKEND_PORT=5001
FRONTEND_PORT=http://localhost:5173
MONGO_URL=your_mongodb_connection_string
SECRET=your_jwt_secret
COMPANY_MAIL=your_email
COMPANY_PASS=your_email_app_password
PHONEPE_MERCHANT_ID=
SALT_KEY=
GUPSHUP_API_KEY=
```

Frontend `frontend/.env`:

```env
VITE_API_URL=http://localhost:5001
```

## Run Locally

Install backend dependencies:

```bash
npm install
```

Install frontend dependencies:

```bash
cd frontend
npm install
```

Start backend from the project root:

```bash
npm run dev
```

Start frontend:

```bash
cd frontend
npm run dev
```

Default URLs:

- Backend: `http://localhost:5001`
- Frontend: `http://localhost:5173`

## General Ride Flow

1. Driver logs in and turns availability on.
2. Driver browser sends GPS location to the backend.
3. User searches/selects pickup and drop-off addresses.
4. Backend assigns the nearest available driver using GPS distance.
5. Ride moves from pending to current to history.
