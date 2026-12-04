const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const CustomPlanRequest = sequelize.define('CustomPlanRequest', {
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
  userId: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  email: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  phone: {
    type: DataTypes.STRING,
    allowNull: false,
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
  selectedDays: {
    type: DataTypes.JSON,
    defaultValue: [],
    get() {
      const raw = this.getDataValue('selectedDays');
      if (typeof raw === 'string') {
        try { return JSON.parse(raw); } catch { return []; }
      }
      return raw || [];
    },
  },
  dietaryType: {
    type: DataTypes.STRING,
    defaultValue: 'Veg',
  },
  spiceLevel: {
    type: DataTypes.STRING,
    defaultValue: 'Medium',
  },
  addOns: {
    type: DataTypes.JSON,
    defaultValue: [],
    get() {
      const raw = this.getDataValue('addOns');
      if (typeof raw === 'string') {
        try { return JSON.parse(raw); } catch { return []; }
      }
      return raw || [];
    },
  },
  specialInstructions: {
    type: DataTypes.TEXT,
    defaultValue: '',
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
  estimatedPrice: {
    type: DataTypes.FLOAT,
    allowNull: false,
  },
  approvedPrice: {
    type: DataTypes.FLOAT,
  },
  status: {
    type: DataTypes.STRING,
    defaultValue: 'pending', // 'pending', 'approved', 'rejected'
  },
  adminNotes: {
    type: DataTypes.TEXT,
    defaultValue: '',
  },
  reviewedBy: {
    type: DataTypes.INTEGER,
  },
  reviewedAt: {
    type: DataTypes.DATE,
  },
}, {
  timestamps: true,
});

CustomPlanRequest.prototype.toJSON = function () {
  const values = { ...this.get() };
  values._id = this.id ? String(this.id) : null;
  values.user = values.user || values.userId;
  return values;
};

module.exports = CustomPlanRequest;
