const db = require('../config/database');
const jwt = require('jsonwebtoken');
const { sendOTP, verifyOTP } = require('../services/twilioService');

const sendOTPCode = async (req, res) => {
  try {
    const { phone } = req.body;

    if (!phone) {
      return res.status(400).json({ error: 'Phone number is required' });
    }

    const result = await sendOTP(phone);
    
    res.json({
      success: true,
      message: result.message,
      mock: result.mock || false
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

    const verification = await verifyOTP(phone, otp);

    if (!verification.success) {
      return res.status(400).json({ error: 'Invalid OTP' });
    }

    const [users] = await db.query('SELECT * FROM users WHERE phone = ?', [phone]);
    
    let user;
    if (users.length === 0) {
      const [result] = await db.query(
        'INSERT INTO users (phone, name, email, role) VALUES (?, ?, ?, ?)',
        [phone, name || null, email || null, 'customer']
      );
      
      const [newUser] = await db.query('SELECT * FROM users WHERE id = ?', [result.insertId]);
      user = newUser[0];
    } else {
      user = users[0];
      
      if (name || email) {
        await db.query(
          'UPDATE users SET name = COALESCE(?, name), email = COALESCE(?, email) WHERE id = ?',
          [name, email, user.id]
        );
      }
    }

    const token = jwt.sign(
      { userId: user.id, phone: user.phone, role: user.role },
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
    res.status(500).json({ error: 'Login failed' });
  }
};

const getProfile = async (req, res) => {
  try {
    const [users] = await db.query('SELECT id, name, phone, email, role, created_at FROM users WHERE id = ?', [req.user.userId]);
    
    if (users.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({ user: users[0] });
  } catch (error) {
    console.error('Get Profile Error:', error);
    res.status(500).json({ error: 'Failed to fetch profile' });
  }
};

const updateProfile = async (req, res) => {
  try {
    const { name, email } = req.body;

    await db.query(
      'UPDATE users SET name = ?, email = ? WHERE id = ?',
      [name, email, req.user.userId]
    );

    const [users] = await db.query('SELECT id, name, phone, email, role FROM users WHERE id = ?', [req.user.userId]);
    
    res.json({ success: true, user: users[0] });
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
