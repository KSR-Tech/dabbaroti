const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const Delivery = sequelize.define('Delivery', {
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
  subscriptionId: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  userId: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  deliveryDate: {
    type: DataTypes.DATEONLY,
    allowNull: false,
  },
  mealType: {
    type: DataTypes.STRING,
    allowNull: false, // 'breakfast', 'lunch', 'dinner'
  },
  status: {
    type: DataTypes.STRING,
    defaultValue: 'pending', // 'pending', 'delivered', 'missed', 'skipped'
  },
  deliveredBy: {
    type: DataTypes.STRING,
    defaultValue: '',
  },
  adminNotes: {
    type: DataTypes.TEXT,
    defaultValue: '',
  },
}, {
  timestamps: true,
});

Delivery.prototype.toJSON = function () {
  const values = { ...this.get() };
  values._id = this.id ? String(this.id) : null;
  return values;
};

module.exports = Delivery;
