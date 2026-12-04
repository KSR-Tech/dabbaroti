const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const MenuItem = sequelize.define('MenuItem', {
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
  name: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  category: {
    type: DataTypes.STRING,
    allowNull: false, // 'breakfast', 'lunch', 'dinner', 'addon'
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: false,
  },
  price: {
    type: DataTypes.FLOAT,
    defaultValue: 0,
  },
  isVeg: {
    type: DataTypes.BOOLEAN,
    defaultValue: true,
  },
  dietaryTags: {
    type: DataTypes.JSON,
    defaultValue: [],
    get() {
      const raw = this.getDataValue('dietaryTags');
      if (typeof raw === 'string') {
        try { return JSON.parse(raw); } catch { return []; }
      }
      return raw || [];
    },
  },
  calories: {
    type: DataTypes.INTEGER,
    defaultValue: 350,
  },
  portion: {
    type: DataTypes.STRING,
    defaultValue: 'Standard Tiffin Box',
  },
  image: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  dayOfWeek: {
    type: DataTypes.JSON,
    defaultValue: ['Daily'],
    get() {
      const raw = this.getDataValue('dayOfWeek');
      if (typeof raw === 'string') {
        try { return JSON.parse(raw); } catch { return ['Daily']; }
      }
      return raw || ['Daily'];
    },
  },
  isAvailable: {
    type: DataTypes.BOOLEAN,
    defaultValue: true,
  },
}, {
  timestamps: true,
});

MenuItem.prototype.toJSON = function () {
  const values = { ...this.get() };
  values._id = this.id ? String(this.id) : null;
  return values;
};

module.exports = MenuItem;
