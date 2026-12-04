module.exports = {
  up: async (queryInterface, Sequelize) => {
    const tables = await queryInterface.showAllTables();
    const exists = tables.some(t => {
      const name = typeof t === 'object' ? (t.tableName || Object.values(t)[0]) : t;
      return String(name).toLowerCase() === 'menuitems';
    });
    if (exists) return;

    await queryInterface.createTable('MenuItems', {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
      },
      name: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      category: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      description: {
        type: Sequelize.TEXT,
      },
      calories: {
        type: Sequelize.INTEGER,
      },
      dietary: {
        type: Sequelize.STRING,
        defaultValue: 'veg',
      },
      spiceLevel: {
        type: Sequelize.STRING,
        defaultValue: 'medium',
      },
      image: {
        type: Sequelize.STRING,
      },
      dayOfWeek: {
        type: Sequelize.JSON,
      },
      mealType: {
        type: Sequelize.JSON,
      },
      isAvailable: {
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
    await queryInterface.dropTable('MenuItems');
  },
};
