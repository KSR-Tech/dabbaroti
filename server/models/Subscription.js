const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const Subscription = sequelize.define('Subscription', {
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
  subscriptionNumber: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true,
  },
  userId: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  orderId: {
    type: DataTypes.INTEGER,
    allowNull: true,
  },
  planId: {
    type: DataTypes.INTEGER,
    allowNull: true,
  },
  planTitle: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  planType: {
    type: DataTypes.STRING,
    allowNull: false, // 'weekly', 'monthly', 'custom'
  },
  mealsPerDay: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  selectedMeals: {
    type: DataTypes.JSON,
    defaultValue: [],
    get() {
      const raw = this.getDataValue('selectedMeals');
      if (typeof raw === 'string') {
        try { return JSON.parse(raw); } catch { return []; }
      }
      return raw || [];
    },
  },
  startDate: {
    type: DataTypes.DATE,
    allowNull: false,
  },
  endDate: {
    type: DataTypes.DATE,
    allowNull: false,
  },
  totalDays: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  remainingDays: {
    type: DataTypes.INTEGER,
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
    get() {
      const raw = this.getDataValue('deliverySlot');
      if (typeof raw === 'string') {
        try { return JSON.parse(raw); } catch { return {}; }
      }
      return raw || {};
    },
  },
  status: {
    type: DataTypes.STRING,
    defaultValue: 'active', // 'active', 'paused', 'completed', 'cancelled'
  },
  pauseHistory: {
    type: DataTypes.JSON,
    defaultValue: [],
    get() {
      const raw = this.getDataValue('pauseHistory');
      if (typeof raw === 'string') {
        try { return JSON.parse(raw); } catch { return []; }
      }
      return raw || [];
    },
  },
}, {
  timestamps: true,
});

Subscription.prototype.toJSON = function () {
  const values = { ...this.get() };
  values._id = this.id ? String(this.id) : null;
  values.user = values.user || values.userId;
  return values;
};

module.exports = Subscription;
