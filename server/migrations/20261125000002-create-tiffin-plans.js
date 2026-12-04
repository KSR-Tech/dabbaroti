module.exports = {
  up: async (queryInterface, Sequelize) => {
    const tables = await queryInterface.showAllTables();
    const exists = tables.some(t => {
      const name = typeof t === 'object' ? (t.tableName || Object.values(t)[0]) : t;
      return String(name).toLowerCase() === 'tiffinplans';
    });
    if (exists) return;

    await queryInterface.createTable('TiffinPlans', {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
      },
      title: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      type: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      mealsPerDay: {
        type: Sequelize.INTEGER,
        defaultValue: 2,
      },
      price: {
        type: Sequelize.INTEGER,
        allowNull: false,
      },
      durationDays: {
        type: Sequelize.INTEGER,
        defaultValue: 7,
      },
      description: {
        type: Sequelize.TEXT,
      },
      features: {
        type: Sequelize.JSON,
      },
      includedMeals: {
        type: Sequelize.JSON,
      },
      image: {
        type: Sequelize.STRING,
      },
      isPopular: {
        type: Sequelize.BOOLEAN,
        defaultValue: false,
      },
      badge: {
        type: Sequelize.STRING,
      },
      isActive: {
        type: Sequelize.BOOLEAN,
        defaultValue: true,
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
    await queryInterface.dropTable('TiffinPlans');
  },
};
