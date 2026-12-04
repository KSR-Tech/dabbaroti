module.exports = {
  up: async (queryInterface, Sequelize) => {
    const tables = await queryInterface.showAllTables();
    const exists = tables.some(t => {
      const name = typeof t === 'object' ? (t.tableName || Object.values(t)[0]) : t;
      return String(name).toLowerCase() === 'orders';
    });
    if (exists) return;

    await queryInterface.createTable('Orders', {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
      },
      orderNumber: {
        type: Sequelize.STRING,
        allowNull: false,
        unique: true,
      },
      userId: {
        type: Sequelize.INTEGER,
        allowNull: false,
      },
      items: {
        type: Sequelize.JSON,
        allowNull: false,
      },
      deliveryAddress: {
        type: Sequelize.JSON,
        allowNull: false,
      },
      deliverySlot: {
        type: Sequelize.JSON,
      },
      deliveryInstructions: {
        type: Sequelize.TEXT,
      },
      subtotal: {
        type: Sequelize.INTEGER,
        allowNull: false,
      },
      deliveryFee: {
        type: Sequelize.INTEGER,
        defaultValue: 0,
      },
      discount: {
        type: Sequelize.INTEGER,
        defaultValue: 0,
      },
      couponCode: {
        type: Sequelize.STRING,
      },
      totalAmount: {
        type: Sequelize.INTEGER,
        allowNull: false,
      },
      paymentMethod: {
        type: Sequelize.STRING,
        defaultValue: 'razorpay',
      },
      paymentStatus: {
        type: Sequelize.STRING,
        defaultValue: 'pending',
      },
      razorpayOrderId: {
        type: Sequelize.STRING,
      },
      razorpayPaymentId: {
        type: Sequelize.STRING,
      },
      orderStatus: {
        type: Sequelize.STRING,
        defaultValue: 'confirmed',
      },
      createdAt: {
        type: Sequelize.DATE,
        allowNull: false,
      },
      updatedAt: {
        type: Sequelize.DATE,
        allowNull: false,
      },
    });
  },

  down: async (queryInterface) => {
    await queryInterface.dropTable('Orders');
  },
};
