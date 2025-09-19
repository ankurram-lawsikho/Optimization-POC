const { User, Order } = require('../models');
const { Op } = require('sequelize');
const { invalidateCache } = require('../middleware/cache');

// Get all users with pagination and filtering
const getUsers = async (req, res) => {
  const startTime = Date.now();
  try {
    const { 
      page = 1, 
      limit = 10, 
      city, 
      country, 
      isActive, 
      minAge, 
      maxAge,
      sortBy = 'createdAt',
      sortOrder = 'DESC'
    } = req.query;

    const offset = (page - 1) * limit;
    const whereClause = {};

    // Build where clause for filtering
    if (city) whereClause.city = { [Op.iLike]: `%${city}%` };
    if (country) whereClause.country = { [Op.iLike]: `%${country}%` };
    if (isActive !== undefined) whereClause.isActive = isActive === 'true';
    if (minAge || maxAge) {
      whereClause.age = {};
      if (minAge) whereClause.age[Op.gte] = parseInt(minAge);
      if (maxAge) whereClause.age[Op.lte] = parseInt(maxAge);
    }

    const { count, rows } = await User.findAndCountAll({
      where: whereClause,
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [[sortBy, sortOrder.toUpperCase()]],
      attributes: ['id', 'email', 'firstName', 'lastName', 'age', 'city', 'country', 'isActive', 'lastLoginAt', 'createdAt']
    });


    res.json({
      users: rows,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(count / limit),
        totalItems: count,
        itemsPerPage: parseInt(limit)
      }
    });
  } catch (error) {
    console.error('Error fetching users:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Get user by ID with orders
const getUserById = async (req, res) => {
  try {
    const { id } = req.params;
    const { includeOrders = false } = req.query;

    const includeOptions = [];
    if (includeOrders === 'true') {
      includeOptions.push({
        model: Order,
        as: 'orders',
        attributes: ['id', 'totalAmount', 'status', 'createdAt']
      });
    }

    const user = await User.findByPk(id, {
      include: includeOptions,
      attributes: ['id', 'email', 'firstName', 'lastName', 'age', 'city', 'country', 'isActive', 'lastLoginAt', 'createdAt']
    });

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json(user);
  } catch (error) {
    console.error('Error fetching user:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Create new user
const createUser = async (req, res) => {
  try {
    const userData = req.body;
    const user = await User.create(userData);
    
    // Invalidate cache for users list
    invalidateCache('users');
    
    res.status(201).json({
      message: 'User created successfully',
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        age: user.age,
        city: user.city,
        country: user.country,
        isActive: user.isActive
      }
    });
  } catch (error) {
    console.error('Error creating user:', error);
    if (error.name === 'SequelizeValidationError') {
      return res.status(400).json({ 
        error: 'Validation error', 
        details: error.errors.map(err => err.message) 
      });
    }
    if (error.name === 'SequelizeUniqueConstraintError') {
      return res.status(409).json({ error: 'Email already exists' });
    }
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Update user
const updateUser = async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    const [updatedRowsCount] = await User.update(updateData, {
      where: { id },
      returning: true
    });

    if (updatedRowsCount === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Invalidate cache
    invalidateCache('users');
    invalidateCache(`user_${id}`);

    res.json({ message: 'User updated successfully' });
  } catch (error) {
    console.error('Error updating user:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Delete user
const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;

    const deletedRowsCount = await User.destroy({
      where: { id }
    });

    if (deletedRowsCount === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Invalidate cache
    invalidateCache('users');
    invalidateCache(`user_${id}`);

    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    console.error('Error deleting user:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Get user statistics
const getUserStats = async (req, res) => {
  try {
    const stats = await User.findAll({
      attributes: [
        'country',
        [User.sequelize.fn('COUNT', User.sequelize.col('id')), 'count'],
        [User.sequelize.fn('AVG', User.sequelize.col('age')), 'avgAge']
      ],
      group: ['country'],
      order: [[User.sequelize.fn('COUNT', User.sequelize.col('id')), 'DESC']]
    });

    const totalUsers = await User.count();
    const activeUsers = await User.count({ where: { isActive: true } });

    res.json({
      totalUsers,
      activeUsers,
      inactiveUsers: totalUsers - activeUsers,
      countryStats: stats
    });
  } catch (error) {
    console.error('Error fetching user stats:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

module.exports = {
  getUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser,
  getUserStats
};
