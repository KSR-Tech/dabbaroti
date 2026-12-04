const path = require('path');
const fs = require('fs');

// Ensure data directory exists
const dbDir = path.join(__dirname, '../data');
try {
  if (!fs.existsSync(dbDir)) {
    fs.mkdirSync(dbDir, { recursive: true });
  }
} catch (err) {
  console.warn('⚠️ Could not create data directory:', err.message);
}

const sqliteStoragePath = process.env.DB_STORAGE || path.join(dbDir, 'dabbaroti.sqlite');

let sequelize = null;
let isNativeSQLEnabled = false;
let dbDialect = 'json-sql';

// Check if MySQL is configured
const hasMySQLConfig = process.env.DB_DIALECT === 'mysql' || 
  Boolean(process.env.DB_HOST && process.env.DB_USER && process.env.DB_NAME) ||
  Boolean(process.env.DATABASE_URL && process.env.DATABASE_URL.startsWith('mysql'));

if (hasMySQLConfig) {
  try {
    require('mysql2');
    const { Sequelize } = require('sequelize');
    if (process.env.DATABASE_URL) {
      sequelize = new Sequelize(process.env.DATABASE_URL, {
        logging: false,
        dialect: 'mysql',
      });
    } else {
      sequelize = new Sequelize(
        process.env.DB_NAME || 'dabbaroti',
        process.env.DB_USER || 'root',
        process.env.DB_PASSWORD || '',
        {
          host: process.env.DB_HOST || 'localhost',
          port: Number(process.env.DB_PORT) || 3306,
          dialect: 'mysql',
          logging: false,
        }
      );
    }
    isNativeSQLEnabled = true;
    dbDialect = 'mysql';
    console.log('📦 Configured Sequelize with MySQL (mysql2)');
  } catch (mysqlErr) {
    console.warn('⚠️ MySQL initialization skipped:', mysqlErr.message);
  }
}

// If MySQL is not used, check if sqlite3 works
if (!isNativeSQLEnabled) {
  try {
    // Check if sqlite3 binary loads without crashing
    const sqlite3 = require('sqlite3');
    const { Sequelize } = require('sequelize');
    sequelize = new Sequelize({
      dialect: 'sqlite',
      storage: sqliteStoragePath,
      logging: false,
    });
    isNativeSQLEnabled = true;
    dbDialect = 'sqlite';
    console.log('📦 Configured Sequelize with SQLite (sqlite3)');
  } catch (sqliteErr) {
    console.warn('⚠️ Native SQLite3 driver not available on this system:', sqliteErr.message);
    console.log('⚡ Using resilient persistent JSON-SQL database engine (100% pure JS, zero native binaries).');
    isNativeSQLEnabled = false;
    dbDialect = 'json-sql';
    sequelize = null;
  }
}

const connectDB = async () => {
  if (isNativeSQLEnabled && sequelize) {
    try {
      await sequelize.authenticate();
      console.log(`✅ SQL Database Connected [Dialect: ${dbDialect.toUpperCase()}]`);
      return true;
    } catch (error) {
      console.error(`❌ SQL Database Connection Error: ${error.message}`);
      console.warn('⚡ Falling back to persistent JSON-SQL database engine.');
      isNativeSQLEnabled = false;
      return true;
    }
  } else {
    console.log(`✅ SQL Database Connected [Dialect: JSON-SQL Persistent Storage]`);
    return true;
  }
};

module.exports = {
  sequelize,
  connectDB,
  isNativeSQLEnabled,
  dbDialect,
  dbDir
};
