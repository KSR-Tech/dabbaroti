const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const TiffinPlan = sequelize.define('TiffinPlan', {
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
  title: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  type: {
    type: DataTypes.STRING,
    allowNull: false, // 'weekly', 'monthly', 'custom'
  },
  mealsPerDay: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 2,
  },
  price: {
    type: DataTypes.FLOAT,
    allowNull: false,
  },
  durationDays: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: false,
  },
  features: {
    type: DataTypes.JSON,
    defaultValue: [],
    get() {
      const raw = this.getDataValue('features');
      if (typeof raw === 'string') {
        try { return JSON.parse(raw); } catch { return []; }
      }
      return raw || [];
    },
  },
  includedMeals: {
    type: DataTypes.JSON,
    defaultValue: [],
    get() {
      const raw = this.getDataValue('includedMeals');
      if (typeof raw === 'string') {
        try { return JSON.parse(raw); } catch { return []; }
      }
      return raw || [];
    },
  },
  image: {
    type: DataTypes.STRING,
    defaultValue: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=800&q=80',
  },
  isPopular: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
  },
  badge: {
    type: DataTypes.STRING,
    defaultValue: '',
  },
  isActive: {
    type: DataTypes.BOOLEAN,
    defaultValue: true,
  },
}, {
  timestamps: true,
});

TiffinPlan.prototype.toJSON = function () {
  const values = { ...this.get() };
  values._id = this.id ? String(this.id) : null;
  return values;
};

module.exports = TiffinPlan;
