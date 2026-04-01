const db = require('../config/database');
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

    if (!service_type || !appliance_type || !problem_description || !service_address || !service_phone) {
      return res.status(400).json({ error: 'All service fields are required' });
    }

    const [result] = await db.query(
      'INSERT INTO service_requests (user_id, service_type, appliance_type, problem_description, service_address, service_phone, preferred_date, preferred_time) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [req.user.userId, service_type, appliance_type, problem_description, service_address, service_phone, preferred_date, preferred_time]
    );

    const [service] = await db.query('SELECT * FROM service_requests WHERE id = ?', [result.insertId]);

    const [user] = await db.query('SELECT phone FROM users WHERE id = ?', [req.user.userId]);
    await sendServiceConfirmation(service[0], user[0].phone);

    res.status(201).json({ success: true, service: service[0] });
  } catch (error) {
    console.error('Create Service Request Error:', error);
    res.status(500).json({ error: 'Failed to create service request' });
  }
};

const getMyServiceRequests = async (req, res) => {
  try {
    const [services] = await db.query(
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

    const [services] = await db.query(query, params);
    res.json({ services });
  } catch (error) {
    console.error('Get All Services Error:', error);
    res.status(500).json({ error: 'Failed to fetch service requests' });
  }
};

const getServiceRequestById = async (req, res) => {
  try {
    const [services] = await db.query(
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

    const updateFields = ['status = ?'];
    const params = [status];

    if (assigned_to) {
      updateFields.push('assigned_to = ?');
      params.push(assigned_to);
    }

    if (notes) {
      updateFields.push('notes = ?');
      params.push(notes);
    }

    if (status === 'completed') {
      updateFields.push('completion_date = NOW()');
    }

    params.push(id);

    await db.query(
      `UPDATE service_requests SET ${updateFields.join(', ')} WHERE id = ?`,
      params
    );

    const [services] = await db.query(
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
