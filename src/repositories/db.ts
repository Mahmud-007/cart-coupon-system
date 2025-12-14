import { Cart, Coupon } from '../models/types';

// Simulating a database
export const db = {
  carts: new Map<string, Cart>(),
  coupons: new Map<string, Coupon>(),
  products: new Map<string, { id: string; name: string; price: number }>(), // Mock product DB
};

// Seed some data
db.products.set('p1', { id: 'p1', name: 'Laptop', price: 1000 });
db.products.set('p2', { id: 'p2', name: 'Mouse', price: 50 });
db.products.set('p3', { id: 'p3', name: 'Keyboard', price: 80 });
