const migrator = require('../utils/migrator');

const command = process.argv[2] || 'up';

async function main() {
  try {
    if (command === 'up') {
      await migrator.up();
    } else if (command === 'down' || command === 'undo') {
      await migrator.down();
    } else if (command === 'status') {
      await migrator.status();
    } else {
      console.log('Usage: node server/scripts/migrate.js [up|down|status]');
      process.exit(1);
    }
    process.exit(0);
  } catch (err) {
    console.error('Migration error:', err);
    process.exit(1);
  }
}

main();
