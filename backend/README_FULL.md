# Store Rating Management System

## Overview
This project contains a full-featured Store Rating Management System with a Node.js + Express backend, PostgreSQL database, and React frontend.

## Repository Structure

- `server.js` - App entry point
- `config/db.js` - PostgreSQL database connection
- `controllers/` - API request handlers
- `routes/` - Express routes
- `middleware/` - auth, error, validation middleware
- `sql/schema.sql` - Database schema definition
- `frontend/` - React application

## Backend Installation

1. Navigate to backend folder:
   ```bash
   cd c:\Users\asus\Desktop\StoreRatingProject\backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a PostgreSQL database, for example `store_rating_db`.
4. Copy `.env.example` to `.env` and update database URL and JWT secret:
   ```ini
   PORT=5000
   DATABASE_URL=postgresql://postgres:password@localhost:5432/store_rating_db
   JWT_SECRET=your_jwt_secret_here
   JWT_EXPIRES_IN=1d
   ```
5. Run the database schema:
   ```bash
   psql "postgresql://postgres:password@localhost:5432/store_rating_db" -f sql/schema.sql
   ```
6. Start the backend server:
   ```bash
   npm run dev
   ```

## Frontend Installation

1. Navigate to frontend folder:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the React app:
   ```bash
   npm run dev
   ```
4. Open the app at `http://localhost:3000`

## API Routes

### Authentication
- `POST /api/auth/register`
- `POST /api/auth/login`

### Admin
- `POST /api/admin/users`
- `GET /api/admin/users`
- `POST /api/admin/stores`
- `GET /api/admin/stores`
- `GET /api/admin/dashboard`

### Stores
- `GET /api/stores`
- `GET /api/stores/:id`

### Ratings
- `POST /api/stores/:storeId/rating`
- `PUT /api/stores/:storeId/rating`

### Owner
- `GET /api/owner/store/:storeId/ratings`
- `GET /api/owner/store/:storeId/summary`

## Validation Rules
- Name: 20-60 characters
- Address: maximum 400 characters
- Password: 8-16 characters with at least one uppercase letter and one special character
- Valid email format required

## Roles
- `admin` - Create users, stores, and view dashboard stats
- `user` - Search stores, submit and update ratings
- `owner` - View ratings and summary for a store

## Notes
- Admin registration is only available via API or direct database entry.
- Normal users can self-register using the frontend.
- Store owners must be created by an admin or via the API.
