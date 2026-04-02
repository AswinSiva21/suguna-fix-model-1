const db = require('../config/db');

const recordOfflineSale = async (req, res) => {
  try {
    const {
      product_id,
      quantity,
      total_amount,
      sold_by
    } = req.body;

    if (!product_id || !quantity || !total_amount) {
      return res.status(400).json({ error: 'Product ID, quantity, and total amount are required' });
    }

    const [result] = await db.execute(
      'INSERT INTO offline_sales (product_id, quantity, total_amount, sold_by) VALUES (?, ?, ?, ?)',
      [product_id, quantity, total_amount, sold_by || req.user.name || 'Admin']
    );

    const [sale] = await db.execute('SELECT * FROM offline_sales WHERE id = ?', [result.insertId]);
    res.status(201).json({ success: true, sale: sale[0] });
  } catch (error) {
    console.error('Record Offline Sale Error:', error);
    res.status(500).json({ error: 'Failed to record offline sale' });
  }
};

const getOfflineSales = async (req, res) => {
  try {
    const { start_date, end_date } = req.query;
    
    let query = 'SELECT os.*, p.name as product_name FROM offline_sales os LEFT JOIN products p ON os.product_id = p.id';
    const params = [];

    if (start_date && end_date) {
      query += ' WHERE os.created_at BETWEEN ? AND ?';
      params.push(start_date, end_date);
    } else if (start_date) {
      query += ' WHERE os.created_at >= ?';
      params.push(start_date);
    } else if (end_date) {
      query += ' WHERE os.created_at <= ?';
      params.push(end_date);
    }

    query += ' ORDER BY os.created_at DESC';

    const [sales] = await db.execute(query, params);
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
