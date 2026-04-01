const express = require('express');
const router = express.Router();
const { recordOfflineSale, getOfflineSales } = require('../controllers/offlineSaleController');
const { auth, adminAuth } = require('../middleware/auth');

router.post('/offline-sales', auth, adminAuth, recordOfflineSale);
router.get('/offline-sales', auth, adminAuth, getOfflineSales);

module.exports = router;
