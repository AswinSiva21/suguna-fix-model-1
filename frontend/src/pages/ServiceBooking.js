import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { ArrowLeft, Wrench } from 'lucide-react';

const ServiceBooking = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    service_type: '',
    appliance_type: '',
    problem_description: '',
    service_address: '',
    service_phone: user?.phone || '',
    preferred_date: '',
    preferred_time: ''
  });

  const serviceTypes = ['Repair', 'Installation', 'Maintenance', 'Inspection'];
  const applianceTypes = [
    'Television', 'Air Conditioner', 'Refrigerator', 'Washing Machine',
    'Microwave', 'Water Purifier', 'Cooler', 'Other'
  ];

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      await api.post('/api/services', formData);
      navigate('/services', { state: { success: true } });
    } catch (error) {
      console.error('Error booking service:', error);
      alert('Failed to book service. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="pb-20">
      <div className="sticky top-0 bg-white border-b border-slate-200 px-4 py-4 flex items-center gap-3 z-10">
        <button
          onClick={() => navigate(-1)}
          className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
        >
          <ArrowLeft size={24} />
        </button>
        <h1 className="text-lg font-semibold text-slate-900">Book Service</h1>
      </div>

      <form onSubmit={handleSubmit} className="px-4 py-6 space-y-5">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">
            Service Type *
          </label>
          <select
            data-testid="service-type"
            name="service_type"
            value={formData.service_type}
            onChange={handleChange}
            required
            className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">Select service type</option>
            {serviceTypes.map(type => (
              <option key={type} value={type}>{type}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">
            Appliance Type *
          </label>
          <select
            data-testid="appliance-type"
            name="appliance_type"
            value={formData.appliance_type}
            onChange={handleChange}
            required
            className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">Select appliance</option>
            {applianceTypes.map(type => (
              <option key={type} value={type}>{type}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">
            Problem Description *
          </label>
          <textarea
            data-testid="problem-description"
            name="problem_description"
            value={formData.problem_description}
            onChange={handleChange}
            required
            rows={4}
            placeholder="Describe the issue in detail"
            className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">
            Service Address *
          </label>
          <textarea
            data-testid="service-address"
            name="service_address"
            value={formData.service_address}
            onChange={handleChange}
            required
            rows={3}
            placeholder="Enter complete address"
            className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">
            Contact Phone *
          </label>
          <input
            data-testid="service-phone"
            type="tel"
            name="service_phone"
            value={formData.service_phone}
            onChange={handleChange}
            required
            placeholder="+919876543210"
            className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Preferred Date
            </label>
            <input
              data-testid="preferred-date"
              type="date"
              name="preferred_date"
              value={formData.preferred_date}
              onChange={handleChange}
              min={new Date().toISOString().split('T')[0]}
              className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Preferred Time
            </label>
            <input
              data-testid="preferred-time"
              type="time"
              name="preferred_time"
              value={formData.preferred_time}
              onChange={handleChange}
              className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        <button
          data-testid="submit-service-btn"
          type="submit"
          disabled={loading}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white rounded-xl py-3.5 font-semibold flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
        >
          <Wrench size={20} />
          {loading ? 'Booking...' : 'Book Service'}
        </button>
      </form>
    </div>
  );
};

export default ServiceBooking;
