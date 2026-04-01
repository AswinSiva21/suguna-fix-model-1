const db = require('../config/database');

const recordOfflineSale = async (req, res) => {
  try {
    const {
      product_id,
      product_name,
      quantity,
      price,
      customer_name,
      customer_phone,
      payment_method,
      sale_date,
      notes
    } = req.body;

    if (!product_id || !product_name || !quantity || !price || !payment_method || !sale_date) {
      return res.status(400).json({ error: 'All required fields must be provided' });
    }

    const total_amount = quantity * price;

    const [result] = await db.query(
      'INSERT INTO offline_sales (product_id, product_name, quantity, price, total_amount, customer_name, customer_phone, payment_method, sale_date, recorded_by, notes) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [product_id, product_name, quantity, price, total_amount, customer_name, customer_phone, payment_method, sale_date, req.user.userId, notes]
    );

    const [sale] = await db.query('SELECT * FROM offline_sales WHERE id = ?', [result.insertId]);
    res.status(201).json({ success: true, sale: sale[0] });
  } catch (error) {
    console.error('Record Offline Sale Error:', error);
    res.status(500).json({ error: 'Failed to record offline sale' });
  }
};

const getOfflineSales = async (req, res) => {
  try {
    const { start_date, end_date } = req.query;
    
    let query = 'SELECT * FROM offline_sales';
    const params = [];

    if (start_date && end_date) {
      query += ' WHERE sale_date BETWEEN ? AND ?';
      params.push(start_date, end_date);
    } else if (start_date) {
      query += ' WHERE sale_date >= ?';
      params.push(start_date);
    } else if (end_date) {
      query += ' WHERE sale_date <= ?';
      params.push(end_date);
    }

    query += ' ORDER BY sale_date DESC, created_at DESC';

    const [sales] = await db.query(query, params);
    res.json({ sales });
  } catch (error) {
    console.error('Get Offline Sales Error:', error);
    res.status(500).json({ error: 'Failed to fetch offline sales' });
  }
};

module.exports = {
  recordOfflineSale,
  getOfflineSales
};
