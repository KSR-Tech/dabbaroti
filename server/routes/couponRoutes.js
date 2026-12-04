const express = require('express');
const router = express.Router();
const { Coupon } = require('../models');
const { protect, adminOnly } = require('../middleware/authMiddleware');

// @route   POST /api/coupons/apply
// @desc    Apply and validate promo coupon
// @access  Public
router.post('/apply', async (req, res) => {
  try {
    const { code, cartAmount } = req.body;
    if (!code) {
      return res.status(400).json({ success: false, message: 'Please provide a coupon code' });
    }

    const upperCode = code.toUpperCase().trim();
    const coupon = await Coupon.findOne({ where: { code: upperCode, isActive: true } });

    if (!coupon) {
      return res.status(404).json({ success: false, message: 'Invalid or expired coupon code' });
    }

    if (coupon.validUntil && new Date(coupon.validUntil) < new Date()) {
      return res.status(400).json({ success: false, message: 'This coupon has expired' });
    }

    const subtotal = Number(cartAmount) || 0;
    if (subtotal < (coupon.minOrderAmount || 0)) {
      return res.status(400).json({
        success: false,
        message: `Coupon requires a minimum order value of ₹${coupon.minOrderAmount}`
      });
    }

    const rawDiscount = Math.round((subtotal * coupon.discountPercent) / 100);
    const discountAmount = Math.min(coupon.maxDiscount || 500, rawDiscount);

    return res.json({
      success: true,
      message: `Coupon ${upperCode} applied! You saved ₹${discountAmount}`,
      code: upperCode,
      discountPercent: coupon.discountPercent,
      discountAmount
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   GET /api/coupons
// @desc    Get all coupons (Admin)
// @access  Private/Admin
router.get('/', protect, adminOnly, async (req, res) => {
  try {
    const coupons = await Coupon.findAll({ order: [['createdAt', 'DESC']] });
    return res.json({ success: true, count: coupons.length, data: coupons });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   POST /api/coupons
// @desc    Create new coupon (Admin)
// @access  Private/Admin
router.post('/', protect, adminOnly, async (req, res) => {
  try {
    const { code, discountPercent, maxDiscount, minOrderAmount, validUntil } = req.body;
    if (!code || !discountPercent) {
      return res.status(400).json({ success: false, message: 'Code and discount percent are required' });
    }

    const upperCode = code.toUpperCase().trim();

    const created = await Coupon.create({
      code: upperCode,
      discountPercent: Number(discountPercent),
      maxDiscount: Number(maxDiscount) || 500,
      minOrderAmount: Number(minOrderAmount) || 500,
      validUntil: validUntil ? new Date(validUntil) : new Date(Date.now() + 60 * 24 * 60 * 60 * 1000)
    });

    return res.status(201).json({ success: true, data: created });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   DELETE /api/coupons/:id
// @desc    Delete coupon (Admin)
// @access  Private/Admin
router.delete('/:id', protect, adminOnly, async (req, res) => {
  try {
    const coupon = await Coupon.findByPk(req.params.id);
    if (!coupon) return res.status(404).json({ success: false, message: 'Coupon not found' });

    await coupon.destroy();
    return res.json({ success: true, message: 'Coupon deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
