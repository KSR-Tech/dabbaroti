const express = require('express');
const router = express.Router();
const { Subscription, User } = require('../models');
const { protect, adminOnly } = require('../middleware/authMiddleware');
const { notifyUser, notifyAdmins } = require('../utils/notify');

// @route   GET /api/subscriptions/my-subscriptions
// @desc    Get customer's subscriptions
// @access  Private
router.get('/my-subscriptions', protect, async (req, res) => {
  try {
    const subs = await Subscription.findAll({
      where: { userId: req.user.id },
      order: [['createdAt', 'DESC']]
    });
    return res.json({ success: true, count: subs.length, data: subs });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   PUT /api/subscriptions/:id/pause
// @desc    Customer pause subscription
// @access  Private
router.put('/:id/pause', protect, async (req, res) => {
  try {
    const { pausedFrom, pausedUntil, reason } = req.body;

    const sub = await Subscription.findOne({ where: { id: req.params.id, userId: req.user.id } });
    if (!sub) return res.status(404).json({ success: false, message: 'Subscription not found' });

    sub.status = 'paused';
    const history = [...(sub.pauseHistory || [])];
    history.push({
      pausedFrom: pausedFrom ? new Date(pausedFrom) : new Date(),
      pausedUntil: pausedUntil ? new Date(pausedUntil) : new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
      reason: reason || 'Customer requested temporary pause'
    });
    sub.pauseHistory = history;

    await sub.save();

    await notifyAdmins({
      type: 'subscription',
      title: 'Subscription Paused',
      message: `${req.user.name} paused subscription ${sub.subscriptionNumber} (${sub.planTitle}). Reason: ${reason || 'Not specified'}.`,
      metadata: { subscriptionId: sub.id, subscriptionNumber: sub.subscriptionNumber }
    });
    await notifyUser(req.user.id, {
      type: 'subscription',
      title: 'Subscription Paused',
      message: `Your subscription ${sub.subscriptionNumber} (${sub.planTitle}) has been paused.`,
      metadata: { subscriptionId: sub.id }
    });

    return res.json({ success: true, message: 'Subscription paused successfully', data: sub });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   PUT /api/subscriptions/:id/resume
// @desc    Customer resume subscription
// @access  Private
router.put('/:id/resume', protect, async (req, res) => {
  try {
    const sub = await Subscription.findOne({ where: { id: req.params.id, userId: req.user.id } });
    if (!sub) return res.status(404).json({ success: false, message: 'Subscription not found' });

    sub.status = 'active';
    await sub.save();

    await notifyAdmins({
      type: 'subscription',
      title: 'Subscription Resumed',
      message: `${req.user.name} resumed subscription ${sub.subscriptionNumber} (${sub.planTitle}).`,
      metadata: { subscriptionId: sub.id, subscriptionNumber: sub.subscriptionNumber }
    });
    await notifyUser(req.user.id, {
      type: 'subscription',
      title: 'Subscription Resumed',
      message: `Your subscription ${sub.subscriptionNumber} (${sub.planTitle}) is active again!`,
      metadata: { subscriptionId: sub.id }
    });

    return res.json({ success: true, message: 'Subscription resumed successfully', data: sub });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   PUT /api/subscriptions/:id/cancel
// @desc    Customer cancel subscription
// @access  Private
router.put('/:id/cancel', protect, async (req, res) => {
  try {
    const sub = await Subscription.findOne({ where: { id: req.params.id, userId: req.user.id } });
    if (!sub) return res.status(404).json({ success: false, message: 'Subscription not found' });

    sub.status = 'cancelled';
    await sub.save();

    await notifyAdmins({
      type: 'subscription',
      title: 'Subscription Cancelled',
      message: `${req.user.name} cancelled subscription ${sub.subscriptionNumber} (${sub.planTitle}).`,
      metadata: { subscriptionId: sub.id, subscriptionNumber: sub.subscriptionNumber }
    });
    await notifyUser(req.user.id, {
      type: 'subscription',
      title: 'Subscription Cancelled',
      message: `Your subscription ${sub.subscriptionNumber} (${sub.planTitle}) has been cancelled.`,
      metadata: { subscriptionId: sub.id }
    });

    return res.json({ success: true, message: 'Subscription cancelled', data: sub });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   GET /api/subscriptions
// @desc    Admin get all subscriptions
// @access  Private/Admin
router.get('/', protect, adminOnly, async (req, res) => {
  try {
    const subs = await Subscription.findAll({
      include: [{ model: User, as: 'user', attributes: ['id', 'name', 'email', 'phone'] }],
      order: [['createdAt', 'DESC']]
    });
    return res.json({ success: true, count: subs.length, data: subs });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   PUT /api/subscriptions/:id/admin-update
// @desc    Admin update subscription status, remainingDays, endDate, or totalDays
// @access  Private/Admin
router.put('/:id/admin-update', protect, adminOnly, async (req, res) => {
  try {
    const sub = await Subscription.findByPk(req.params.id);
    if (!sub) return res.status(404).json({ success: false, message: 'Subscription not found' });

    const { status, remainingDays, totalDays, endDate, startDate, selectedMeals } = req.body;
    if (status && ['active', 'paused', 'completed', 'cancelled'].includes(status)) {
      sub.status = status;
    }
    if (remainingDays !== undefined) sub.remainingDays = Math.max(0, Number(remainingDays));
    if (totalDays !== undefined) sub.totalDays = Math.max(1, Number(totalDays));
    if (endDate) sub.endDate = new Date(endDate);
    if (startDate) sub.startDate = new Date(startDate);
    if (Array.isArray(selectedMeals)) sub.selectedMeals = selectedMeals;

    await sub.save();

    await notifyUser(sub.userId, {
      type: 'subscription',
      title: 'Subscription Updated by Admin',
      message: `Your subscription ${sub.subscriptionNumber} (${sub.planTitle}) was updated. Status: ${sub.status}, Remaining days: ${sub.remainingDays}.`,
      metadata: { subscriptionId: sub.id }
    });

    return res.json({ success: true, data: sub });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
