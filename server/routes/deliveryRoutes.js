const express = require('express');
const router = express.Router();
const { Delivery, Subscription, Notification, User } = require('../models');
const { protect, adminOnly } = require('../middleware/authMiddleware');

// Helper: get all admin user IDs for notifications
const getAdminIds = async () => {
  try {
    const admins = await User.findAll({ where: { role: 'admin' } });
    return admins.map(a => a.id);
  } catch { return []; }
};

// @route   POST /api/deliveries
// @desc    Admin marks a daily delivery for a subscription
// @access  Private/Admin
router.post('/', protect, adminOnly, async (req, res) => {
  try {
    const { subscriptionId, deliveryDate, mealType, status, deliveredBy, adminNotes } = req.body;

    if (!subscriptionId || !deliveryDate || !mealType) {
      return res.status(400).json({ success: false, message: 'subscriptionId, deliveryDate, and mealType are required' });
    }

    const sub = await Subscription.findByPk(subscriptionId);
    if (!sub) return res.status(404).json({ success: false, message: 'Subscription not found' });

    // Prevent duplicate delivery record for same sub+date+meal
    const existing = await Delivery.findOne({
      where: { subscriptionId, deliveryDate, mealType }
    });
    if (existing) {
      // Update existing delivery status
      existing.status = status || 'delivered';
      if (deliveredBy) existing.deliveredBy = deliveredBy;
      if (adminNotes) existing.adminNotes = adminNotes;
      await existing.save();

      return res.json({ success: true, message: 'Delivery record updated', data: existing });
    }

    const deliveryStatus = status || 'delivered';

    const delivery = await Delivery.create({
      subscriptionId,
      userId: sub.userId,
      deliveryDate,
      mealType,
      status: deliveryStatus,
      deliveredBy: deliveredBy || '',
      adminNotes: adminNotes || '',
    });

    // Update subscription remaining days (count unique delivered dates)
    if (deliveryStatus === 'delivered') {
      const allDeliveries = await Delivery.findAll({
        where: { subscriptionId, status: 'delivered' }
      });
      // Count unique delivered dates
      const uniqueDates = new Set(allDeliveries.map(d => d.deliveryDate));
      const deliveredDays = uniqueDates.size;
      sub.remainingDays = Math.max(0, sub.totalDays - deliveredDays);
      await sub.save();

      // Notify customer
      try {
        const mealLabel = mealType.charAt(0).toUpperCase() + mealType.slice(1);
        await Notification.create({
          userId: sub.userId,
          type: 'delivery',
          title: `${mealLabel} Delivered`,
          message: `Your ${mealLabel.toLowerCase()} for ${deliveryDate} has been delivered. ${sub.remainingDays} days remaining in your plan.`,
          metadata: { subscriptionId, deliveryDate, mealType }
        });
      } catch (e) { console.warn('Delivery notification error:', e.message); }
    }

    return res.status(201).json({ success: true, data: delivery });
  } catch (error) {
    console.error('Create delivery error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   POST /api/deliveries/bulk
// @desc    Admin marks all meals as delivered for a subscription on a date
// @access  Private/Admin
router.post('/bulk', protect, adminOnly, async (req, res) => {
  try {
    const { subscriptionId, deliveryDate, deliveredBy } = req.body;
    if (!subscriptionId || !deliveryDate) {
      return res.status(400).json({ success: false, message: 'subscriptionId and deliveryDate are required' });
    }

    const sub = await Subscription.findByPk(subscriptionId);
    if (!sub) return res.status(404).json({ success: false, message: 'Subscription not found' });

    const meals = sub.selectedMeals || ['lunch', 'dinner'];
    const created = [];

    for (const mealType of meals) {
      const existing = await Delivery.findOne({ where: { subscriptionId, deliveryDate, mealType } });
      if (existing) {
        existing.status = 'delivered';
        if (deliveredBy) existing.deliveredBy = deliveredBy;
        await existing.save();
        created.push(existing);
      } else {
        const d = await Delivery.create({
          subscriptionId,
          userId: sub.userId,
          deliveryDate,
          mealType,
          status: 'delivered',
          deliveredBy: deliveredBy || '',
        });
        created.push(d);
      }
    }

    // Update remaining days
    const allDeliveries = await Delivery.findAll({ where: { subscriptionId, status: 'delivered' } });
    const uniqueDates = new Set(allDeliveries.map(d => d.deliveryDate));
    sub.remainingDays = Math.max(0, sub.totalDays - uniqueDates.size);
    await sub.save();

    // Notify customer
    try {
      await Notification.create({
        userId: sub.userId,
        type: 'delivery',
        title: 'All Meals Delivered',
        message: `Your meals (${meals.join(', ')}) for ${deliveryDate} have been delivered. ${sub.remainingDays} days remaining.`,
        metadata: { subscriptionId, deliveryDate }
      });
    } catch (e) { console.warn('Bulk delivery notification error:', e.message); }

    return res.json({ success: true, count: created.length, data: created });
  } catch (error) {
    console.error('Bulk delivery error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   GET /api/deliveries/subscription/:subId
// @desc    Get all deliveries for a subscription
// @access  Private
router.get('/subscription/:subId', protect, async (req, res) => {
  try {
    const deliveries = await Delivery.findAll({
      where: { subscriptionId: req.params.subId },
      order: [['deliveryDate', 'DESC'], ['mealType', 'ASC']]
    });
    return res.json({ success: true, count: deliveries.length, data: deliveries });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   GET /api/deliveries/my-deliveries
// @desc    Customer gets their delivery history
// @access  Private
router.get('/my-deliveries', protect, async (req, res) => {
  try {
    const deliveries = await Delivery.findAll({
      where: { userId: req.user.id },
      order: [['deliveryDate', 'DESC'], ['mealType', 'ASC']]
    });
    return res.json({ success: true, count: deliveries.length, data: deliveries });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   GET /api/deliveries/summary/:subId
// @desc    Get delivery summary for a subscription (delivered count, remaining, pending payment)
// @access  Private
router.get('/summary/:subId', protect, async (req, res) => {
  try {
    const sub = await Subscription.findByPk(req.params.subId);
    if (!sub) return res.status(404).json({ success: false, message: 'Subscription not found' });

    const allDeliveries = await Delivery.findAll({ where: { subscriptionId: sub.id } });
    const delivered = allDeliveries.filter(d => d.status === 'delivered');
    const missed = allDeliveries.filter(d => d.status === 'missed');
    const skipped = allDeliveries.filter(d => d.status === 'skipped');

    const uniqueDeliveredDates = new Set(delivered.map(d => d.deliveryDate));
    const deliveredDays = uniqueDeliveredDates.size;
    const remainingDays = Math.max(0, sub.totalDays - deliveredDays);

    // Calculate per-day rate from order
    const { Order, Payment } = require('../models');
    let totalPlanPrice = 0;
    let totalPaid = 0;

    const order = sub.orderId ? await Order.findByPk(sub.orderId) : null;
    if (order) {
      totalPlanPrice = order.totalAmount || 0;
      const payments = await Payment.findAll({ where: { orderId: order.id, status: 'captured' } });
      totalPaid = payments.reduce((sum, p) => sum + (p.amount || 0), 0);
    }

    const perDayRate = sub.totalDays > 0 ? totalPlanPrice / sub.totalDays : 0;
    const consumed = Math.round(deliveredDays * perDayRate);
    const pendingPayment = Math.max(0, totalPlanPrice - totalPaid);

    return res.json({
      success: true,
      data: {
        subscriptionId: sub.id,
        planTitle: sub.planTitle,
        totalDays: sub.totalDays,
        deliveredDays,
        remainingDays,
        missedDays: missed.length,
        skippedDays: skipped.length,
        totalDeliveryRecords: allDeliveries.length,
        totalPlanPrice: Math.round(totalPlanPrice),
        totalPaid: Math.round(totalPaid),
        consumed: Math.round(consumed),
        pendingPayment: Math.round(pendingPayment),
        perDayRate: Math.round(perDayRate),
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   PUT /api/deliveries/:id
// @desc    Admin updates a delivery status
// @access  Private/Admin
router.put('/:id', protect, adminOnly, async (req, res) => {
  try {
    const delivery = await Delivery.findByPk(req.params.id);
    if (!delivery) return res.status(404).json({ success: false, message: 'Delivery not found' });

    const { status, deliveredBy, adminNotes } = req.body;
    if (status) delivery.status = status;
    if (deliveredBy !== undefined) delivery.deliveredBy = deliveredBy;
    if (adminNotes !== undefined) delivery.adminNotes = adminNotes;

    await delivery.save();

    // Recalculate remaining days on the subscription
    const sub = await Subscription.findByPk(delivery.subscriptionId);
    if (sub) {
      const allDelivered = await Delivery.findAll({
        where: { subscriptionId: sub.id, status: 'delivered' }
      });
      const uniqueDates = new Set(allDelivered.map(d => d.deliveryDate));
      sub.remainingDays = Math.max(0, sub.totalDays - uniqueDates.size);
      await sub.save();
    }

    return res.json({ success: true, data: delivery });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   GET /api/deliveries/today
// @desc    Admin gets today's delivery overview
// @access  Private/Admin
router.get('/today', protect, adminOnly, async (req, res) => {
  try {
    const today = new Date().toISOString().split('T')[0];

    // Get all active subscriptions
    const activeSubs = await Subscription.findAll({
      where: { status: 'active' },
      include: [{ model: User, as: 'user', attributes: ['id', 'name', 'email', 'phone'] }]
    });

    // Get today's existing delivery records
    const todaysDeliveries = await Delivery.findAll({
      where: { deliveryDate: today }
    });

    const deliveryMap = {};
    todaysDeliveries.forEach(d => {
      deliveryMap[`${d.subscriptionId}_${d.mealType}`] = d;
    });

    const summary = activeSubs.map(sub => {
      const meals = sub.selectedMeals || ['lunch', 'dinner'];
      const mealStatuses = meals.map(meal => ({
        meal,
        status: deliveryMap[`${sub.id}_${meal}`]?.status || 'pending',
        deliveryId: deliveryMap[`${sub.id}_${meal}`]?.id || null,
      }));

      return {
        subscriptionId: sub.id,
        subscriptionNumber: sub.subscriptionNumber,
        planTitle: sub.planTitle,
        customer: sub.user || { name: 'Unknown' },
        deliveryAddress: sub.deliveryAddress,
        meals: mealStatuses,
        allDelivered: mealStatuses.every(m => m.status === 'delivered'),
      };
    });

    const totalPending = summary.filter(s => !s.allDelivered).length;
    const totalDelivered = summary.filter(s => s.allDelivered).length;

    return res.json({
      success: true,
      date: today,
      totalActive: activeSubs.length,
      totalDelivered,
      totalPending,
      data: summary
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   GET /api/deliveries
// @desc    Admin gets all delivery records
// @access  Private/Admin
router.get('/', protect, adminOnly, async (req, res) => {
  try {
    const deliveries = await Delivery.findAll({
      order: [['deliveryDate', 'DESC'], ['mealType', 'ASC']],
      limit: 200
    });
    return res.json({ success: true, count: deliveries.length, data: deliveries });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
