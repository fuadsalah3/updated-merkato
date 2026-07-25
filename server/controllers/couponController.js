import { supabase, generateUUID } from '../config/supabase.js';

// Validate and apply coupon
export const validateCoupon = async (req, res) => {
  try {
    const { code, subtotal, cartItems } = req.body;

    if (!code || !subtotal) {
      return res.status(400).json({
        success: false,
        message: 'Coupon code and subtotal are required',
      });
    }

    const { data: coupon, error } = await supabase
      .from('coupons')
      .select('*')
      .eq('code', code.toUpperCase())
      .eq('is_active', true)
      .single();

    if (error || !coupon) {
      return res.status(404).json({
        success: false,
        message: 'Invalid coupon code',
      });
    }

    // Check expiry
    if (coupon.expiry_date && new Date(coupon.expiry_date) < new Date()) {
      return res.status(400).json({ success: false, message: 'Coupon has expired' });
    }

    // Check usage limit
    if (coupon.usage_limit && coupon.used_count >= coupon.usage_limit) {
      return res.status(400).json({ success: false, message: 'Coupon usage limit reached' });
    }

    // Check min purchase
    if (coupon.min_purchase && subtotal < coupon.min_purchase) {
      return res.status(400).json({
        success: false,
        message: `Minimum purchase of ${coupon.min_purchase} ETB required`,
      });
    }

    // Calculate discount
    let discount = 0;
    if (coupon.discount_type === 'percentage') {
      discount = Math.round((subtotal * coupon.discount_value) / 100);
      if (coupon.max_discount && discount > coupon.max_discount) {
        discount = coupon.max_discount;
      }
    } else {
      discount = Math.min(coupon.discount_value, subtotal);
    }

    res.json({
      success: true,
      message: 'Coupon applied successfully',
      data: {
        couponId: coupon.id,
        code: coupon.code,
        description: coupon.description,
        discountType: coupon.discount_type,
        discountValue: coupon.discount_value,
        discount,
        newTotal: subtotal - discount,
      },
    });
  } catch (error) {
    console.error('validateCoupon error:', error);
    res.status(500).json({ success: false, message: 'Server error validating coupon' });
  }
};

// Create coupon (admin only)
export const createCoupon = async (req, res) => {
  try {
    const {
      code, description, discountType, discountValue,
      minPurchase, maxDiscount, expiryDate, usageLimit, applicableCategories,
    } = req.body;

    const { data: existing } = await supabase
      .from('coupons')
      .select('id')
      .eq('code', code.toUpperCase())
      .single();

    if (existing) {
      return res.status(400).json({ success: false, message: 'Coupon code already exists' });
    }

    const { data: coupon, error } = await supabase
      .from('coupons')
      .insert({
        id: generateUUID(),
        code: code.toUpperCase(),
        description,
        discount_type: discountType,
        discount_value: discountValue,
        min_purchase: minPurchase || 0,
        max_discount: maxDiscount,
        expiry_date: expiryDate,
        usage_limit: usageLimit,
        applicable_categories: applicableCategories || [],
        created_by: req.user.id,
      })
      .select()
      .single();

    if (error) throw error;

    res.status(201).json({
      success: true,
      message: 'Coupon created successfully',
      data: coupon,
    });
  } catch (error) {
    console.error('createCoupon error:', error);
    res.status(500).json({ success: false, message: 'Server error creating coupon' });
  }
};

// Get all coupons (admin only)
export const getAllCoupons = async (req, res) => {
  try {
    const { active, expired } = req.query;
    
    let query = supabase.from('coupons').select('*');
    
    if (active === 'true') {
      query = query.eq('is_active', true).gt('expiry_date', new Date().toISOString());
    } else if (expired === 'true') {
      query = query.lt('expiry_date', new Date().toISOString());
    }

    const { data: coupons, error } = await query.order('created_at', { ascending: false });
    if (error) throw error;

    res.json({ success: true, count: coupons.length, data: coupons });
  } catch (error) {
    console.error('getAllCoupons error:', error);
    res.status(500).json({ success: false, message: 'Server error fetching coupons' });
  }
};

// Get single coupon (admin only)
export const getCoupon = async (req, res) => {
  try {
    const { data: coupon, error } = await supabase
      .from('coupons')
      .select('*')
      .eq('id', req.params.id)
      .single();

    if (error || !coupon) {
      return res.status(404).json({ success: false, message: 'Coupon not found' });
    }

    res.json({ success: true, data: coupon });
  } catch (error) {
    console.error('getCoupon error:', error);
    res.status(500).json({ success: false, message: 'Server error fetching coupon' });
  }
};

// Update coupon (admin only)
export const updateCoupon = async (req, res) => {
  try {
    const { data: coupon, error } = await supabase
      .from('coupons')
      .update(req.body)
      .eq('id', req.params.id)
      .select()
      .single();

    if (error || !coupon) {
      return res.status(404).json({ success: false, message: 'Coupon not found' });
    }

    res.json({ success: true, message: 'Coupon updated successfully', data: coupon });
  } catch (error) {
    console.error('updateCoupon error:', error);
    res.status(500).json({ success: false, message: 'Server error updating coupon' });
  }
};

// Delete coupon (admin only)
export const deleteCoupon = async (req, res) => {
  try {
    const { error } = await supabase
      .from('coupons')
      .delete()
      .eq('id', req.params.id);

    if (error) throw error;

    res.json({ success: true, message: 'Coupon deleted successfully' });
  } catch (error) {
    console.error('deleteCoupon error:', error);
    res.status(500).json({ success: false, message: 'Server error deleting coupon' });
  }
};

// Increment coupon usage (called after successful order)
export const incrementCouponUsage = async (couponCode) => {
  try {
    const { data: coupon } = await supabase
      .from('coupons')
      .select('id, used_count')
      .eq('code', couponCode.toUpperCase())
      .single();

    if (coupon) {
      await supabase
        .from('coupons')
        .update({ used_count: (coupon.used_count || 0) + 1 })
        .eq('id', coupon.id);
    }
  } catch (error) {
    console.error('incrementCouponUsage error:', error);
  }
};
