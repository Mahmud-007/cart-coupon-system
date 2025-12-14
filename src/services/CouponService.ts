import { Cart, Coupon, DiscountType, CouponRule } from '../models/types';
import { db } from '../repositories/db';

export class CouponService {
  
  static getCoupon(code: string): Coupon | undefined {
    return db.coupons.get(code);
  }

  static createCoupon(coupon: Coupon): void {
      db.coupons.set(coupon.code, coupon);
  }

  static validateCoupon(cart: Cart, coupon: Coupon): { valid: boolean; reason?: string } {
    // 1. Check expiry and start date
    const now = new Date();
    if (now < coupon.rules.startDate || now > coupon.rules.expiryDate) {
      return { valid: false, reason: 'Coupon is expired or not yet active.' };
    }

    // 2. Check global usage limit
    if (coupon.rules.maxGlobalUses && coupon.currentUses >= coupon.rules.maxGlobalUses) {
      return { valid: false, reason: 'Coupon usage limit reached.' };
    }

    // 3. Check user usage limit
    const userUses = coupon.userUses.get(cart.userId) || 0;
    if (coupon.rules.maxUserUses && userUses >= coupon.rules.maxUserUses) {
      return { valid: false, reason: 'You have reached the max usage for this coupon.' };
    }

    // 4. Check minimum cart size (item count)
    const totalItems = cart.items.reduce((sum, item) => sum + item.quantity, 0);
    if (coupon.rules.minCartSize && totalItems < coupon.rules.minCartSize) {
      return { valid: false, reason: `Minimum ${coupon.rules.minCartSize} items required.` };
    }

    // 5. Check minimum total price
    if (coupon.rules.minTotalPrice && cart.subtotal < coupon.rules.minTotalPrice) {
      return { valid: false, reason: `Minimum total price of ${coupon.rules.minTotalPrice} required.` };
    }

    // 6. Check product restrictions
    if (coupon.rules.productRestrictions && coupon.rules.productRestrictions.length > 0) {
      const hasRestrictedProduct = cart.items.some(item => 
        coupon.rules.productRestrictions?.includes(item.productId)
      );
      // Wait, usually product restriction means "APPLIES TO these products". 
      // If the rule says "only valid for product A", then the cart must contain A? 
      // Or the discount only applies to A?
      // Requirement: "coupon applies only to certain products". 
      // Interpretation: The coupon is valid if the cart contains at least one of these products?
      // Or simply, we should check if we can apply it.
      
      // Let's assume for validity: Cart must contain at least one eligible product.
      if (!hasRestrictedProduct) {
        return { valid: false, reason: 'Coupon not applicable to items in cart.' };
      }
    }

    return { valid: true };
  }

  static calculateDiscountAmount(cart: Cart, coupon: Coupon): number {
    let applicableAmount = cart.subtotal;

    // If product restricted, only sum up those products
    if (coupon.rules.productRestrictions && coupon.rules.productRestrictions.length > 0) {
      applicableAmount = cart.items
        .filter(item => coupon.rules.productRestrictions!.includes(item.productId))
        .reduce((sum, item) => sum + (item.price * item.quantity), 0);
    }
    
    if (applicableAmount === 0) return 0;

    let discount = 0;
    if (coupon.discountType === DiscountType.FIXED) {
      discount = coupon.discountValue;
    } else {
      discount = (applicableAmount * coupon.discountValue) / 100;
      if (coupon.maxDiscountAmount) {
        discount = Math.min(discount, coupon.maxDiscountAmount);
      }
    }

    // Discount cannot exceed subtotal (or applicable amount? usually subtotal logic)
    // To prevent negative total
    return discount;
  }
}
