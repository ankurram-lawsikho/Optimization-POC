const express = require('express');
const router = express.Router();

// Import controllers
const userController = require('../controllers/userController');
const productController = require('../controllers/productController');

// Import middleware
const { cacheMiddleware } = require('../middleware/cache');
const { performanceMiddleware } = require('../middleware/performance');

// Apply performance middleware to all routes
router.use(performanceMiddleware);

// User routes
router.get('/users', cacheMiddleware(300), userController.getUsers);
router.get('/users/stats', cacheMiddleware(600), userController.getUserStats);
router.get('/users/:id', cacheMiddleware(300), userController.getUserById);
router.post('/users', userController.createUser);
router.put('/users/:id', userController.updateUser);
router.delete('/users/:id', userController.deleteUser);

// Product routes
router.get('/products', cacheMiddleware(300), productController.getProducts);
router.get('/products/search', cacheMiddleware(180), productController.searchProducts);
router.get('/products/stats', cacheMiddleware(600), productController.getProductStats);
router.get('/products/:id', cacheMiddleware(300), productController.getProductById);
router.post('/products', productController.createProduct);
router.put('/products/:id', productController.updateProduct);
router.delete('/products/:id', productController.deleteProduct);

module.exports = router;
