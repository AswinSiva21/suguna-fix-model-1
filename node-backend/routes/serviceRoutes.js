const express = require('express');
const router = express.Router();
const {
  createServiceRequest,
  getMyServiceRequests,
  getAllServiceRequests,
  getServiceRequestById,
  updateServiceStatus
} = require('../controllers/serviceController');
const { auth, adminAuth } = require('../middleware/auth');

router.post('/services', auth, createServiceRequest);
router.get('/services/my', auth, getMyServiceRequests);
router.get('/services', auth, adminAuth, getAllServiceRequests);
router.get('/services/:id', auth, getServiceRequestById);
router.patch('/services/:id/status', auth, adminAuth, updateServiceStatus);

module.exports = router;
