module.exports = {
  up: async (queryInterface, Sequelize) => {
    const tables = await queryInterface.showAllTables();
    const exists = tables.some(t => {
      const name = typeof t === 'object' ? (t.tableName || Object.values(t)[0]) : t;
      return String(name).toLowerCase() === 'subscriptions';
    });
    if (exists) return;

    await queryInterface.createTable('Subscriptions', {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
      },
      subscriptionNumber: {
        type: Sequelize.STRING,
        allowNull: false,
        unique: true,
      },
      userId: {
        type: Sequelize.INTEGER,
        allowNull: false,
      },
      orderId: {
        type: Sequelize.INTEGER,
      },
      planId: {
        type: Sequelize.INTEGER,
      },
      planTitle: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      planType: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      mealsPerDay: {
        type: Sequelize.INTEGER,
        defaultValue: 2,
      },
      selectedMeals: {
        type: Sequelize.JSON,
      },
      startDate: {
        type: Sequelize.DATE,
        allowNull: false,
      },
      endDate: {
        type: Sequelize.DATE,
        allowNull: false,
      },
      totalDays: {
        type: Sequelize.INTEGER,
        allowNull: false,
      },
      remainingDays: {
        type: Sequelize.INTEGER,
        allowNull: false,
      },
      deliveryAddress: {
        type: Sequelize.JSON,
        allowNull: false,
      },
      deliverySlot: {
        type: Sequelize.JSON,
      },
      status: {
        type: Sequelize.STRING,
        defaultValue: 'active',
      },
      pauseHistory: {
        type: Sequelize.JSON,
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
    await queryInterface.dropTable('Subscriptions');
  },
};
