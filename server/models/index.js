const { sequelize } = require('../config/database');
const User = require('./User');
const Product = require('./Product');
const Order = require('./Order');

// Define associations
User.hasMany(Order, { foreignKey: 'userId', as: 'orders' });
Order.belongsTo(User, { foreignKey: 'userId', as: 'user' });

// Initialize database connection
const initializeDatabase = async () => {
  try {
    await sequelize.authenticate();
    console.log('Database connection established successfully.');
    
    // Sync models with database - handle indexes properly
    try {
      await sequelize.sync({ alter: true });
      console.log('Database models synchronized with alter.');
    } catch (error) {
      if (error.message.includes('already exists')) {
        console.log('Indexes already exist, skipping index creation.');
        // Try sync without altering if indexes exist
        await sequelize.sync({ force: false });
        console.log('Database models synchronized without altering.');
      } else {
        throw error;
      }
    }
    
    return true;
  } catch (error) {
    console.error('Unable to connect to the database:', error);
    return false;
  }
};

module.exports = {
  sequelize,
  User,
  Product,
  Order,
  initializeDatabase
};
