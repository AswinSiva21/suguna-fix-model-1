const db = require('../config/db');
const { sendOrderConfirmation, sendOrderStatusUpdate } = require('../services/notificationService');

const createOrder = async (req, res) => {
  try {
    const { items, delivery_address, delivery_phone, notes, payment_id } = req.body;

    if (!items || items.length === 0) {
      return res.status(400).json({ error: 'Order items are required' });
    }

    if (!delivery_address || !delivery_phone) {
      return res.status(400).json({ error: 'Delivery address and phone are required' });
    }

    // Calculate total
    let total = 0;
    for (const item of items) {
      const [products] = await db.execute('SELECT price, stock FROM products WHERE id = ?', [item.product_id]);
      if (products.length === 0) {
        return res.status(400).json({ error: `Product ${item.product_id} not found` });
      }
      total += products[0].price * item.quantity;
    }

    // Create order
    const [orderResult] = await db.execute(
      'INSERT INTO orders (user_id, total_amount, delivery_address, delivery_phone, notes, payment_id, status, payment_status) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [req.user.userId, total, delivery_address, delivery_phone, notes || null, payment_id || null, 'pending', payment_id ? 'paid' : 'pending']
    );

    const orderId = orderResult.insertId;

    // Create order items and update stock
    for (const item of items) {
      const [products] = await db.execute('SELECT price FROM products WHERE id = ?', [item.product_id]);
      await db.execute(
        'INSERT INTO order_items (order_id, product_id, quantity, price) VALUES (?, ?, ?, ?)',
        [orderId, item.product_id, item.quantity, products[0].price]
      );
      // Reduce stock
      await db.execute('UPDATE products SET stock = stock - ? WHERE id = ? AND stock >= ?', [item.quantity, item.product_id, item.quantity]);
    }

    const [orders] = await db.execute('SELECT * FROM orders WHERE id = ?', [orderId]);
    const order = orders[0];

    // Send notification
    const [user] = await db.execute('SELECT phone FROM users WHERE id = ?', [req.user.userId]);
    await sendOrderConfirmation(order, user[0].phone);

    res.status(201).json({ success: true, order });
  } catch (error) {
    console.error('Create Order Error:', error);
    res.status(500).json({ error: 'Failed to create order' });
  }
};

const getMyOrders = async (req, res) => {
  try {
    const [orders] = await db.execute(
      `SELECT o.*, 
        GROUP_CONCAT(
          JSON_OBJECT(
            'id', oi.id,
            'product_id', oi.product_id,
            'product_name', p.name,
            'quantity', oi.quantity,
            'price', oi.price,
            'image_url', p.image_url
          )
        ) as items
      FROM orders o
      LEFT JOIN order_items oi ON o.id = oi.order_id
      LEFT JOIN products p ON oi.product_id = p.id
      WHERE o.user_id = ?
      GROUP BY o.id
      ORDER BY o.created_at DESC`,
      [req.user.userId]
    );

    orders.forEach(order => {
      if (order.items) {
        order.items = JSON.parse(`[${order.items}]`);
      } else {
        order.items = [];
      }
    });

    res.json({ orders });
  } catch (error) {
    console.error('Get My Orders Error:', error);
    res.status(500).json({ error: 'Failed to fetch orders' });
  }
};

const getAllOrders = async (req, res) => {
  try {
    const { status } = req.query;
    
    let query = `
      SELECT o.*, u.name as customer_name, u.phone as customer_phone,
        GROUP_CONCAT(
          JSON_OBJECT(
            'id', oi.id,
            'product_id', oi.product_id,
            'product_name', p.name,
            'quantity', oi.quantity,
            'price', oi.price
          )
        ) as items
      FROM orders o
      LEFT JOIN users u ON o.user_id = u.id
      LEFT JOIN order_items oi ON o.id = oi.order_id
      LEFT JOIN products p ON oi.product_id = p.id
    `;
    
    const params = [];
    if (status) {
      query += ' WHERE o.status = ?';
      params.push(status);
    }
    
    query += ' GROUP BY o.id ORDER BY o.created_at DESC';

    const [orders] = await db.execute(query, params);
    
    orders.forEach(order => {
      if (order.items) {
        order.items = JSON.parse(`[${order.items}]`);
      } else {
        order.items = [];
      }
    });

    res.json({ orders });
  } catch (error) {
    console.error('Get All Orders Error:', error);
    res.status(500).json({ error: 'Failed to fetch orders' });
  }
};

const getOrderById = async (req, res) => {
  try {
    const [orders] = await db.execute(
      `SELECT o.*, u.name as customer_name, u.phone as customer_phone,
        GROUP_CONCAT(
          JSON_OBJECT(
            'id', oi.id,
            'product_id', oi.product_id,
            'product_name', p.name,
            'quantity', oi.quantity,
            'price', oi.price,
            'image_url', p.image_url
          )
        ) as items
      FROM orders o
      LEFT JOIN users u ON o.user_id = u.id
      LEFT JOIN order_items oi ON o.id = oi.order_id
      LEFT JOIN products p ON oi.product_id = p.id
      WHERE o.id = ?
      GROUP BY o.id`,
      [req.params.id]
    );

    if (orders.length === 0) {
      return res.status(404).json({ error: 'Order not found' });
    }

    if (orders[0].items) {
      orders[0].items = JSON.parse(`[${orders[0].items}]`);
    } else {
      orders[0].items = [];
    }

    res.json({ order: orders[0] });
  } catch (error) {
    console.error('Get Order Error:', error);
    res.status(500).json({ error: 'Failed to fetch order' });
  }
};

const updateOrderStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const { id } = req.params;

    if (!['pending', 'confirmed', 'processing', 'delivered', 'cancelled'].includes(status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }

    await db.execute('UPDATE orders SET status = ? WHERE id = ?', [status, id]);

    const [orders] = await db.execute(
      'SELECT o.*, u.phone FROM orders o LEFT JOIN users u ON o.user_id = u.id WHERE o.id = ?',
      [id]
    );

    if (orders.length > 0) {
      await sendOrderStatusUpdate(orders[0], orders[0].phone, status);
    }

    res.json({ success: true, message: 'Order status updated' });
  } catch (error) {
    console.error('Update Order Status Error:', error);
    res.status(500).json({ error: 'Failed to update order status' });
  }
};

module.exports = {
  createOrder,
  getMyOrders,
  getAllOrders,
  getOrderById,
  updateOrderStatus
};
