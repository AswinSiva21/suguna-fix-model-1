const OfflineSale = require('../models/OfflineSale');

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

    const sale = await OfflineSale.create({
      product_id,
      product_name,
      quantity,
      price,
      total_amount,
      customer_name,
      customer_phone,
      payment_method,
      sale_date,
      recorded_by: req.user.userId,
      notes
    });

    res.status(201).json({ success: true, sale });
  } catch (error) {
    console.error('Record Offline Sale Error:', error);
    res.status(500).json({ error: 'Failed to record offline sale' });
  }
};

const getOfflineSales = async (req, res) => {
  try {
    const { start_date, end_date } = req.query;
    
    let query = {};

    if (start_date && end_date) {
      query.sale_date = {
        $gte: new Date(start_date),
        $lte: new Date(end_date)
      };
    } else if (start_date) {
      query.sale_date = { $gte: new Date(start_date) };
    } else if (end_date) {
      query.sale_date = { $lte: new Date(end_date) };
    }

    const sales = await OfflineSale.find(query)
      .populate('product_id', 'name')
      .populate('recorded_by', 'name')
      .sort({ sale_date: -1, createdAt: -1 });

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
