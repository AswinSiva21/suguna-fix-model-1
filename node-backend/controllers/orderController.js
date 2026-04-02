const Order = require('../models/Order');
const Product = require('../models/Product');
const User = require('../models/User');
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

    let total = 0;
    const orderItems = [];

    for (const item of items) {
      const product = await Product.findById(item.product_id);
      if (!product) {
        return res.status(400).json({ error: `Product ${item.product_id} not found` });
      }
      
      const itemTotal = product.price * item.quantity;
      total += itemTotal;
      
      orderItems.push({
        product_id: product._id,
        product_name: product.name,
        quantity: item.quantity,
        price: product.price
      });
    }

    const order = await Order.create({
      user_id: req.user.userId,
      items: orderItems,
      total_amount: total,
      delivery_address,
      delivery_phone,
      notes,
      payment_id,
      payment_status: payment_id ? 'paid' : 'pending'
    });

    const user = await User.findById(req.user.userId);
    await sendOrderConfirmation(order, user.phone);

    res.status(201).json({ success: true, order });
  } catch (error) {
    console.error('Create Order Error:', error);
    res.status(500).json({ error: 'Failed to create order' });
  }
};

const getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({ user_id: req.user.userId })
      .populate('items.product_id', 'name image_url')
      .sort({ createdAt: -1 });

    res.json({ orders });
  } catch (error) {
    console.error('Get My Orders Error:', error);
    res.status(500).json({ error: 'Failed to fetch orders' });
  }
};

const getAllOrders = async (req, res) => {
  try {
    const { status } = req.query;
    
    let query = {};
    if (status) {
      query.status = status;
    }

    const orders = await Order.find(query)
      .populate('user_id', 'name phone')
      .populate('items.product_id', 'name image_url')
      .sort({ createdAt: -1 });

    res.json({ orders });
  } catch (error) {
    console.error('Get All Orders Error:', error);
    res.status(500).json({ error: 'Failed to fetch orders' });
  }
};

const getOrderById = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('user_id', 'name phone')
      .populate('items.product_id', 'name image_url');

    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    res.json({ order });
  } catch (error) {
    console.error('Get Order Error:', error);
    res.status(500).json({ error: 'Failed to fetch order' });
  }
};

const updateOrderStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const { id } = req.params;

    const validStatuses = ['pending', 'confirmed', 'processing', 'delivered', 'cancelled'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }

    const order = await Order.findByIdAndUpdate(
      id,
      { status },
      { new: true }
    ).populate('user_id', 'phone');

    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    if (order.user_id) {
      await sendOrderStatusUpdate(order, order.user_id.phone, status);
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
