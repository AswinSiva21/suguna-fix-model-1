const db = require('../config/db');

const recordOfflineSale = async (req, res) => {
  try {
    const {
      product_id,
      quantity,
      customer_name,
      customer_phone,
      payment_method,
      notes
    } = req.body;

    if (!product_id || !quantity || !payment_method) {
      return res.status(400).json({ error: 'Product ID, quantity, and payment method are required' });
    }

    // Look up product details
    const [products] = await db.execute('SELECT name, price FROM products WHERE id = ?', [product_id]);
    if (products.length === 0) {
      return res.status(400).json({ error: 'Product not found' });
    }

    const product = products[0];
    const total_amount = product.price * quantity;

    const [result] = await db.execute(
      'INSERT INTO offline_sales (product_id, product_name, quantity, price, total_amount, customer_name, customer_phone, payment_method, recorded_by, sale_date, notes) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, CURDATE(), ?)',
      [product_id, product.name, quantity, product.price, total_amount, customer_name || null, customer_phone || null, payment_method, req.user.userId, notes || null]
    );

    // Reduce stock
    await db.execute('UPDATE products SET stock = stock - ? WHERE id = ? AND stock >= ?', [quantity, product_id, quantity]);

    const [sale] = await db.execute('SELECT os.*, p.name as product_name FROM offline_sales os LEFT JOIN products p ON os.product_id = p.id WHERE os.id = ?', [result.insertId]);
    res.status(201).json({ success: true, sale: sale[0] });
  } catch (error) {
    console.error('Record Offline Sale Error:', error);
    res.status(500).json({ error: 'Failed to record offline sale' });
  }
};

const getOfflineSales = async (req, res) => {
  try {
    const { start_date, end_date } = req.query;
    
    let query = 'SELECT os.*, p.name as product_display_name FROM offline_sales os LEFT JOIN products p ON os.product_id = p.id';
    const params = [];

    if (start_date && end_date) {
      query += ' WHERE os.sale_date BETWEEN ? AND ?';
      params.push(start_date, end_date);
    } else if (start_date) {
      query += ' WHERE os.sale_date >= ?';
      params.push(start_date);
    } else if (end_date) {
      query += ' WHERE os.sale_date <= ?';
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
