const express = require('express');
const router = express.Router();
const {
  getAllProducts,
  getProductById,
  getCategories,
  createProduct,
  updateProduct,
  deleteProduct
} = require('../controllers/productController');
const { auth, adminAuth } = require('../middleware/auth');

router.get('/products', getAllProducts);
router.get('/products/categories', getCategories);
router.get('/products/:id', getProductById);
router.post('/products', auth, adminAuth, createProduct);
router.put('/products/:id', auth, adminAuth, updateProduct);
router.delete('/products/:id', auth, adminAuth, deleteProduct);

module.exports = router;
