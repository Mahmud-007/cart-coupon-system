export enum DiscountType {
  FIXED = 'FIXED',
  PERCENTAGE = 'PERCENTAGE',
}

export interface CouponRule {
  minCartSize?: number; // Minimum number of items
  minTotalPrice?: number; // Minimum subtotal
  productRestrictions?: string[]; // List of product IDs
  maxGlobalUses?: number;
  maxUserUses?: number;
  expiryDate: Date;
  startDate: Date;
}

export interface Coupon {
  code: string;
  discountType: DiscountType;
  discountValue: number; // Amount or Percentage
  maxDiscountAmount?: number; // Cap for percentage discount
  isAutoApplied: boolean;
  rules: CouponRule;
  currentUses: number;
  userUses: Map<string, number>; // valid for "per user" tracking. In real DB would be a separate table.
}

export interface CartItem {
  productId: string;
  name: string;
  price: number;
  quantity: number;
}

export interface Cart {
  id: string;
  userId: string;
  items: CartItem[];
  subtotal: number;
  discountTotal: number;
  total: number;
  appliedCoupons: string[]; // List of coupon codes
}
