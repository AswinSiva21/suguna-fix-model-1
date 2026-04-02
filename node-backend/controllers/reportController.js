const db = require('../config/db');

const getDashboardStats = async (req, res) => {
  try {
    const [[{ total_orders }]] = await db.execute('SELECT COUNT(*) as total_orders FROM orders');
    const [[{ total_revenue }]] = await db.execute('SELECT COALESCE(SUM(total_amount), 0) as total_revenue FROM orders');
    const [[{ total_products }]] = await db.execute('SELECT COUNT(*) as total_products FROM products');
    const [[{ total_services }]] = await db.execute('SELECT COUNT(*) as total_services FROM service_requests');
    const [[{ pending_orders }]] = await db.execute('SELECT COUNT(*) as pending_orders FROM orders WHERE status = "pending"');
    const [[{ pending_services }]] = await db.execute('SELECT COUNT(*) as pending_services FROM service_requests WHERE status = "pending"');
    const [[{ offline_revenue }]] = await db.execute('SELECT COALESCE(SUM(total_amount), 0) as offline_revenue FROM offline_sales');

    res.json({
      stats: {
        total_orders,
        total_revenue: parseFloat(total_revenue) + parseFloat(offline_revenue),
        total_products,
        total_services,
        pending_orders,
        pending_services
      }
    });
  } catch (error) {
    console.error('Get Dashboard Stats Error:', error);
    res.status(500).json({ error: 'Failed to fetch dashboard stats' });
  }
};

const getSalesReport = async (req, res) => {
  try {
    const { period, start_date, end_date } = req.query;

    let dateCondition = '';
    const params = [];

    if (period === 'daily') {
      dateCondition = 'DATE(created_at) = CURDATE()';
    } else if (period === 'weekly') {
      dateCondition = 'YEARWEEK(created_at) = YEARWEEK(NOW())';
    } else if (period === 'monthly') {
      dateCondition = 'MONTH(created_at) = MONTH(NOW()) AND YEAR(created_at) = YEAR(NOW())';
    } else if (period === 'yearly') {
      dateCondition = 'YEAR(created_at) = YEAR(NOW())';
    } else if (start_date && end_date) {
      dateCondition = 'DATE(created_at) BETWEEN ? AND ?';
      params.push(start_date, end_date);
    }

    const whereClause = dateCondition ? `WHERE ${dateCondition}` : '';

    const [onlineSales] = await db.execute(
      `SELECT 
        DATE(created_at) as sale_date,
        COUNT(*) as order_count,
        SUM(total_amount) as total_revenue
      FROM orders 
      ${whereClause}
      GROUP BY DATE(created_at)
      ORDER BY sale_date DESC`,
      params
    );

    const [offlineSales] = await db.execute(
      `SELECT 
        DATE(created_at) as sale_date,
        COUNT(*) as sale_count,
        SUM(total_amount) as total_revenue
      FROM offline_sales
      ${whereClause}
      GROUP BY DATE(created_at)
      ORDER BY sale_date DESC`,
      params
    );

    const [[{ total_online }]] = await db.execute(
      `SELECT COALESCE(SUM(total_amount), 0) as total_online FROM orders ${whereClause}`,
      params
    );

    const [[{ total_offline }]] = await db.execute(
      `SELECT COALESCE(SUM(total_amount), 0) as total_offline FROM offline_sales ${whereClause}`,
      params
    );

    res.json({
      report: {
        online_sales: onlineSales,
        offline_sales: offlineSales,
        total_online_revenue: parseFloat(total_online) || 0,
        total_offline_revenue: parseFloat(total_offline) || 0,
        total_revenue: (parseFloat(total_online) || 0) + (parseFloat(total_offline) || 0)
      }
    });
  } catch (error) {
    console.error('Get Sales Report Error:', error);
    res.status(500).json({ error: 'Failed to generate sales report' });
  }
};

const getTopProducts = async (req, res) => {
  try {
    const [topProducts] = await db.execute(
      `SELECT 
        p.id,
        p.name,
        p.category,
        p.image_url,
        SUM(oi.quantity) as total_sold,
        SUM(oi.quantity * oi.price) as total_revenue
      FROM products p
      LEFT JOIN order_items oi ON p.id = oi.product_id
      GROUP BY p.id
      ORDER BY total_sold DESC
      LIMIT 10`
    );

    res.json({ products: topProducts });
  } catch (error) {
    console.error('Get Top Products Error:', error);
    res.status(500).json({ error: 'Failed to fetch top products' });
  }
};

module.exports = {
  getDashboardStats,
  getSalesReport,
  getTopProducts
};
