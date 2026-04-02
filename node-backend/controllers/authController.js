const db = require('../config/db');
const jwt = require('jsonwebtoken');
const { sendOTP: sendOTPViaTwilio } = require('../services/twilioService');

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
    await db.execute('DELETE FROM otp_verifications WHERE phone = ?', [phone]);

    // Save new OTP to database
    await db.execute(
      'INSERT INTO otp_verifications (phone, otp, verified, expires_at) VALUES (?, ?, ?, ?)',
      [phone, otp, 0, expiresAt]
    );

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
    const [otpRecords] = await db.execute(
      'SELECT * FROM otp_verifications WHERE phone = ? AND otp = ? AND verified = 0 AND expires_at > NOW() ORDER BY created_at DESC LIMIT 1',
      [phone, otp]
    );

    if (otpRecords.length === 0) {
      return res.status(400).json({ error: 'Invalid or expired OTP' });
    }

    // Mark OTP as verified
    await db.execute(
      'UPDATE otp_verifications SET verified = 1 WHERE id = ?',
      [otpRecords[0].id]
    );

    // Find or create user
    const [users] = await db.execute('SELECT * FROM users WHERE phone = ?', [phone]);
    
    let user;
    if (users.length === 0) {
      // Create new user
      const [result] = await db.execute(
        'INSERT INTO users (phone, name, email, role) VALUES (?, ?, ?, ?)',
        [phone, name || null, email || null, 'customer']
      );
      
      const [newUsers] = await db.execute('SELECT * FROM users WHERE id = ?', [result.insertId]);
      user = newUsers[0];
      console.log(`✅ New user registered: ${phone}`);
    } else {
      user = users[0];
      // Update user details if provided
      if (name || email) {
        await db.execute(
          'UPDATE users SET name = COALESCE(?, name), email = COALESCE(?, email) WHERE id = ?',
          [name, email, user.id]
        );
        const [updatedUsers] = await db.execute('SELECT * FROM users WHERE id = ?', [user.id]);
        user = updatedUsers[0];
      }
      console.log(`✅ Existing user logged in: ${phone}`);
    }

    // Generate JWT token
    const token = jwt.sign(
      { 
        userId: user.id, 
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
        id: user.id,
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
    const [users] = await db.execute(
      'SELECT id, name, phone, email, role, created_at FROM users WHERE id = ?',
      [req.user.userId]
    );
    
    if (users.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({ 
      user: users[0]
    });
  } catch (error) {
    console.error('Get Profile Error:', error);
    res.status(500).json({ error: 'Failed to fetch profile' });
  }
};

const updateProfile = async (req, res) => {
  try {
    const { name, email } = req.body;

    await db.execute(
      'UPDATE users SET name = ?, email = ? WHERE id = ?',
      [name, email, req.user.userId]
    );

    const [users] = await db.execute(
      'SELECT id, name, phone, email, role FROM users WHERE id = ?',
      [req.user.userId]
    );

    res.json({ 
      success: true, 
      user: users[0]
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
