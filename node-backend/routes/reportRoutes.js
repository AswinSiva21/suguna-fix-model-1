const express = require('express');
const router = express.Router();
const { getDashboardStats, getSalesReport, getTopProducts } = require('../controllers/reportController');
const { auth, adminAuth } = require('../middleware/auth');

router.get('/reports/dashboard', auth, adminAuth, getDashboardStats);
router.get('/reports/sales', auth, adminAuth, getSalesReport);
router.get('/reports/top-products', auth, adminAuth, getTopProducts);

module.exports = router;
