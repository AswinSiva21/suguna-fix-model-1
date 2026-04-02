const db = require('../config/db');
const { sendServiceConfirmation, sendServiceStatusUpdate } = require('../services/notificationService');

const createServiceRequest = async (req, res) => {
  try {
    const {
      service_type,
      appliance_type,
      problem_description,
      service_address,
      service_phone,
      preferred_date,
      preferred_time
    } = req.body;

    if (!service_type || !problem_description || !service_address) {
      return res.status(400).json({ error: 'Service type, description, and address are required' });
    }

    const [result] = await db.execute(
      'INSERT INTO service_requests (user_id, service_type, appliance_type, problem_description, service_address, service_phone, preferred_date, preferred_time, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [
        req.user.userId,
        service_type,
        appliance_type || service_type,
        problem_description,
        service_address,
        service_phone || '',
        preferred_date || null,
        preferred_time || null,
        'pending'
      ]
    );

    const [service] = await db.execute('SELECT * FROM service_requests WHERE id = ?', [result.insertId]);

    const [user] = await db.execute('SELECT phone FROM users WHERE id = ?', [req.user.userId]);
    await sendServiceConfirmation(service[0], user[0].phone);

    res.status(201).json({ success: true, service: service[0] });
  } catch (error) {
    console.error('Create Service Request Error:', error);
    res.status(500).json({ error: 'Failed to create service request' });
  }
};

const getMyServiceRequests = async (req, res) => {
  try {
    const [services] = await db.execute(
      'SELECT * FROM service_requests WHERE user_id = ? ORDER BY created_at DESC',
      [req.user.userId]
    );
    res.json({ services });
  } catch (error) {
    console.error('Get My Services Error:', error);
    res.status(500).json({ error: 'Failed to fetch service requests' });
  }
};

const getAllServiceRequests = async (req, res) => {
  try {
    const { status } = req.query;
    
    let query = `
      SELECT sr.*, u.name as customer_name, u.phone as customer_phone
      FROM service_requests sr
      LEFT JOIN users u ON sr.user_id = u.id
    `;
    
    const params = [];
    if (status) {
      query += ' WHERE sr.status = ?';
      params.push(status);
    }
    
    query += ' ORDER BY sr.created_at DESC';

    const [services] = await db.execute(query, params);
    res.json({ services });
  } catch (error) {
    console.error('Get All Services Error:', error);
    res.status(500).json({ error: 'Failed to fetch service requests' });
  }
};

const getServiceRequestById = async (req, res) => {
  try {
    const [services] = await db.execute(
      'SELECT sr.*, u.name as customer_name, u.phone as customer_phone FROM service_requests sr LEFT JOIN users u ON sr.user_id = u.id WHERE sr.id = ?',
      [req.params.id]
    );

    if (services.length === 0) {
      return res.status(404).json({ error: 'Service request not found' });
    }

    res.json({ service: services[0] });
  } catch (error) {
    console.error('Get Service Error:', error);
    res.status(500).json({ error: 'Failed to fetch service request' });
  }
};

const updateServiceStatus = async (req, res) => {
  try {
    const { status, assigned_to, notes } = req.body;
    const { id } = req.params;

    if (!['pending', 'confirmed', 'in_progress', 'completed', 'cancelled'].includes(status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }

    let updateQuery = 'UPDATE service_requests SET status = ?';
    const params = [status];

    if (assigned_to) {
      updateQuery += ', assigned_to = ?';
      params.push(assigned_to);
    }
    if (notes) {
      updateQuery += ', notes = ?';
      params.push(notes);
    }
    if (status === 'completed') {
      updateQuery += ', completion_date = NOW()';
    }

    updateQuery += ' WHERE id = ?';
    params.push(id);

    await db.execute(updateQuery, params);

    const [services] = await db.execute(
      'SELECT sr.*, u.phone FROM service_requests sr LEFT JOIN users u ON sr.user_id = u.id WHERE sr.id = ?',
      [id]
    );

    if (services.length > 0) {
      await sendServiceStatusUpdate(services[0], services[0].phone, status);
    }

    res.json({ success: true, message: 'Service status updated' });
  } catch (error) {
    console.error('Update Service Status Error:', error);
    res.status(500).json({ error: 'Failed to update service status' });
  }
};

module.exports = {
  createServiceRequest,
  getMyServiceRequests,
  getAllServiceRequests,
  getServiceRequestById,
  updateServiceStatus
};
