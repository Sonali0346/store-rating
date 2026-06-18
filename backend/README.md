# Store Rating Management System

## Overview
Store Rating Management System is a full-stack application for managing stores, users, and ratings. It includes:
- Backend: Node.js, Express.js, PostgreSQL
- Frontend: React.js
- JWT Authentication and role-based access control
- Admin dashboard, user store search and rating, store owner reporting

## Features
- User roles: System Administrator, Normal User, Store Owner
- Registration and login
- JWT authentication
- Password hashing with bcrypt
- Admin can add users and stores, view users/stores, and see dashboard totals
- Normal users can view/search stores, submit ratings, and modify their ratings
- Store owners can view ratings for their store and average rating

## Project Structure
- `controllers/` - request handlers
- `routes/` - Express API routes
- `models/` - database models
- `middleware/` - auth and error handling
- `config/` - database configuration
- `utils/` - validation helpers
- `frontend/` - React application
- `sql/schema.sql` - PostgreSQL schema

## Getting Started

### Backend Setup
1. Install dependencies:
   ```bash
   npm install
   ```
2. Create a PostgreSQL database and update `.env` with your credentials.
3. Run SQL schema in `sql/schema.sql`.
4. Start the backend server:
   ```bash
   npm run dev
   ```

### Frontend Setup
1. Change into the frontend folder:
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

## API Endpoints
- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/admin/users`
- `POST /api/admin/users`
- `GET /api/admin/stores`
- `POST /api/admin/stores`
- `GET /api/admin/dashboard`
- `GET /api/stores`
- `POST /api/stores/:storeId/rating`
- `PUT /api/stores/:storeId/rating`
- `GET /api/owner/store/:storeId/ratings`
- `GET /api/owner/store/:storeId/summary`

## Validation Rules
- Name: 20-60 characters
- Address: maximum 400 characters
- Password: 8-16 characters with at least one uppercase and one special character
- Email validation enforced

## Notes
- Admin can create normal users and store owners.
- Normal users can rate stores and update their ratings.
- Store owners can only view star ratings for their own store.
