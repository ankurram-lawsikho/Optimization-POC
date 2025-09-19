const { Product } = require('../models');
const { Op } = require('sequelize');
const { invalidateCache } = require('../middleware/cache');

// Get all products with pagination and filtering
const getProducts = async (req, res) => {
  const startTime = Date.now();
  try {
    const { 
      page = 1, 
      limit = 10, 
      category, 
      minPrice, 
      maxPrice, 
      inStock = false,
      search,
      sortBy = 'createdAt',
      sortOrder = 'DESC'
    } = req.query;

    const offset = (page - 1) * limit;
    const whereClause = {};

    // Build where clause for filtering
    if (category) whereClause.category = { [Op.iLike]: `%${category}%` };
    if (minPrice || maxPrice) {
      whereClause.price = {};
      if (minPrice) whereClause.price[Op.gte] = parseFloat(minPrice);
      if (maxPrice) whereClause.price[Op.lte] = parseFloat(maxPrice);
    }
    if (inStock === 'true') whereClause.stock = { [Op.gt]: 0 };
    if (search) {
      whereClause[Op.or] = [
        { name: { [Op.iLike]: `%${search}%` } },
        { description: { [Op.iLike]: `%${search}%` } }
      ];
    }

    const { count, rows } = await Product.findAndCountAll({
      where: whereClause,
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [[sortBy, sortOrder.toUpperCase()]],
      attributes: ['id', 'name', 'description', 'price', 'category', 'stock', 'isActive', 'tags', 'createdAt']
    });


    res.json({
      products: rows,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(count / limit),
        totalItems: count,
        itemsPerPage: parseInt(limit)
      }
    });
  } catch (error) {
    console.error('Error fetching products:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Get product by ID
const getProductById = async (req, res) => {
  try {
    const { id } = req.params;

    const product = await Product.findByPk(id);

    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }

    res.json(product);
  } catch (error) {
    console.error('Error fetching product:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Create new product
const createProduct = async (req, res) => {
  try {
    const productData = req.body;
    const product = await Product.create(productData);
    
    // Invalidate cache for products list
    invalidateCache('products');
    
    res.status(201).json({
      message: 'Product created successfully',
      product: {
        id: product.id,
        name: product.name,
        description: product.description,
        price: product.price,
        category: product.category,
        stock: product.stock,
        isActive: product.isActive,
        tags: product.tags
      }
    });
  } catch (error) {
    console.error('Error creating product:', error);
    if (error.name === 'SequelizeValidationError') {
      return res.status(400).json({ 
        error: 'Validation error', 
        details: error.errors.map(err => err.message) 
      });
    }
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Update product
const updateProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    const [updatedRowsCount] = await Product.update(updateData, {
      where: { id },
      returning: true
    });

    if (updatedRowsCount === 0) {
      return res.status(404).json({ error: 'Product not found' });
    }

    // Invalidate cache
    invalidateCache('products');
    invalidateCache(`product_${id}`);

    res.json({ message: 'Product updated successfully' });
  } catch (error) {
    console.error('Error updating product:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Delete product
const deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;

    const deletedRowsCount = await Product.destroy({
      where: { id }
    });

    if (deletedRowsCount === 0) {
      return res.status(404).json({ error: 'Product not found' });
    }

    // Invalidate cache
    invalidateCache('products');
    invalidateCache(`product_${id}`);

    res.json({ message: 'Product deleted successfully' });
  } catch (error) {
    console.error('Error deleting product:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Get product statistics
const getProductStats = async (req, res) => {
  try {
    const stats = await Product.findAll({
      attributes: [
        'category',
        [Product.sequelize.fn('COUNT', Product.sequelize.col('id')), 'count'],
        [Product.sequelize.fn('AVG', Product.sequelize.col('price')), 'avgPrice'],
        [Product.sequelize.fn('SUM', Product.sequelize.col('stock')), 'totalStock']
      ],
      group: ['category'],
      order: [[Product.sequelize.fn('COUNT', Product.sequelize.col('id')), 'DESC']]
    });

    const totalProducts = await Product.count();
    const activeProducts = await Product.count({ where: { isActive: true } });
    const outOfStock = await Product.count({ where: { stock: 0 } });

    res.json({
      totalProducts,
      activeProducts,
      inactiveProducts: totalProducts - activeProducts,
      outOfStock,
      categoryStats: stats
    });
  } catch (error) {
    console.error('Error fetching product stats:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Search products with full-text search
const searchProducts = async (req, res) => {
  try {
    const { q, limit = 20 } = req.query;

    if (!q) {
      return res.status(400).json({ error: 'Search query is required' });
    }

    const products = await Product.findAll({
      where: {
        [Op.or]: [
          { name: { [Op.iLike]: `%${q}%` } },
          { description: { [Op.iLike]: `%${q}%` } },
          { category: { [Op.iLike]: `%${q}%` } }
        ],
        isActive: true
      },
      limit: parseInt(limit),
      order: [['name', 'ASC']],
      attributes: ['id', 'name', 'description', 'price', 'category', 'stock']
    });

    res.json({
      query: q,
      results: products,
      count: products.length
    });
  } catch (error) {
    console.error('Error searching products:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

module.exports = {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  getProductStats,
  searchProducts
};
