import { CouponService } from '../../src/services/CouponService';
import { db } from '../../src/repositories/db';
import { Coupon, DiscountType, Cart } from '../../src/models/types';

describe('CouponService', () => {
  beforeEach(() => {
    db.coupons.clear();
    db.carts.clear();
  });

  const validDate = new Date();
  validDate.setDate(validDate.getDate() + 10);
  const futureDate = new Date();
  futureDate.setDate(futureDate.getDate() + 20);
  const pastDate = new Date();
  pastDate.setDate(pastDate.getDate() - 1);

  const mockCoupon: Coupon = {
    code: 'TEST10',
    discountType: DiscountType.FIXED,
    discountValue: 10,
    isAutoApplied: false,
    currentUses: 0,
    userUses: new Map(),
    rules: {
      expiryDate: validDate,
      startDate: new Date(),
    }
  };

  const mockCart: Cart = {
    id: 'c1',
    userId: 'u1',
    items: [],
    subtotal: 100,
    discountTotal: 0,
    total: 100,
    appliedCoupons: []
  };

  test('should validate a correct coupon', () => {
    CouponService.createCoupon(mockCoupon);
    const result = CouponService.validateCoupon(mockCart, mockCoupon);
    expect(result.valid).toBe(true);
  });

  test('should invalidate expired coupon', () => {
    const expiredCoupon = { ...mockCoupon, code: 'EXPIRED', rules: { ...mockCoupon.rules, expiryDate: pastDate } };
    const result = CouponService.validateCoupon(mockCart, expiredCoupon);
    expect(result.valid).toBe(false);
    expect(result.reason).toContain('expired');
  });

  test('should invalidate if min cart size not met', () => {
      const constrainedCoupon = { ...mockCoupon, rules: { ...mockCoupon.rules, minCartSize: 5 } };
      // mockCart has 0 items
      const result = CouponService.validateCoupon(mockCart, constrainedCoupon);
      expect(result.valid).toBe(false);
      expect(result.reason).toContain('items required');
  });

  test('should calculate fixed discount', () => {
    const discount = CouponService.calculateDiscountAmount(mockCart, mockCoupon);
    expect(discount).toBe(10);
  });

  test('should calculate percentage discount', () => {
    const percentCoupon: Coupon = {
        ...mockCoupon,
        discountType: DiscountType.PERCENTAGE,
        discountValue: 10 // 10%
    };
    const discount = CouponService.calculateDiscountAmount(mockCart, percentCoupon);
    expect(discount).toBe(10); // 10% of 100
  });

  test('should cap percentage discount', () => {
      const cappedCoupon: Coupon = {
          ...mockCoupon,
          discountType: DiscountType.PERCENTAGE,
          discountValue: 50, // 50% of 100 = 50
          maxDiscountAmount: 20 // Cap at 20
      };
      const discount = CouponService.calculateDiscountAmount(mockCart, cappedCoupon);
      expect(discount).toBe(20);
  });
});
