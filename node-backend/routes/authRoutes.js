const express = require('express');
const router = express.Router();
const { sendOTPCode, verifyOTPAndLogin, getProfile, updateProfile } = require('../controllers/authController');
const { auth } = require('../middleware/auth');

router.post('/send-otp', sendOTPCode);
router.post('/verify-otp', verifyOTPAndLogin);
router.get('/profile', auth, getProfile);
router.put('/profile', auth, updateProfile);

module.exports = router;
