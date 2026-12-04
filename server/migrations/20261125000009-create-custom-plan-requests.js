module.exports = {
  up: async (queryInterface, Sequelize) => {
    const tables = await queryInterface.showAllTables();
    const exists = tables.some(t => {
      const name = typeof t === 'object' ? (t.tableName || Object.values(t)[0]) : t;
      return String(name).toLowerCase() === 'customplanrequests';
    });
    if (exists) return;

    await queryInterface.createTable('CustomPlanRequests', {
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
      name: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      email: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      phone: {
        type: Sequelize.STRING,
        allowNull: false,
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
      mealsPerDay: {
        type: Sequelize.INTEGER,
        defaultValue: 2,
      },
      selectedMeals: {
        type: Sequelize.JSON,
      },
      selectedDays: {
        type: Sequelize.JSON,
      },
      dietaryType: {
        type: Sequelize.STRING,
        defaultValue: 'Veg',
      },
      spiceLevel: {
        type: Sequelize.STRING,
        defaultValue: 'Medium',
      },
      addOns: {
        type: Sequelize.JSON,
      },
      specialInstructions: {
        type: Sequelize.TEXT,
      },
      deliveryAddress: {
        type: Sequelize.JSON,
      },
      estimatedPrice: {
        type: Sequelize.INTEGER,
        defaultValue: 0,
      },
      approvedPrice: {
        type: Sequelize.INTEGER,
      },
      status: {
        type: Sequelize.STRING,
        defaultValue: 'pending',
      },
      adminNotes: {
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
    await queryInterface.dropTable('CustomPlanRequests');
  },
};
