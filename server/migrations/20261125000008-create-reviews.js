module.exports = {
  up: async (queryInterface, Sequelize) => {
    const tables = await queryInterface.showAllTables();
    const exists = tables.some(t => {
      const name = typeof t === 'object' ? (t.tableName || Object.values(t)[0]) : t;
      return String(name).toLowerCase() === 'reviews';
    });
    if (exists) return;

    await queryInterface.createTable('Reviews', {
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
      userName: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      userRole: {
        type: Sequelize.STRING,
        defaultValue: 'Verified Customer',
      },
      rating: {
        type: Sequelize.INTEGER,
        allowNull: false,
        defaultValue: 5,
      },
      comment: {
        type: Sequelize.TEXT,
        allowNull: false,
      },
      planName: {
        type: Sequelize.STRING,
      },
      isApproved: {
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
    await queryInterface.dropTable('Reviews');
  },
};
