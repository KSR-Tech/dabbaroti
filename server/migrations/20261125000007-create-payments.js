module.exports = {
  up: async (queryInterface, Sequelize) => {
    const tables = await queryInterface.showAllTables();
    const exists = tables.some(t => {
      const name = typeof t === 'object' ? (t.tableName || Object.values(t)[0]) : t;
      return String(name).toLowerCase() === 'payments';
    });
    if (exists) return;

    await queryInterface.createTable('Payments', {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
      },
      userId: {
        type: Sequelize.INTEGER,
        allowNull: false,
      },
      orderId: {
        type: Sequelize.INTEGER,
      },
      amount: {
        type: Sequelize.INTEGER,
        allowNull: false,
      },
      currency: {
        type: Sequelize.STRING,
        defaultValue: 'INR',
      },
      paymentMethod: {
        type: Sequelize.STRING,
        defaultValue: 'razorpay',
      },
      paymentStatus: {
        type: Sequelize.STRING,
        defaultValue: 'created',
      },
      razorpayOrderId: {
        type: Sequelize.STRING,
      },
      razorpayPaymentId: {
        type: Sequelize.STRING,
      },
      razorpaySignature: {
        type: Sequelize.STRING,
      },
      errorMessage: {
        type: Sequelize.TEXT,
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
    await queryInterface.dropTable('Payments');
  },
};
