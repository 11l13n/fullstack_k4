const express = require('express');
const productsController = require('../controllers/products.controller');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');
const cacheMiddleware = require('../middleware/cacheMiddleware');
const asyncHandler = require('../middleware/asyncHandler');

const router = express.Router();
const sellerOrAdmin = roleMiddleware(['seller', 'admin']);

router.post('/', authMiddleware, sellerOrAdmin, asyncHandler(productsController.createProduct));
router.get(
  '/',
  authMiddleware,
  roleMiddleware(['user', 'seller', 'admin']),
  cacheMiddleware('products:all', 600),
  asyncHandler(productsController.getProducts),
);
router.get(
  '/:id',
  authMiddleware,
  roleMiddleware(['user', 'seller', 'admin']),
  cacheMiddleware((req) => `products:id:${req.params.id}`, 600),
  asyncHandler(productsController.getProductById),
);
router.patch('/:id', authMiddleware, sellerOrAdmin, asyncHandler(productsController.updateProduct));
router.delete('/:id', authMiddleware, sellerOrAdmin, asyncHandler(productsController.deleteProduct));

module.exports = router;
