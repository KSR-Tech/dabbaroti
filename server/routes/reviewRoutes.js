const express = require('express');
const router = express.Router();
const { Review } = require('../models');
const { protect } = require('../middleware/authMiddleware');

// @route   GET /api/reviews
// @desc    Get customer reviews
// @access  Public
router.get('/', async (req, res) => {
  try {
    const reviews = await Review.findAll({
      where: { isApproved: true },
      order: [['createdAt', 'DESC']],
      limit: 10
    });
    return res.json({ success: true, count: reviews.length, data: reviews });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   POST /api/reviews
// @desc    Submit a review
// @access  Private
router.post('/', protect, async (req, res) => {
  try {
    const { rating, comment, planName } = req.body;
    if (!rating || !comment) {
      return res.status(400).json({ success: false, message: 'Rating and comment are required' });
    }

    const created = await Review.create({
      userId: req.user.id,
      name: req.user.name,
      rating: Number(rating),
      comment,
      planName: planName || 'Tiffin Subscription',
      isApproved: true
    });

    return res.status(201).json({ success: true, data: created });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
