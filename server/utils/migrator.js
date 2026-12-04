const path = require('path');
const fs = require('fs');
const { Sequelize, DataTypes } = require('sequelize');
const { sequelize, connectDB } = require('../config/db');

const MIGRATIONS_DIR = path.join(__dirname, '../migrations');

const initMetaTable = async () => {
  const queryInterface = sequelize.getQueryInterface();
  const tables = await queryInterface.showAllTables();
  const hasMeta = tables.some(t => {
    const name = typeof t === 'object' ? (t.tableName || Object.values(t)[0]) : t;
    return String(name).toLowerCase() === 'sequelizemeta';
  });

  if (!hasMeta) {
    await queryInterface.createTable('SequelizeMeta', {
      name: {
        type: DataTypes.STRING,
        allowNull: false,
        primaryKey: true,
      },
    });
  }
};

const getExecutedMigrations = async () => {
  await initMetaTable();
  const [results] = await sequelize.query('SELECT name FROM SequelizeMeta ORDER BY name ASC;');
  return results.map(r => r.name);
};

const getMigrationFiles = () => {
  if (!fs.existsSync(MIGRATIONS_DIR)) return [];
  return fs.readdirSync(MIGRATIONS_DIR)
    .filter(f => f.endsWith('.js'))
    .sort();
};

const up = async () => {
  await connectDB();
  if (!sequelize) {
    console.log('⚡ Native SQL not active, skipping database migrations.');
    return { success: true, executed: [] };
  }

  const executed = await getExecutedMigrations();
  const allFiles = getMigrationFiles();
  const pending = allFiles.filter(f => !executed.includes(f));

  if (pending.length === 0) {
    console.log('✅ Database is up to date. No pending migrations.');
    return { success: true, executed: [] };
  }

  console.log(`📦 Found ${pending.length} pending migration(s)...`);
  const queryInterface = sequelize.getQueryInterface();
  const applied = [];

  for (const file of pending) {
    const migrationPath = path.join(MIGRATIONS_DIR, file);
    const migration = require(migrationPath);
    console.log(`⏳ Applying migration: ${file}...`);
    try {
      await migration.up(queryInterface, Sequelize);
      await sequelize.query('INSERT INTO SequelizeMeta (name) VALUES (?);', {
        replacements: [file],
      });
      console.log(`✅ Applied migration: ${file}`);
      applied.push(file);
    } catch (err) {
      console.error(`❌ Migration failed at ${file}:`, err.message);
      throw err;
    }
  }

  return { success: true, executed: applied };
};

const down = async () => {
  await connectDB();
  if (!sequelize) return { success: true, reverted: null };

  const executed = await getExecutedMigrations();
  if (executed.length === 0) {
    console.log('ℹ️ No migrations to revert.');
    return { success: true, reverted: null };
  }

  const lastFile = executed[executed.length - 1];
  const migrationPath = path.join(MIGRATIONS_DIR, lastFile);
  if (!fs.existsSync(migrationPath)) {
    throw new Error(`Migration file ${lastFile} not found on disk.`);
  }

  const migration = require(migrationPath);
  console.log(`⏳ Reverting migration: ${lastFile}...`);
  const queryInterface = sequelize.getQueryInterface();
  await migration.down(queryInterface, Sequelize);
  await sequelize.query('DELETE FROM SequelizeMeta WHERE name = ?;', {
    replacements: [lastFile],
  });
  console.log(`↩️ Reverted migration: ${lastFile}`);

  return { success: true, reverted: lastFile };
};

const status = async () => {
  await connectDB();
  if (!sequelize) return { all: [], executed: [], pending: [] };

  const executed = await getExecutedMigrations();
  const allFiles = getMigrationFiles();
  const pending = allFiles.filter(f => !executed.includes(f));

  console.log('\n📊 Migration Status:');
  console.log('--------------------------------------------------');
  allFiles.forEach(f => {
    const isDone = executed.includes(f);
    console.log(`${isDone ? '✅ [APPLIED]' : '⏳ [PENDING]'} ${f}`);
  });
  console.log('--------------------------------------------------');
  console.log(`Total: ${allFiles.length} | Applied: ${executed.length} | Pending: ${pending.length}\n`);

  return { all: allFiles, executed, pending };
};

module.exports = {
  up,
  down,
  status,
};
