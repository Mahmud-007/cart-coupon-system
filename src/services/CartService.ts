import { Cart, CartItem, Coupon } from '../models/types';
import { db } from '../repositories/db';
import { CouponService } from './CouponService';

export class CartService {
  
  static createCart(userId: string): Cart {
    const cart: Cart = {
      id: `cart_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      userId,
      items: [],
      subtotal: 0,
      discountTotal: 0,
      total: 0,
      appliedCoupons: []
    };
    db.carts.set(cart.id, cart);
    return cart;
  }

  static getCart(cartId: string): Cart | undefined {
    return db.carts.get(cartId);
  }

  static async addItem(cartId: string, productId: string, quantity: number): Promise<Cart> {
    const cart = this.getCart(cartId);
    if (!cart) throw new Error('Cart not found');

    const product = db.products.get(productId);
    if (!product) throw new Error('Product not found');

    const existingItem = cart.items.find(i => i.productId === productId);
    if (existingItem) {
      existingItem.quantity += quantity;
    } else {
      cart.items.push({
        productId,
        name: product.name,
        price: product.price,
        quantity
      });
    }

    return this.recalculateCart(cart);
  }

  static async updateItem(cartId: string, productId: string, quantity: number): Promise<Cart> {
    const cart = this.getCart(cartId);
    if (!cart) throw new Error('Cart not found');

    if (quantity <= 0) {
      return this.removeItem(cartId, productId);
    }

    const item = cart.items.find(i => i.productId === productId);
    if (item) {
      item.quantity = quantity;
    }

    return this.recalculateCart(cart);
  }

  static async removeItem(cartId: string, productId: string): Promise<Cart> {
    const cart = this.getCart(cartId);
    if (!cart) throw new Error('Cart not found');

    cart.items = cart.items.filter(i => i.productId !== productId);
    return this.recalculateCart(cart);
  }

  static async applyCoupon(cartId: string, code: string): Promise<Cart> {
    const cart = this.getCart(cartId);
    if (!cart) throw new Error('Cart not found');

    const coupon = CouponService.getCoupon(code);
    if (!coupon) throw new Error('Coupon not found');

    // Basic Validation
    const validation = CouponService.validateCoupon(cart, coupon);
    if (!validation.valid) {
      throw new Error(validation.reason);
    }

    // Add to applied coupons if not already there (assuming 1 manual coupon for now, or multiple?)
    // Requirement says "applied coupons" (plural), but "General Coupon: Manual enters code".
    // Usually only 1 manual coupon allowed, but multiple auto.
    // Let's allow multiple for now if logic supports it, or restrict. 
    // Let's treat valid coupons as a list.
    if (!cart.appliedCoupons.includes(code)) {
        cart.appliedCoupons.push(code);
    }

    return this.recalculateCart(cart);
  }
  
  static async removeCoupon(cartId: string, code: string): Promise<Cart> {
      const cart = this.getCart(cartId);
      if (!cart) throw new Error('Cart not found');
      
      cart.appliedCoupons = cart.appliedCoupons.filter(c => c !== code);
      return this.recalculateCart(cart);
  }

  private static recalculateCart(cart: Cart): Cart {
    // 1. Calculate Subtotal
    cart.subtotal = cart.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);

    // 2. Process Auto-Applied Coupons (add them to appliedCoupons if valid and not present)
    // In efficient system, we index auto coupons. Here we iterate all.
    db.coupons.forEach(coupon => {
      if (coupon.isAutoApplied) {
        const validation = CouponService.validateCoupon(cart, coupon);
        if (validation.valid && !cart.appliedCoupons.includes(coupon.code)) {
          cart.appliedCoupons.push(coupon.code);
        } else if (!validation.valid && cart.appliedCoupons.includes(coupon.code)) {
           // Remove if no longer valid (e.g. cart size dropped)
           cart.appliedCoupons = cart.appliedCoupons.filter(c => c !== coupon.code);
        }
      }
    });

    // 3. Calculate Discounts
    let totalDiscount = 0;
    
    // Re-validate all applied coupons
    const validCoupons: string[] = [];
    
    for (const code of cart.appliedCoupons) {
      const coupon = CouponService.getCoupon(code);
      if (coupon) {
        const validation = CouponService.validateCoupon(cart, coupon);
        if (validation.valid) {
          validCoupons.push(code);
          totalDiscount += CouponService.calculateDiscountAmount(cart, coupon);
        } else {
            // Coupon no longer valid (e.g. criteria failed after update) - remove it
        }
      }
    }
    
    cart.appliedCoupons = validCoupons;
    cart.discountTotal = totalDiscount;
    cart.total = Math.max(0, cart.subtotal - cart.discountTotal);

    return cart;
  }
}
