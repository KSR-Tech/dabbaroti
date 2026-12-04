module.exports = {
  up: async (queryInterface, Sequelize) => {
    const tables = await queryInterface.showAllTables();
    const exists = tables.some(t => {
      const name = typeof t === 'object' ? (t.tableName || Object.values(t)[0]) : t;
      return String(name).toLowerCase() === 'coupons';
    });
    if (exists) return;

    await queryInterface.createTable('Coupons', {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
      },
      code: {
        type: Sequelize.STRING,
        allowNull: false,
        unique: true,
      },
      discountType: {
        type: Sequelize.STRING,
        defaultValue: 'percentage',
      },
      discountValue: {
        type: Sequelize.INTEGER,
        allowNull: false,
      },
      minOrderAmount: {
        type: Sequelize.INTEGER,
        defaultValue: 0,
      },
      maxDiscount: {
        type: Sequelize.INTEGER,
      },
      validUntil: {
        type: Sequelize.DATE,
      },
      isActive: {
        type: Sequelize.BOOLEAN,
        defaultValue: true,
      },
      description: {
        type: Sequelize.STRING,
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
    await queryInterface.dropTable('Coupons');
  },
};
