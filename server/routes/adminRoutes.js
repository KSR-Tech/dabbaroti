const express = require('express');
const router = express.Router();
const { Order, Subscription, CustomPlanRequest, User, Payment, Delivery } = require('../models');
const { protect, adminOnly } = require('../middleware/authMiddleware');
const { notifyUser } = require('../utils/notify');

// @route   GET /api/admin/stats
// @desc    Get Admin Dashboard Overview Statistics & Reports
// @access  Private/Admin
router.get('/stats', protect, adminOnly, async (req, res) => {
  try {
    const totalOrders = await Order.count();
    const activeSubscriptions = await Subscription.count({ where: { status: 'active' } });
    const pendingCustomRequests = await CustomPlanRequest.count({ where: { status: 'pending' } });
    const totalCustomers = await User.count({ where: { role: 'customer' } });

    const allOrders = await Order.findAll();
    const allPayments = await Payment.findAll();
    const allSubs = await Subscription.findAll();
    const allDeliveries = await Delivery.findAll();

    const totalRevenue = allOrders
      .filter(o => o.paymentStatus === 'paid')
      .reduce((sum, o) => sum + (Number(o.totalAmount) || 0), 0);

    const totalBilled = allOrders
      .filter(o => o.orderStatus !== 'cancelled')
      .reduce((sum, o) => sum + (Number(o.totalAmount) || 0), 0);

    const capturedPayments = allPayments
      .filter(p => p.status === 'captured')
      .reduce((sum, p) => sum + (Number(p.amount) || 0), 0);

    const paidOrderIdsWithPayment = new Set(allPayments.filter(p => p.status === 'captured').map(p => Number(p.orderId)));
    const paidWithoutPaymentRow = allOrders
      .filter(o => o.paymentStatus === 'paid' && !paidOrderIdsWithPayment.has(Number(o.id)))
      .reduce((sum, o) => sum + (Number(o.totalAmount) || 0), 0);

    const totalCollected = capturedPayments + paidWithoutPaymentRow;
    const totalPendingPayments = Math.max(0, totalBilled - totalCollected);

    const todayStr = new Date().toISOString().split('T')[0];
    const currentMonthPrefix = todayStr.slice(0, 7);

    const todaysDeliveries = allDeliveries.filter(d => d.deliveryDate === todayStr && d.status === 'delivered').length;
    const monthlyDeliveries = allDeliveries.filter(d => String(d.deliveryDate).startsWith(currentMonthPrefix) && d.status === 'delivered').length;

    const sevenDaysFromNow = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    const renewalsDueThisWeek = allSubs.filter(s => {
      if (s.status !== 'active') return false;
      const end = new Date(s.endDate);
      return end <= sevenDaysFromNow;
    }).length;

    const recentOrders = await Order.findAll({
      include: [{ model: User, as: 'user', attributes: ['id', 'name', 'email'] }],
      order: [['createdAt', 'DESC']],
      limit: 5
    });

    return res.json({
      success: true,
      data: {
        totalRevenue: Math.round(totalRevenue),
        totalBilled: Math.round(totalBilled),
        totalCollected: Math.round(totalCollected),
        totalPendingPayments: Math.round(totalPendingPayments),
        totalOrders,
        activeSubscriptions,
        pendingCustomRequests,
        totalCustomers,
        todaysDeliveries,
        monthlyDeliveries,
        renewalsDueThisWeek,
        recentOrders
      }
    });
  } catch (error) {
    console.error('Admin stats error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   GET /api/admin/users
// @desc    Get all users list with summary metrics
// @access  Private/Admin
router.get('/users', protect, adminOnly, async (req, res) => {
  try {
    const users = await User.findAll({
      attributes: { exclude: ['password'] },
      order: [['createdAt', 'DESC']]
    });
    const allOrders = await Order.findAll();
    const allSubs = await Subscription.findAll();
    const allPayments = await Payment.findAll();

    const enriched = users.map(u => {
      const uid = Number(u.id);
      const userOrders = allOrders.filter(o => Number(o.userId) === uid && o.orderStatus !== 'cancelled');
      const userSubs = allSubs.filter(s => Number(s.userId) === uid);
      const userPayments = allPayments.filter(p => Number(p.userId) === uid && p.status === 'captured');

      const totalBilled = userOrders.reduce((s, o) => s + (Number(o.totalAmount) || 0), 0);
      const paidPaymentOrderIds = new Set(userPayments.map(p => Number(p.orderId)));
      const paidFromPayments = userPayments.reduce((s, p) => s + (Number(p.amount) || 0), 0);
      const paidFromOrders = userOrders
        .filter(o => o.paymentStatus === 'paid' && !paidPaymentOrderIds.has(Number(o.id)))
        .reduce((s, o) => s + (Number(o.totalAmount) || 0), 0);
      const totalPaid = paidFromPayments + paidFromOrders;

      return {
        ...u.toJSON(),
        activeSubscriptionsCount: userSubs.filter(s => s.status === 'active').length,
        totalOrdersCount: userOrders.length,
        totalBilled: Math.round(totalBilled),
        totalPaid: Math.round(totalPaid),
        pendingBalance: Math.round(Math.max(0, totalBilled - totalPaid)),
      };
    });

    return res.json({ success: true, count: enriched.length, data: enriched });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   GET /api/admin/customers/:id/details
// @desc    Get complete customer details (orders, subscriptions, deliveries, payments, pending balance)
// @access  Private/Admin
router.get('/customers/:id/details', protect, adminOnly, async (req, res) => {
  try {
    const user = await User.findByPk(req.params.id, { attributes: { exclude: ['password'] } });
    if (!user) return res.status(404).json({ success: false, message: 'Customer not found' });

    const uid = Number(user.id);
    const [orders, subscriptions, payments, deliveries] = await Promise.all([
      Order.findAll({ where: { userId: uid }, order: [['createdAt', 'DESC']] }),
      Subscription.findAll({ where: { userId: uid }, order: [['createdAt', 'DESC']] }),
      Payment.findAll({ where: { userId: uid }, order: [['createdAt', 'DESC']] }),
      Delivery.findAll({ where: { userId: uid }, order: [['deliveryDate', 'DESC']] }),
    ]);

    const activeOrders = orders.filter(o => o.orderStatus !== 'cancelled');
    const totalBilled = activeOrders.reduce((s, o) => s + (Number(o.totalAmount) || 0), 0);
    const captured = payments.filter(p => p.status === 'captured');
    const paidOrderIds = new Set(captured.map(p => Number(p.orderId)));
    const totalPaid = captured.reduce((s, p) => s + (Number(p.amount) || 0), 0) +
      activeOrders.filter(o => o.paymentStatus === 'paid' && !paidOrderIds.has(Number(o.id)))
        .reduce((s, o) => s + (Number(o.totalAmount) || 0), 0);

    return res.json({
      success: true,
      data: {
        user,
        orders,
        subscriptions,
        payments,
        deliveries,
        summary: {
          totalBilled: Math.round(totalBilled),
          totalPaid: Math.round(totalPaid),
          pendingBalance: Math.round(Math.max(0, totalBilled - totalPaid)),
          deliveredTiffins: deliveries.filter(d => d.status === 'delivered').length,
        }
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   PUT /api/admin/users/:id
// @desc    Admin update customer info
// @access  Private/Admin
router.put('/users/:id', protect, adminOnly, async (req, res) => {
  try {
    const user = await User.findByPk(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    const { name, phone, role } = req.body;
    if (name) user.name = name;
    if (phone) user.phone = phone;
    if (role && ['customer', 'admin'].includes(role)) user.role = role;

    await user.save();
    return res.json({ success: true, data: user });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   GET /api/admin/payments
// @desc    Get all payments and per-customer monthly pending balances
// @access  Private/Admin
router.get('/payments', protect, adminOnly, async (req, res) => {
  try {
    const [payments, orders, users] = await Promise.all([
      Payment.findAll({ order: [['createdAt', 'DESC']] }),
      Order.findAll({ order: [['createdAt', 'DESC']] }),
      User.findAll({ attributes: { exclude: ['password'] } })
    ]);

    const userMap = {};
    users.forEach(u => { userMap[Number(u.id)] = u; });

    const orderMap = {};
    orders.forEach(o => { orderMap[Number(o.id)] = o; });

    const enrichedPayments = payments.map(p => ({
      ...p.toJSON(),
      user: userMap[Number(p.userId)] ? {
        id: userMap[Number(p.userId)].id,
        name: userMap[Number(p.userId)].name,
        email: userMap[Number(p.userId)].email,
        phone: userMap[Number(p.userId)].phone,
      } : null,
      orderNumber: orderMap[Number(p.orderId)]?.orderNumber || `#${p.orderId}`,
    }));

    const customerBalances = users
      .filter(u => u.role === 'customer')
      .map(u => {
        const uid = Number(u.id);
        const custOrders = orders.filter(o => Number(o.userId) === uid && o.orderStatus !== 'cancelled');
        const custPayments = payments.filter(p => Number(p.userId) === uid && p.status === 'captured');
        const paidOrderIds = new Set(custPayments.map(p => Number(p.orderId)));

        const totalBilled = custOrders.reduce((s, o) => s + (Number(o.totalAmount) || 0), 0);
        const totalPaid = custPayments.reduce((s, p) => s + (Number(p.amount) || 0), 0) +
          custOrders.filter(o => o.paymentStatus === 'paid' && !paidOrderIds.has(Number(o.id)))
            .reduce((s, o) => s + (Number(o.totalAmount) || 0), 0);

        return {
          userId: uid,
          name: u.name,
          email: u.email,
          phone: u.phone,
          totalBilled: Math.round(totalBilled),
          totalPaid: Math.round(totalPaid),
          pendingBalance: Math.round(Math.max(0, totalBilled - totalPaid)),
        };
      })
      .filter(c => c.totalBilled > 0 || c.pendingBalance > 0);

    return res.json({
      success: true,
      count: enrichedPayments.length,
      data: enrichedPayments,
      customerBalances,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   POST /api/admin/payments/record
// @desc    Admin records a manual/cash/UPI payment for an order
// @access  Private/Admin
router.post('/payments/record', protect, adminOnly, async (req, res) => {
  try {
    const { orderId, amount, method, referenceId } = req.body;
    if (!orderId || !amount) {
      return res.status(400).json({ success: false, message: 'orderId and amount are required' });
    }

    const order = await Order.findByPk(orderId);
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });

    const paymentAmount = Number(amount);
    if (isNaN(paymentAmount) || paymentAmount <= 0) {
      return res.status(400).json({ success: false, message: 'Valid positive amount is required' });
    }

    const payment = await Payment.create({
      orderId: order.id,
      userId: order.userId,
      amount: paymentAmount,
      currency: 'INR',
      method: method || 'cash',
      status: 'captured',
      razorpayOrderId: referenceId || `MANUAL-${Date.now()}`,
      razorpayPaymentId: referenceId || `CASH-${Date.now()}`,
    });

    const orderPayments = await Payment.findAll({ where: { orderId: order.id, status: 'captured' } });
    const totalPaidForOrder = orderPayments.reduce((s, p) => s + (Number(p.amount) || 0), 0);

    if (totalPaidForOrder >= Number(order.totalAmount)) {
      order.paymentStatus = 'paid';
      if (order.orderStatus === 'placed') order.orderStatus = 'confirmed';
      await order.save();
    }

    await notifyUser(order.userId, {
      type: 'payment',
      title: `Payment Recorded (₹${paymentAmount})`,
      message: `Your ${method || 'cash'} payment of ₹${paymentAmount} for order ${order.orderNumber} has been recorded.`,
      metadata: { orderId: order.id, orderNumber: order.orderNumber, amount: paymentAmount }
    });

    return res.status(201).json({ success: true, data: payment, orderPaymentStatus: order.paymentStatus });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
