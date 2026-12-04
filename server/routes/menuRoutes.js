const express = require('express');
const router = express.Router();
const { MenuItem } = require('../models');
const { protect, adminOnly } = require('../middleware/authMiddleware');

// @route   GET /api/menu
// @desc    Get all menu items (filter by category, isVeg, day)
// @access  Public
router.get('/', async (req, res) => {
  try {
    const { category, isVeg, day } = req.query;

    const where = { isAvailable: true };
    if (category && category !== 'all') where.category = category;
    if (isVeg !== undefined) where.isVeg = isVeg === 'true';

    let items = await MenuItem.findAll({
      where,
      order: [['category', 'ASC'], ['name', 'ASC']],
    });

    if (day) {
      items = items.filter(i => {
        const d = i.dayOfWeek || [];
        return d.includes(day) || d.includes('Daily');
      });
    }

    return res.json({ success: true, count: items.length, data: items });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   GET /api/menu/admin/all
// @desc    Get all menu items including unavailable (Admin)
// @access  Private/Admin
router.get('/admin/all', protect, adminOnly, async (req, res) => {
  try {
    const items = await MenuItem.findAll({
      order: [['category', 'ASC'], ['name', 'ASC']],
    });
    return res.json({ success: true, count: items.length, data: items });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   GET /api/menu/:id
// @desc    Get single menu item
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const item = await MenuItem.findByPk(req.params.id);
    if (!item) return res.status(404).json({ success: false, message: 'Item not found' });
    return res.json({ success: true, data: item });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   POST /api/menu
// @desc    Create menu item (Admin)
// @access  Private/Admin
router.post('/', protect, adminOnly, async (req, res) => {
  try {
    const { name, category, description, price, isVeg, dietaryTags, calories, portion, image, dayOfWeek } = req.body;

    if (!name || !category || !description) {
      return res.status(400).json({ success: false, message: 'Name, category, and description are required' });
    }

    const created = await MenuItem.create({
      name,
      category,
      description,
      price: Number(price) || 0,
      isVeg: Boolean(isVeg),
      dietaryTags: dietaryTags || [],
      calories: Number(calories) || 350,
      portion: portion || 'Standard Portion',
      image: image || 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=800&q=80',
      dayOfWeek: dayOfWeek || ['Daily'],
      isAvailable: true
    });

    return res.status(201).json({ success: true, data: created });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   PUT /api/menu/:id
// @desc    Update menu item (Admin)
// @access  Private/Admin
router.put('/:id', protect, adminOnly, async (req, res) => {
  try {
    const item = await MenuItem.findByPk(req.params.id);
    if (!item) return res.status(404).json({ success: false, message: 'Item not found' });

    await item.update(req.body);
    return res.json({ success: true, data: item });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   DELETE /api/menu/:id
// @desc    Delete menu item (Admin)
// @access  Private/Admin
router.delete('/:id', protect, adminOnly, async (req, res) => {
  try {
    const item = await MenuItem.findByPk(req.params.id);
    if (!item) return res.status(404).json({ success: false, message: 'Item not found' });

    await item.destroy();
    return res.json({ success: true, message: 'Menu item deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
