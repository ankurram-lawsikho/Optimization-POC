const { Client } = require('pg');
require('dotenv').config();

const setupDatabase = async () => {
  const client = new Client({
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 5432,
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || 'postgres',
    database: 'postgres' // Connect to default postgres database first
  });

  try {
    await client.connect();
    console.log('Connected to PostgreSQL server');

    // Check if database exists
    const result = await client.query(
      `SELECT 1 FROM pg_database WHERE datname = '${process.env.DB_NAME || 'optimization_poc'}'`
    );

    if (result.rows.length === 0) {
      // Create database if it doesn't exist
      await client.query(`CREATE DATABASE "${process.env.DB_NAME || 'optimization_poc'}"`);
      console.log(`Database '${process.env.DB_NAME || 'optimization_poc'}' created successfully`);
    } else {
      console.log(`Database '${process.env.DB_NAME || 'optimization_poc'}' already exists`);
    }

    await client.end();
    console.log('Database setup completed');
  } catch (error) {
    console.error('Error setting up database:', error);
    await client.end();
    process.exit(1);
  }
};

// Run if called directly
if (require.main === module) {
  setupDatabase();
}

module.exports = setupDatabase;
