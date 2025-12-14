# Cart and Coupon Service

A robust REST API service for managing shopping carts and coupons, featuring dynamic rules, manual and auto-applied coupons, and swagger documentation.

## Features

- **Cart Management**: Add, update, remove items, and view cart totals.
- **Coupon System**:
  - Manual and Auto-applied coupons.
  - Fixed and Percentage discounts.
  - Complex rules: Expiry, Start Date, Min Cart Size, Min Total Price, Product Restrictions, Usage Limits.
- **API Documentation**: Integrated Swagger UI.
- **Testing**: Comprehensive Jest unit tests.

## Setup

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Run Tests**
   ```bash
   npm test
   ```

3. **Start Server**
   ```bash
   npm start
   ```

## Usage

Access the Swagger UI at: `http://localhost:3000/api-docs`

### Key Endpoints

- `POST /cart`: Create a new cart.
- `POST /cart/:id/items`: Add items.
- `POST /cart/:id/coupons`: Apply a manual coupon.
- `GET /cart/:id`: View cart totals and applied discounts.
- `POST /coupons`: Create a new coupon (Admin).

## Concurrency Note

This implementation uses an in-memory `Map` for storage. In a production environment with a database (e.g., Redis/Postgres), concurrency control for global coupon usage (e.g., "First 100 users only") should be handled using:
- **Database Transactions**: `UPDATE coupons SET uses = uses + 1 WHERE id = ? AND uses < max_uses`.
- **Distributed Locks**: To prevent race conditions during high-volume checkout.

Currently, the single-threaded nature of Node.js ensures atomic operations within synchronous blocks, but `async` points would require careful handling with a real DB.
