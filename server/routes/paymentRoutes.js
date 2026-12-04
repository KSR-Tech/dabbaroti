const express = require('express');
const router = express.Router();
const crypto = require('crypto');
const Razorpay = require('razorpay');
const { Op } = require('sequelize');
const { Order, Subscription, Payment } = require('../models');
const { protect } = require('../middleware/authMiddleware');
const { notifyUser, notifyAdmins } = require('../utils/notify');

let razorpayInstance = null;
try {
  if (process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET) {
    razorpayInstance = new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID,
      key_secret: process.env.RAZORPAY_KEY_SECRET,
    });
  }
} catch (err) {
  console.warn('Razorpay initialization note:', err.message);
}

// @route   POST /api/payments/razorpay/create-order
// @desc    Create Razorpay Order for checkout
// @access  Private
router.post('/razorpay/create-order', protect, async (req, res) => {
  try {
    const { amount, orderId } = req.body;
    if (!amount) {
      return res.status(400).json({ success: false, message: 'Amount is required' });
    }

    const options = {
      amount: Math.round(Number(amount) * 100), // amount in paise
      currency: 'INR',
      receipt: `rcpt_${Date.now()}`.slice(0, 40),
      notes: {
        orderId: orderId ? String(orderId) : '',
        userId: String(req.user.id)
      }
    };

    if (razorpayInstance && process.env.RAZORPAY_KEY_ID && !process.env.RAZORPAY_KEY_ID.includes('your_key')) {
      try {
        const rzpOrder = await razorpayInstance.orders.create(options);
        return res.json({
          success: true,
          keyId: process.env.RAZORPAY_KEY_ID,
          order: rzpOrder
        });
      } catch (rzpErr) {
        console.warn('Razorpay live createOrder failed, falling back to simulated order:', rzpErr.message);
      }
    }

    // High fidelity test/simulation order for seamless development & demo
    const simulatedOrderId = `order_sim_${Date.now()}`;
    return res.json({
      success: true,
      keyId: process.env.RAZORPAY_KEY_ID || 'rzp_test_dabbaroti2026',
      order: {
        id: simulatedOrderId,
        entity: 'order',
        amount: options.amount,
        amount_paid: 0,
        amount_due: options.amount,
        currency: 'INR',
        receipt: options.receipt,
        status: 'created',
        attempts: 0,
        created_at: Math.floor(Date.now() / 1000)
      }
    });
  } catch (error) {
    console.error('Create Razorpay order error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   POST /api/payments/razorpay/verify
// @desc    Verify payment signature and activate order/subscriptions
// @access  Private
router.post('/razorpay/verify', protect, async (req, res) => {
  try {
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      orderNumber,
      orderId
    } = req.body;

    let isSignatureValid = false;
    const allowSim = process.env.NODE_ENV !== 'production' || process.env.ALLOW_PAYMENT_SIMULATION === 'true';

    if (allowSim && razorpay_order_id && razorpay_order_id.startsWith('order_sim_')) {
      isSignatureValid = true;
    } else if (process.env.RAZORPAY_KEY_SECRET && razorpay_order_id && razorpay_payment_id && razorpay_signature) {
      const generatedSignature = crypto
        .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
        .update(`${razorpay_order_id}|${razorpay_payment_id}`)
        .digest('hex');

      const expectedBuf = Buffer.from(generatedSignature, 'utf8');
      const receivedBuf = Buffer.from(String(razorpay_signature), 'utf8');
      isSignatureValid = expectedBuf.length === receivedBuf.length && crypto.timingSafeEqual(expectedBuf, receivedBuf);
    }

    if (!isSignatureValid) {
      return res.status(400).json({ success: false, message: 'Invalid payment signature' });
    }

    // Update order status in SQL database (scoped to authenticated user)
    const param = orderId || orderNumber;
    if (!param) {
      return res.status(400).json({ success: false, message: 'Order identifier is required' });
    }
    const isNum = !isNaN(param);
    const where = isNum
      ? { userId: req.user.id, [Op.or]: [{ id: Number(param) }, { orderNumber: String(param) }] }
      : { userId: req.user.id, orderNumber: String(param) };

    const order = await Order.findOne({ where });
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found for this user' });
    }

    order.paymentStatus = 'paid';
    order.orderStatus = 'confirmed';
    order.razorpayOrderId = razorpay_order_id || '';
    order.razorpayPaymentId = razorpay_payment_id || '';
    await order.save();

    // Activate linked subscriptions
    await Subscription.update(
      { status: 'active' },
      { where: { orderId: order.id, userId: req.user.id } }
    );

    // Record payment
    await Payment.create({
      orderId: order.id,
      userId: req.user.id,
      amount: order.totalAmount,
      currency: 'INR',
      method: 'razorpay',
      status: 'captured',
      razorpayOrderId: razorpay_order_id,
      razorpayPaymentId: razorpay_payment_id,
      razorpaySignature: razorpay_signature
    });

    // Notify admin & customer about verified payment
    await notifyAdmins({
      type: 'payment',
      title: `Payment Received (₹${order.totalAmount})`,
      message: `${req.user.name} paid ₹${order.totalAmount} via Razorpay for order ${order.orderNumber}.`,
      metadata: { orderId: order.id, orderNumber: order.orderNumber, amount: order.totalAmount }
    });

    await notifyUser(req.user.id, {
      type: 'payment',
      title: 'Payment Confirmed & Subscription Active',
      message: `Payment of ₹${order.totalAmount} for order ${order.orderNumber} is verified. Your tiffin subscription is active!`,
      metadata: { orderId: order.id, orderNumber: order.orderNumber }
    });

    return res.json({
      success: true,
      message: 'Payment verified and subscription activated successfully!',
      paymentId: razorpay_payment_id
    });
  } catch (error) {
    console.error('Payment verification error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   GET /api/payments/my-payments
// @desc    Get logged in customer's payment history and monthly balance summary
// @access  Private
router.get('/my-payments', protect, async (req, res) => {
  try {
    const payments = await Payment.findAll({
      where: { userId: req.user.id },
      order: [['createdAt', 'DESC']]
    });

    const orders = await Order.findAll({
      where: { userId: req.user.id },
      order: [['createdAt', 'DESC']]
    });

    const totalBilled = orders
      .filter(o => o.orderStatus !== 'cancelled')
      .reduce((sum, o) => sum + (Number(o.totalAmount) || 0), 0);

    // Count captured payments + paid COD orders without duplicate Payment rows
    const capturedPaymentsTotal = payments
      .filter(p => p.status === 'captured')
      .reduce((sum, p) => sum + (Number(p.amount) || 0), 0);

    const paidOrderIdsWithPayment = new Set(payments.filter(p => p.status === 'captured').map(p => Number(p.orderId)));
    const codPaidOrdersTotal = orders
      .filter(o => o.paymentStatus === 'paid' && !paidOrderIdsWithPayment.has(Number(o.id)))
      .reduce((sum, o) => sum + (Number(o.totalAmount) || 0), 0);

    const totalPaid = capturedPaymentsTotal + codPaidOrdersTotal;
    const pendingBalance = Math.max(0, totalBilled - totalPaid);

    return res.json({
      success: true,
      count: payments.length,
      data: payments,
      summary: {
        totalBilled: Math.round(totalBilled),
        totalPaid: Math.round(totalPaid),
        pendingBalance: Math.round(pendingBalance),
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
