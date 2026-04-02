const ServiceRequest = require('../models/ServiceRequest');
const User = require('../models/User');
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

    const service = await ServiceRequest.create({
      user_id: req.user.userId,
      service_type,
      appliance_type,
      problem_description,
      service_address,
      service_phone,
      preferred_date,
      preferred_time
    });

    const user = await User.findById(req.user.userId);
    await sendServiceConfirmation(service, user.phone);

    res.status(201).json({ success: true, service });
  } catch (error) {
    console.error('Create Service Request Error:', error);
    res.status(500).json({ error: 'Failed to create service request' });
  }
};

const getMyServiceRequests = async (req, res) => {
  try {
    const services = await ServiceRequest.find({ user_id: req.user.userId })
      .sort({ createdAt: -1 });
    res.json({ services });
  } catch (error) {
    console.error('Get My Services Error:', error);
    res.status(500).json({ error: 'Failed to fetch service requests' });
  }
};

const getAllServiceRequests = async (req, res) => {
  try {
    const { status } = req.query;
    
    let query = {};
    if (status) {
      query.status = status;
    }

    const services = await ServiceRequest.find(query)
      .populate('user_id', 'name phone')
      .sort({ createdAt: -1 });

    res.json({ services });
  } catch (error) {
    console.error('Get All Services Error:', error);
    res.status(500).json({ error: 'Failed to fetch service requests' });
  }
};

const getServiceRequestById = async (req, res) => {
  try {
    const service = await ServiceRequest.findById(req.params.id)
      .populate('user_id', 'name phone');

    if (!service) {
      return res.status(404).json({ error: 'Service request not found' });
    }

    res.json({ service });
  } catch (error) {
    console.error('Get Service Error:', error);
    res.status(500).json({ error: 'Failed to fetch service request' });
  }
};

const updateServiceStatus = async (req, res) => {
  try {
    const { status, assigned_to, notes } = req.body;
    const { id } = req.params;

    const validStatuses = ['pending', 'confirmed', 'in_progress', 'completed', 'cancelled'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }

    const updateData = { status };
    if (assigned_to) updateData.assigned_to = assigned_to;
    if (notes) updateData.notes = notes;
    if (status === 'completed') updateData.completion_date = new Date();

    const service = await ServiceRequest.findByIdAndUpdate(
      id,
      updateData,
      { new: true }
    ).populate('user_id', 'phone');

    if (!service) {
      return res.status(404).json({ error: 'Service request not found' });
    }

    if (service.user_id) {
      await sendServiceStatusUpdate(service, service.user_id.phone, status);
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
