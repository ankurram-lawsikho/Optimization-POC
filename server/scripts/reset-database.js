const { Client } = require('pg');
require('dotenv').config();

const resetDatabase = async () => {
  const client = new Client({
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 5432,
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || 'postgres',
    database: process.env.DB_NAME || 'optimization_poc'
  });

  try {
    await client.connect();
    console.log('Connected to database');

    // Drop all tables and indexes
    await client.query(`
      DROP SCHEMA public CASCADE;
      CREATE SCHEMA public;
      GRANT ALL ON SCHEMA public TO postgres;
      GRANT ALL ON SCHEMA public TO public;
    `);

    console.log('Database reset completed - all tables and indexes dropped');
    await client.end();
  } catch (error) {
    console.error('Error resetting database:', error);
    await client.end();
    process.exit(1);
  }
};

// Run if called directly
if (require.main === module) {
  resetDatabase();
}

module.exports = resetDatabase;
