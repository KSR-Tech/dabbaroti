const express = require('express');
const router = express.Router();
const { TiffinPlan } = require('../models');
const { protect, adminOnly } = require('../middleware/authMiddleware');

// @route   GET /api/plans
// @desc    Get all active tiffin plans (weekly, monthly)
// @access  Public
router.get('/', async (req, res) => {
  try {
    const { type } = req.query;
    const where = { isActive: true };
    if (type) where.type = type;

    const plans = await TiffinPlan.findAll({
      where,
      order: [['price', 'ASC']],
    });

    return res.json({ success: true, count: plans.length, data: plans });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   GET /api/plans/admin/all
// @desc    Get all tiffin plans including inactive (Admin)
// @access  Private/Admin
router.get('/admin/all', protect, adminOnly, async (req, res) => {
  try {
    const plans = await TiffinPlan.findAll({
      order: [['price', 'ASC']],
    });
    return res.json({ success: true, count: plans.length, data: plans });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   GET /api/plans/:id
// @desc    Get single tiffin plan
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const plan = await TiffinPlan.findByPk(req.params.id);
    if (!plan) return res.status(404).json({ success: false, message: 'Plan not found' });
    return res.json({ success: true, data: plan });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   POST /api/plans
// @desc    Create a new plan (Admin)
// @access  Private/Admin
router.post('/', protect, adminOnly, async (req, res) => {
  try {
    const { title, type, mealsPerDay, price, durationDays, description, features, includedMeals, image, badge } = req.body;

    const plan = await TiffinPlan.create({
      title,
      type,
      mealsPerDay: Number(mealsPerDay) || 2,
      price: Number(price),
      durationDays: Number(durationDays),
      description,
      features: features || [],
      includedMeals: includedMeals || ['lunch', 'dinner'],
      image: image || 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=800&q=80',
      badge: badge || '',
    });

    return res.status(201).json({ success: true, data: plan });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   PUT /api/plans/:id
// @desc    Update a plan (Admin)
// @access  Private/Admin
router.put('/:id', protect, adminOnly, async (req, res) => {
  try {
    const plan = await TiffinPlan.findByPk(req.params.id);
    if (!plan) return res.status(404).json({ success: false, message: 'Plan not found' });

    await plan.update(req.body);
    return res.json({ success: true, data: plan });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   DELETE /api/plans/:id
// @desc    Delete a plan (Admin)
// @access  Private/Admin
router.delete('/:id', protect, adminOnly, async (req, res) => {
  try {
    const plan = await TiffinPlan.findByPk(req.params.id);
    if (!plan) return res.status(404).json({ success: false, message: 'Plan not found' });

    await plan.destroy();
    return res.json({ success: true, message: 'Plan deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
