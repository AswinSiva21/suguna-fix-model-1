const User = require('../models/User');
const OTP = require('../models/OTP');
const jwt = require('jsonwebtoken');
const { sendOTP: sendOTPViaTwilio, verifyOTP: verifyOTPViaTwilio } = require('../services/twilioService');

// Generate random 6-digit OTP
const generateOTP = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

const sendOTPCode = async (req, res) => {
  try {
    const { phone } = req.body;

    if (!phone) {
      return res.status(400).json({ error: 'Phone number is required' });
    }

    // Generate random 6-digit OTP
    const otp = generateOTP();
    
    // Set expiry to 10 minutes from now
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

    // Delete any existing OTPs for this phone
    await OTP.deleteMany({ phone });

    // Save new OTP to database
    await OTP.create({
      phone,
      otp,
      expiresAt,
      verified: false
    });

    // Try to send via Twilio (will fallback to console if not configured)
    const twilioResult = await sendOTPViaTwilio(phone, otp);
    
    console.log(`📱 OTP Generated for ${phone}: ${otp} (Valid for 10 minutes)`);
    
    res.json({
      success: true,
      message: twilioResult.mock 
        ? `OTP sent (DEV MODE - check console). OTP: ${otp}` 
        : 'OTP sent successfully to your phone',
      mock: twilioResult.mock || false,
      // In development, we can show the OTP. Remove this in production!
      ...(process.env.NODE_ENV !== 'production' && { otp })
    });
  } catch (error) {
    console.error('Send OTP Error:', error);
    res.status(500).json({ error: 'Failed to send OTP' });
  }
};

const verifyOTPAndLogin = async (req, res) => {
  try {
    const { phone, otp, name, email } = req.body;

    if (!phone || !otp) {
      return res.status(400).json({ error: 'Phone and OTP are required' });
    }

    // Find the OTP in database
    const otpRecord = await OTP.findOne({ 
      phone, 
      otp,
      verified: false,
      expiresAt: { $gt: new Date() }
    }).sort({ createdAt: -1 });

    if (!otpRecord) {
      return res.status(400).json({ error: 'Invalid or expired OTP' });
    }

    // Mark OTP as verified
    otpRecord.verified = true;
    await otpRecord.save();

    // Find or create user
    let user = await User.findOne({ phone });
    
    if (!user) {
      user = await User.create({
        phone,
        name: name || null,
        email: email || null,
        role: 'customer'
      });
      console.log(`✅ New user registered: ${phone}`);
    } else {
      // Update user details if provided
      if (name) user.name = name;
      if (email) user.email = email;
      await user.save();
      console.log(`✅ Existing user logged in: ${phone}`);
    }

    // Generate JWT token
    const token = jwt.sign(
      { 
        userId: user._id.toString(), 
        phone: user.phone, 
        role: user.role 
      },
      process.env.JWT_SECRET,
      { expiresIn: '30d' }
    );

    res.json({
      success: true,
      token,
      user: {
        id: user._id.toString(),
        name: user.name,
        phone: user.phone,
        email: user.email,
        role: user.role
      }
    });
  } catch (error) {
    console.error('Verify OTP Error:', error);
    res.status(500).json({ error: 'Login failed. Please try again.' });
  }
};

const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.userId).select('-__v');
    
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({ 
      user: {
        id: user._id.toString(),
        name: user.name,
        phone: user.phone,
        email: user.email,
        role: user.role,
        createdAt: user.createdAt
      }
    });
  } catch (error) {
    console.error('Get Profile Error:', error);
    res.status(500).json({ error: 'Failed to fetch profile' });
  }
};

const updateProfile = async (req, res) => {
  try {
    const { name, email } = req.body;

    const user = await User.findByIdAndUpdate(
      req.user.userId,
      { name, email },
      { new: true, runValidators: true }
    ).select('-__v');

    res.json({ 
      success: true, 
      user: {
        id: user._id.toString(),
        name: user.name,
        phone: user.phone,
        email: user.email,
        role: user.role
      }
    });
  } catch (error) {
    console.error('Update Profile Error:', error);
    res.status(500).json({ error: 'Failed to update profile' });
  }
};

module.exports = {
  sendOTPCode,
  verifyOTPAndLogin,
  getProfile,
  updateProfile
};
