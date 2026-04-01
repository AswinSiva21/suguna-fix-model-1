const express = require('express');
const router = express.Router();
const {
  createOrder,
  getMyOrders,
  getAllOrders,
  getOrderById,
  updateOrderStatus
} = require('../controllers/orderController');
const { auth, adminAuth } = require('../middleware/auth');

router.post('/orders', auth, createOrder);
router.get('/orders/my', auth, getMyOrders);
router.get('/orders', auth, adminAuth, getAllOrders);
router.get('/orders/:id', auth, getOrderById);
router.patch('/orders/:id/status', auth, adminAuth, updateOrderStatus);

module.exports = router;
