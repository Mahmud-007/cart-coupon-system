import { CartService } from '../../src/services/CartService';
import { CouponService } from '../../src/services/CouponService';
import { db } from '../../src/repositories/db';
import { DiscountType } from '../../src/models/types';

describe('CartService', () => {
  beforeEach(() => {
    db.carts.clear();
    db.coupons.clear();
    db.products.clear();
    
    // Seed Product
    db.products.set('p1', { id: 'p1', name: 'Item 1', price: 100 });
    db.products.set('p2', { id: 'p2', name: 'Item 2', price: 50 });
  });

  test('should add item and calculate totals', async () => {
    const cart = CartService.createCart('user1');
    const updatedCart = await CartService.addItem(cart.id, 'p1', 2);
    
    expect(updatedCart.items.length).toBe(1);
    expect(updatedCart.subtotal).toBe(200);
    expect(updatedCart.total).toBe(200);
  });

  test('should apply manual coupon', async () => {
    const cart = CartService.createCart('user1');
    await CartService.addItem(cart.id, 'p1', 1); // 100

    const coupon = {
        code: 'SAVE10',
        discountType: DiscountType.FIXED,
        discountValue: 10,
        isAutoApplied: false,
        currentUses: 0,
        userUses: new Map(),
        rules: { startDate: new Date(), expiryDate: new Date(Date.now() + 100000) }
    };
    CouponService.createCoupon(coupon as any);

    const updatedCart = await CartService.applyCoupon(cart.id, 'SAVE10');
    expect(updatedCart.appliedCoupons).toContain('SAVE10');
    expect(updatedCart.discountTotal).toBe(10);
    expect(updatedCart.total).toBe(90);
  });

  test('should auto-apply auto coupon', async () => {
      // Coupon: Auto apply if total > 200
      const autoCoupon = {
          code: 'AUTO20',
          discountType: DiscountType.FIXED,
          discountValue: 20,
          isAutoApplied: true,
          currentUses: 0,
          userUses: new Map(),
          rules: { 
              startDate: new Date(), 
              expiryDate: new Date(Date.now() + 100000),
              minTotalPrice: 200 
          }
      };
      CouponService.createCoupon(autoCoupon as any);

      const cart = CartService.createCart('user1');
      await CartService.addItem(cart.id, 'p1', 1); // 100 - Not enough
      expect(CartService.getCart(cart.id)?.appliedCoupons).not.toContain('AUTO20');

      await CartService.addItem(cart.id, 'p1', 2); // 300 - Enough
      expect(CartService.getCart(cart.id)?.appliedCoupons).toContain('AUTO20');
      expect(CartService.getCart(cart.id)?.discountTotal).toBe(20);
  });
});
