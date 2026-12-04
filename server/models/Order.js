const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const Order = sequelize.define('Order', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  _id: {
    type: DataTypes.VIRTUAL,
    get() {
      return this.id ? String(this.id) : null;
    },
  },
  orderNumber: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true,
  },
  userId: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  items: {
    type: DataTypes.JSON,
    defaultValue: [],
    get() {
      const raw = this.getDataValue('items');
      if (typeof raw === 'string') {
        try { return JSON.parse(raw); } catch { return []; }
      }
      return raw || [];
    },
  },
  deliveryAddress: {
    type: DataTypes.JSON,
    allowNull: false,
    get() {
      const raw = this.getDataValue('deliveryAddress');
      if (typeof raw === 'string') {
        try { return JSON.parse(raw); } catch { return {}; }
      }
      return raw || {};
    },
  },
  deliverySlot: {
    type: DataTypes.JSON,
    defaultValue: {
      breakfast: '07:30 AM - 08:30 AM',
      lunch: '12:00 PM - 01:30 PM',
      dinner: '07:30 PM - 09:00 PM',
    },
    get() {
      const raw = this.getDataValue('deliverySlot');
      if (typeof raw === 'string') {
        try { return JSON.parse(raw); } catch { return {}; }
      }
      return raw || {};
    },
  },
  deliveryInstructions: {
    type: DataTypes.TEXT,
    defaultValue: '',
  },
  subtotal: {
    type: DataTypes.FLOAT,
    allowNull: false,
  },
  deliveryFee: {
    type: DataTypes.FLOAT,
    defaultValue: 0,
  },
  discount: {
    type: DataTypes.FLOAT,
    defaultValue: 0,
  },
  couponCode: {
    type: DataTypes.STRING,
    defaultValue: '',
  },
  totalAmount: {
    type: DataTypes.FLOAT,
    allowNull: false,
  },
  paymentMethod: {
    type: DataTypes.STRING,
    defaultValue: 'razorpay',
  },
  paymentStatus: {
    type: DataTypes.STRING,
    defaultValue: 'pending', // 'pending', 'paid', 'failed'
  },
  razorpayOrderId: {
    type: DataTypes.STRING,
    defaultValue: '',
  },
  razorpayPaymentId: {
    type: DataTypes.STRING,
    defaultValue: '',
  },
  orderStatus: {
    type: DataTypes.STRING,
    defaultValue: 'placed', // 'placed', 'confirmed', 'preparing', 'out_for_delivery', 'delivered', 'cancelled'
  },
}, {
  timestamps: true,
});

Order.prototype.toJSON = function () {
  const values = { ...this.get() };
  values._id = this.id ? String(this.id) : null;
  values.user = values.user || values.userId;
  return values;
};

module.exports = Order;
