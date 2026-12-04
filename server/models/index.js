const { isNativeSQLEnabled, sequelize } = require('../config/db');

let models;

if (isNativeSQLEnabled && sequelize) {
  try {
    const User = require('./User');
    const TiffinPlan = require('./TiffinPlan');
    const MenuItem = require('./MenuItem');
    const Order = require('./Order');
    const Subscription = require('./Subscription');
    const Payment = require('./Payment');
    const Coupon = require('./Coupon');
    const Review = require('./Review');
    const CustomPlanRequest = require('./CustomPlanRequest');
    const Enquiry = require('./Enquiry');
    const Delivery = require('./Delivery');
    const Notification = require('./Notification');

    // Define Relationships / Associations
    User.hasMany(Order, { foreignKey: 'userId', as: 'orders' });
    Order.belongsTo(User, { foreignKey: 'userId', as: 'user' });

    User.hasMany(Subscription, { foreignKey: 'userId', as: 'subscriptions' });
    Subscription.belongsTo(User, { foreignKey: 'userId', as: 'user' });

    Order.hasMany(Subscription, { foreignKey: 'orderId', as: 'subscriptions' });
    Subscription.belongsTo(Order, { foreignKey: 'orderId', as: 'order' });

    TiffinPlan.hasMany(Subscription, { foreignKey: 'planId', as: 'subscriptions' });
    Subscription.belongsTo(TiffinPlan, { foreignKey: 'planId', as: 'plan' });

    User.hasMany(CustomPlanRequest, { foreignKey: 'userId', as: 'customRequests' });
    CustomPlanRequest.belongsTo(User, { foreignKey: 'userId', as: 'user' });

    User.hasMany(Review, { foreignKey: 'userId', as: 'reviews' });
    Review.belongsTo(User, { foreignKey: 'userId', as: 'user' });

    User.hasMany(Payment, { foreignKey: 'userId', as: 'payments' });
    Payment.belongsTo(User, { foreignKey: 'userId', as: 'user' });

    Order.hasMany(Payment, { foreignKey: 'orderId', as: 'payments' });
    Payment.belongsTo(Order, { foreignKey: 'orderId', as: 'order' });

    User.hasMany(Delivery, { foreignKey: 'userId', as: 'deliveries' });
    Delivery.belongsTo(User, { foreignKey: 'userId', as: 'user' });

    Subscription.hasMany(Delivery, { foreignKey: 'subscriptionId', as: 'deliveries' });
    Delivery.belongsTo(Subscription, { foreignKey: 'subscriptionId', as: 'subscription' });

    User.hasMany(Notification, { foreignKey: 'userId', as: 'notifications' });
    Notification.belongsTo(User, { foreignKey: 'userId', as: 'user' });

    const syncDatabase = async () => {
      try {
        await sequelize.sync();
        console.log('✅ SQL Database tables synchronized successfully.');
      } catch (error) {
        console.error('❌ SQL Database sync error:', error.message);
      }
    };

    models = {
      sequelize,
      syncDatabase,
      User,
      TiffinPlan,
      MenuItem,
      Order,
      Subscription,
      Payment,
      Coupon,
      Review,
      CustomPlanRequest,
      Enquiry,
      Delivery,
      Notification,
    };
  } catch (err) {
    console.warn('⚠️ Native Sequelize setup warning, switching to JSON-SQL engine:', err.message);
    const jsonSqlStore = require('./jsonSqlStore');
    models = {
      sequelize: null,
      syncDatabase: async () => {
        jsonSqlStore.loadDatabase();
        console.log('✅ JSON-SQL persistent database ready.');
      },
      ...jsonSqlStore,
    };
  }
} else {
  const jsonSqlStore = require('./jsonSqlStore');
  models = {
    sequelize: null,
    syncDatabase: async () => {
      jsonSqlStore.loadDatabase();
      console.log('✅ JSON-SQL persistent database ready.');
    },
    ...jsonSqlStore,
  };
}

module.exports = models;
