'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    const tableInfo = await queryInterface.describeTable('Users');

    const columnsToAdd = [
      { name: 'authProvider', spec: { type: Sequelize.STRING, defaultValue: 'local' } },
      { name: 'providerId', spec: { type: Sequelize.STRING, allowNull: true } },
      { name: 'googleId', spec: { type: Sequelize.STRING, allowNull: true } },
      { name: 'appleId', spec: { type: Sequelize.STRING, allowNull: true } },
      { name: 'facebookId', spec: { type: Sequelize.STRING, allowNull: true } },
      { name: 'avatar', spec: { type: Sequelize.STRING, allowNull: true } },
      { name: 'resetPasswordToken', spec: { type: Sequelize.STRING, allowNull: true } },
      { name: 'resetPasswordExpires', spec: { type: Sequelize.DATE, allowNull: true } },
    ];

    for (const col of columnsToAdd) {
      if (!tableInfo[col.name]) {
        await queryInterface.addColumn('Users', col.name, col.spec);
      }
    }

    // Allow nullable password (never store passwords for social auth) and phone
    if (tableInfo.password && !tableInfo.password.allowNull) {
      await queryInterface.changeColumn('Users', 'password', {
        type: Sequelize.STRING,
        allowNull: true,
      });
    }
    if (tableInfo.phone && !tableInfo.phone.allowNull) {
      await queryInterface.changeColumn('Users', 'phone', {
        type: Sequelize.STRING,
        allowNull: true,
        defaultValue: '',
      });
    }
  },

  down: async (queryInterface) => {
    const tableInfo = await queryInterface.describeTable('Users');
    const cols = [
      'authProvider',
      'providerId',
      'googleId',
      'appleId',
      'facebookId',
      'avatar',
      'resetPasswordToken',
      'resetPasswordExpires',
    ];
    for (const col of cols) {
      if (tableInfo[col]) {
        await queryInterface.removeColumn('Users', col);
      }
    }
  },
};
