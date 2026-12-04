const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const Payment = sequelize.define('Payment', {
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
  orderId: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  userId: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  amount: {
    type: DataTypes.FLOAT,
    allowNull: false,
  },
  currency: {
    type: DataTypes.STRING,
    defaultValue: 'INR',
  },
  method: {
    type: DataTypes.STRING,
    defaultValue: 'razorpay',
  },
  status: {
    type: DataTypes.STRING,
    defaultValue: 'created', // 'created', 'captured', 'failed'
  },
  razorpayOrderId: {
    type: DataTypes.STRING,
  },
  razorpayPaymentId: {
    type: DataTypes.STRING,
  },
  razorpaySignature: {
    type: DataTypes.STRING,
  },
}, {
  timestamps: true,
});

Payment.prototype.toJSON = function () {
  const values = { ...this.get() };
  values._id = this.id ? String(this.id) : null;
  return values;
};

module.exports = Payment;
