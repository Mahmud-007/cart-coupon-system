import { Request, Response } from 'express';
import { CartService } from '../services/CartService';
import { CouponService } from '../services/CouponService';
import { DiscountType } from '../models/types';

export class CartController {
  
  static async createCart(req: Request, res: Response) {
    try {
      const { userId } = req.body;
      if (!userId) return res.status(400).json({ error: 'userId is required' });
      const cart = CartService.createCart(userId);
      res.status(201).json(cart);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }

  static async getCart(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const cart = CartService.getCart(id);
      if (!cart) return res.status(404).json({ error: 'Cart not found' });
      res.json(cart);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }

  static async addItem(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const { productId, quantity } = req.body;
      const cart = await CartService.addItem(id, productId, quantity);
      res.json(cart);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }

  static async updateItem(req: Request, res: Response) {
    try {
      const { id, productId } = req.params;
      const { quantity } = req.body;
      const cart = await CartService.updateItem(id, productId, quantity);
      res.json(cart);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }

  static async removeItem(req: Request, res: Response) {
    try {
        const { id, productId } = req.params;
        const cart = await CartService.removeItem(id, productId);
        res.json(cart);
    } catch (error: any) {
        res.status(400).json({ error: error.message });
    }
  }

  static async applyCoupon(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const { code } = req.body;
      const cart = await CartService.applyCoupon(id, code);
      res.json(cart);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }
}

export class CouponController {
    static async createCoupon(req: Request, res: Response) {
        try {
            // Basic validation provided by type system mostly, but in real app we validate body
            const { code, discountType, discountValue, rules, isAutoApplied } = req.body;
            
            // Defaulting helper
            const newCoupon = {
                code,
                discountType, // 'FIXED', 'PERCENTAGE'
                discountValue, 
                rules: {
                   ...rules,
                   startDate: new Date(rules.startDate),
                   expiryDate: new Date(rules.expiryDate)
                },
                isAutoApplied: !!isAutoApplied,
                currentUses: 0,
                userUses: new Map(),
            }
            
            if (DiscountType[discountType as keyof typeof DiscountType] === undefined) {
                 return res.status(400).json({ error: 'Invalid discount type' });
            }

            CouponService.createCoupon(newCoupon as any); 
            // In real code we'd check if exists
            
            res.status(201).json({ message: 'Coupon created', coupon: newCoupon });
        } catch(error: any) {
            res.status(500).json({ error: error.message });
        }
    }
}
