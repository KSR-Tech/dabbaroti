const express = require('express');
const router = express.Router();
const { Op } = require('sequelize');
const { Order, Subscription, Coupon, User, TiffinPlan, MenuItem, CustomPlanRequest } = require('../models');
const { protect, adminOnly } = require('../middleware/authMiddleware');
const { notifyUser, notifyAdmins } = require('../utils/notify');

const generateOrderNumber = () => 'DR-ORD-' + Date.now().toString().slice(-6) + Math.floor(100 + Math.random() * 900);
const generateSubNumber = () => 'SUB-DR-' + Date.now().toString().slice(-6) + Math.floor(100 + Math.random() * 900);

// @route   POST /api/orders
// @desc    Create new order & initialize subscription
// @access  Private
router.post('/', protect, async (req, res) => {
  try {
    const {
      items, deliveryAddress, deliverySlot, deliveryInstructions,
      couponCode, paymentMethod
    } = req.body;

    if (!items || items.length === 0) {
      return res.status(400).json({ success: false, message: 'Cart items cannot be empty' });
    }

    if (!deliveryAddress || !deliveryAddress.street || !deliveryAddress.pincode) {
      return res.status(400).json({ success: false, message: 'Valid delivery address is required' });
    }

    // Compute authoritative prices from DB records (never trust client-supplied prices)
    let subtotal = 0;
    const normalizedItems = [];

    for (const item of items) {
      const qty = Math.max(1, parseInt(item.quantity, 10) || 1);
      let unitPrice = null;
      let resolvedName = item.name || item.title;
      let resolvedType = item.type;
      let resolvedDuration = item.durationDays;
      let resolvedMealsPerDay = item.mealsPerDay;
      let resolvedIncludedMeals = item.selectedMeals;
      let resolvedPlanId = item.planId ? (Number(item.planId) || null) : null;

      if (item.itemType === 'plan' || item.type === 'weekly' || item.type === 'monthly') {
        const lookupId = Number(item.planId || item._id || item.id);
        const plan = lookupId ? await TiffinPlan.findByPk(lookupId) : null;
        if (!plan || plan.isActive === false) {
          return res.status(400).json({ success: false, message: 'Invalid or unavailable tiffin plan in cart' });
        }
        unitPrice = Number(plan.price);
        resolvedName = plan.title;
        resolvedType = plan.type;
        resolvedDuration = plan.durationDays;
        resolvedMealsPerDay = plan.mealsPerDay;
        resolvedIncludedMeals = plan.includedMeals;
        resolvedPlanId = plan.id;
      } else if (item.itemType === 'custom_plan') {
        const lookupId = Number(item.customPlanId || item._id || item.id);
        const customReq = lookupId ? await CustomPlanRequest.findOne({ where: { id: lookupId, userId: req.user.id } }) : null;
        if (!customReq || customReq.status !== 'approved') {
          return res.status(400).json({ success: false, message: 'Custom plan must be approved before ordering' });
        }
        unitPrice = Number(customReq.finalPrice || customReq.estimatedPrice);
      } else {
        const lookupId = Number(item.menuItemId || item._id || item.id);
        const menuItem = lookupId ? await MenuItem.findByPk(lookupId) : null;
        if (!menuItem || menuItem.isAvailable === false) {
          return res.status(400).json({ success: false, message: 'Invalid or unavailable menu item in cart' });
        }
        unitPrice = Number(menuItem.price);
        resolvedName = menuItem.name;
      }

      subtotal += unitPrice * qty;
      normalizedItems.push({
        ...item,
        name: resolvedName,
        type: resolvedType,
        planId: resolvedPlanId,
        durationDays: resolvedDuration,
        mealsPerDay: resolvedMealsPerDay,
        selectedMeals: resolvedIncludedMeals,
        price: unitPrice,
        quantity: qty
      });
    }

    // Check discount
    let discount = 0;
    if (couponCode) {
      const codeUpper = couponCode.toUpperCase().trim();
      const coupon = await Coupon.findOne({ where: { code: codeUpper, isActive: true } });

      if (coupon && subtotal >= (coupon.minOrderAmount || 0)) {
        discount = Math.min(coupon.maxDiscount || 500, Math.round((subtotal * coupon.discountPercent) / 100));
      }
    }

    // Free delivery on orders over ₹1000 or subscriptions
    const deliveryFee = subtotal > 1000 ? 0 : 40;
    const totalAmount = Math.max(0, subtotal - discount + deliveryFee);

    const orderNumber = generateOrderNumber();
    const isCod = paymentMethod === 'cod';

    const createdOrder = await Order.create({
      orderNumber,
      userId: req.user.id,
      items: normalizedItems,
      deliveryAddress,
      deliverySlot: deliverySlot || {
        breakfast: '07:30 AM - 08:30 AM',
        lunch: '12:00 PM - 01:30 PM',
        dinner: '07:30 PM - 09:00 PM'
      },
      deliveryInstructions: deliveryInstructions || '',
      subtotal,
      deliveryFee,
      discount,
      couponCode: couponCode || '',
      totalAmount,
      paymentMethod: paymentMethod || 'razorpay',
      paymentStatus: 'pending',
      orderStatus: isCod ? 'confirmed' : 'placed'
    });

    const createdSubscriptions = [];

    // Create subscriptions for plan items
    for (const item of normalizedItems) {
      if (item.itemType === 'plan' || item.type === 'weekly' || item.type === 'monthly' || item.itemType === 'custom_plan') {
        const duration = item.durationDays || (item.type === 'weekly' ? 7 : 30);
        const start = item.startDate ? new Date(item.startDate) : new Date();
        const end = item.endDate ? new Date(item.endDate) : new Date(start.getTime() + duration * 24 * 60 * 60 * 1000);

        const sub = await Subscription.create({
          subscriptionNumber: generateSubNumber(),
          userId: req.user.id,
          orderId: createdOrder.id,
          planId: item.planId ? (Number(item.planId) || null) : null,
          planTitle: item.name,
          planType: item.type || (duration <= 7 ? 'weekly' : 'monthly'),
          mealsPerDay: item.mealsPerDay || 2,
          selectedMeals: item.selectedMeals || ['lunch', 'dinner'],
          startDate: start,
          endDate: end,
          totalDays: duration,
          remainingDays: duration,
          deliveryAddress,
          deliverySlot: createdOrder.deliverySlot,
          status: 'active'
        });
        createdSubscriptions.push(sub);
      }
    }

    // Notify admin & customer about the new order & subscriptions
    const planSummary = createdSubscriptions.length > 0
      ? createdSubscriptions.map(s => s.planTitle).join(', ')
      : normalizedItems.map(i => i.name).join(', ');

    await notifyAdmins({
      type: 'order',
      title: `New Order ${createdOrder.orderNumber}`,
      message: `${req.user.name} placed order ${createdOrder.orderNumber} (${planSummary}) for ₹${createdOrder.totalAmount}.`,
      metadata: { orderId: createdOrder.id, orderNumber: createdOrder.orderNumber, amount: createdOrder.totalAmount }
    });

    await notifyUser(req.user.id, {
      type: 'subscription',
      title: createdSubscriptions.length > 0 ? 'Tiffin Subscription Confirmed!' : 'Order Confirmed!',
      message: `Your order ${createdOrder.orderNumber} (${planSummary}) for ₹${createdOrder.totalAmount} has been received.`,
      metadata: { orderId: createdOrder.id, orderNumber: createdOrder.orderNumber }
    });

    return res.status(201).json({
      success: true,
      order: createdOrder,
      subscriptions: createdSubscriptions
    });
  } catch (error) {
    console.error('Order creation error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   GET /api/orders/my-orders
// @desc    Get logged in user orders
// @access  Private
router.get('/my-orders', protect, async (req, res) => {
  try {
    const orders = await Order.findAll({
      where: { userId: req.user.id },
      order: [['createdAt', 'DESC']]
    });
    return res.json({ success: true, count: orders.length, data: orders });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   GET /api/orders/:id
// @desc    Get order details
// @access  Private
router.get('/:id', protect, async (req, res) => {
  try {
    const param = req.params.id;
    const isNum = !isNaN(param);
    const where = isNum
      ? { [Op.or]: [{ id: Number(param) }, { orderNumber: param }] }
      : { orderNumber: param };

    const order = await Order.findOne({
      where,
      include: [{ model: User, as: 'user', attributes: ['id', 'name', 'email', 'phone'] }]
    });

    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });
    return res.json({ success: true, data: order });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   GET /api/orders
// @desc    Admin get all orders
// @access  Private/Admin
router.get('/', protect, adminOnly, async (req, res) => {
  try {
    const orders = await Order.findAll({
      include: [{ model: User, as: 'user', attributes: ['id', 'name', 'email', 'phone'] }],
      order: [['createdAt', 'DESC']]
    });
    return res.json({ success: true, count: orders.length, data: orders });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   PUT /api/orders/:id/status
// @desc    Admin update order status
// @access  Private/Admin
router.put('/:id/status', protect, adminOnly, async (req, res) => {
  try {
    const { orderStatus, paymentStatus } = req.body;

    const order = await Order.findByPk(req.params.id);
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });

    if (orderStatus) order.orderStatus = orderStatus;
    if (paymentStatus) order.paymentStatus = paymentStatus;

    await order.save();
    return res.json({ success: true, data: order });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
