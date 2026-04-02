const Order = require('../models/Order');
const Product = require('../models/Product');
const ServiceRequest = require('../models/ServiceRequest');
const OfflineSale = require('../models/OfflineSale');

const getDashboardStats = async (req, res) => {
  try {
    const [totalOrders, totalProducts, totalServices, pendingOrders, pendingServices] = await Promise.all([
      Order.countDocuments(),
      Product.countDocuments({ is_active: true }),
      ServiceRequest.countDocuments(),
      Order.countDocuments({ status: 'pending' }),
      ServiceRequest.countDocuments({ status: 'pending' })
    ]);

    const revenueData = await Order.aggregate([
      { $match: { payment_status: 'paid' } },
      { $group: { _id: null, total: { $sum: '$total_amount' } } }
    ]);

    const offlineRevenueData = await OfflineSale.aggregate([
      { $group: { _id: null, total: { $sum: '$total_amount' } } }
    ]);

    const onlineRevenue = revenueData[0]?.total || 0;
    const offlineRevenue = offlineRevenueData[0]?.total || 0;

    res.json({
      stats: {
        total_orders: totalOrders,
        total_revenue: onlineRevenue + offlineRevenue,
        total_products: totalProducts,
        total_services: totalServices,
        pending_orders: pendingOrders,
        pending_services: pendingServices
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

    let dateMatch = {};
    let groupBy = '$createdAt';

    if (period === 'daily') {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      dateMatch = { createdAt: { $gte: today } };
    } else if (period === 'weekly') {
      const weekAgo = new Date();
      weekAgo.setDate(weekAgo.getDate() - 7);
      dateMatch = { createdAt: { $gte: weekAgo } };
    } else if (period === 'monthly') {
      const monthStart = new Date();
      monthStart.setDate(1);
      monthStart.setHours(0, 0, 0, 0);
      dateMatch = { createdAt: { $gte: monthStart } };
    } else if (period === 'yearly') {
      const yearStart = new Date();
      yearStart.setMonth(0, 1);
      yearStart.setHours(0, 0, 0, 0);
      dateMatch = { createdAt: { $gte: yearStart } };
    } else if (start_date && end_date) {
      dateMatch = {
        createdAt: {
          $gte: new Date(start_date),
          $lte: new Date(end_date)
        }
      };
    }

    const onlineSales = await Order.aggregate([
      { $match: dateMatch },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          order_count: { $sum: 1 },
          total_revenue: { $sum: '$total_amount' }
        }
      },
      { $sort: { _id: -1 } }
    ]);

    let offlineDateMatch = {};
    if (start_date && end_date) {
      offlineDateMatch = {
        sale_date: {
          $gte: new Date(start_date),
          $lte: new Date(end_date)
        }
      };
    }

    const offlineSales = await OfflineSale.aggregate([
      { $match: offlineDateMatch },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$sale_date' } },
          sale_count: { $sum: 1 },
          total_revenue: { $sum: '$total_amount' }
        }
      },
      { $sort: { _id: -1 } }
    ]);

    const totalOnline = onlineSales.reduce((sum, item) => sum + item.total_revenue, 0);
    const totalOffline = offlineSales.reduce((sum, item) => sum + item.total_revenue, 0);

    res.json({
      report: {
        online_sales: onlineSales,
        offline_sales: offlineSales,
        total_online_revenue: totalOnline,
        total_offline_revenue: totalOffline,
        total_revenue: totalOnline + totalOffline
      }
    });
  } catch (error) {
    console.error('Get Sales Report Error:', error);
    res.status(500).json({ error: 'Failed to generate sales report' });
  }
};

const getTopProducts = async (req, res) => {
  try {
    const topProducts = await Order.aggregate([
      { $unwind: '$items' },
      {
        $group: {
          _id: '$items.product_id',
          product_name: { $first: '$items.product_name' },
          total_sold: { $sum: '$items.quantity' },
          total_revenue: { $sum: { $multiply: ['$items.quantity', '$items.price'] } }
        }
      },
      { $sort: { total_sold: -1 } },
      { $limit: 10 }
    ]);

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
