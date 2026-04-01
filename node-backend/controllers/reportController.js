const db = require('../config/database');

const getDashboardStats = async (req, res) => {
  try {
    const [totalOrders] = await db.query('SELECT COUNT(*) as count FROM orders');
    const [totalRevenue] = await db.query('SELECT SUM(total_amount) as total FROM orders WHERE payment_status = "paid"');
    const [totalProducts] = await db.query('SELECT COUNT(*) as count FROM products WHERE is_active = true');
    const [totalServices] = await db.query('SELECT COUNT(*) as count FROM service_requests');
    const [pendingOrders] = await db.query('SELECT COUNT(*) as count FROM orders WHERE status = "pending"');
    const [pendingServices] = await db.query('SELECT COUNT(*) as count FROM service_requests WHERE status = "pending"');

    const [offlineRevenue] = await db.query('SELECT SUM(total_amount) as total FROM offline_sales');

    const totalRevenueAmount = (parseFloat(totalRevenue[0].total) || 0) + (parseFloat(offlineRevenue[0].total) || 0);

    res.json({
      stats: {
        total_orders: totalOrders[0].count,
        total_revenue: totalRevenueAmount,
        total_products: totalProducts[0].count,
        total_services: totalServices[0].count,
        pending_orders: pendingOrders[0].count,
        pending_services: pendingServices[0].count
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

    const [onlineSales] = await db.query(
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

    let offlineCondition = '';
    const offlineParams = [];

    if (period === 'daily') {
      offlineCondition = 'sale_date = CURDATE()';
    } else if (period === 'weekly') {
      offlineCondition = 'YEARWEEK(sale_date) = YEARWEEK(NOW())';
    } else if (period === 'monthly') {
      offlineCondition = 'MONTH(sale_date) = MONTH(NOW()) AND YEAR(sale_date) = YEAR(NOW())';
    } else if (period === 'yearly') {
      offlineCondition = 'YEAR(sale_date) = YEAR(NOW())';
    } else if (start_date && end_date) {
      offlineCondition = 'sale_date BETWEEN ? AND ?';
      offlineParams.push(start_date, end_date);
    }

    const offlineWhereClause = offlineCondition ? `WHERE ${offlineCondition}` : '';

    const [offlineSales] = await db.query(
      `SELECT 
        sale_date,
        COUNT(*) as sale_count,
        SUM(total_amount) as total_revenue
      FROM offline_sales
      ${offlineWhereClause}
      GROUP BY sale_date
      ORDER BY sale_date DESC`,
      offlineParams
    );

    const [totalOnline] = await db.query(
      `SELECT SUM(total_amount) as total FROM orders ${whereClause}`,
      params
    );

    const [totalOffline] = await db.query(
      `SELECT SUM(total_amount) as total FROM offline_sales ${offlineWhereClause}`,
      offlineParams
    );

    res.json({
      report: {
        online_sales: onlineSales,
        offline_sales: offlineSales,
        total_online_revenue: parseFloat(totalOnline[0].total) || 0,
        total_offline_revenue: parseFloat(totalOffline[0].total) || 0,
        total_revenue: (parseFloat(totalOnline[0].total) || 0) + (parseFloat(totalOffline[0].total) || 0)
      }
    });
  } catch (error) {
    console.error('Get Sales Report Error:', error);
    res.status(500).json({ error: 'Failed to generate sales report' });
  }
};

const getTopProducts = async (req, res) => {
  try {
    const [topProducts] = await db.query(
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
