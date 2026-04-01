import React, { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import api from '../services/api';
import { Wrench, Clock } from 'lucide-react';

const MyServices = () => {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    fetchServices();
  }, []);

  const fetchServices = async () => {
    try {
      const response = await api.get('/api/services/my');
      setServices(response.data.services);
    } catch (error) {
      console.error('Error fetching services:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    const styles = {
      pending: 'bg-amber-100 text-amber-800',
      confirmed: 'bg-blue-100 text-blue-800',
      in_progress: 'bg-purple-100 text-purple-800',
      completed: 'bg-emerald-100 text-emerald-800',
      cancelled: 'bg-red-100 text-red-800'
    };
    return styles[status] || 'bg-slate-100 text-slate-800';
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="pb-20">
      <div className="sticky top-0 bg-white border-b border-slate-200 px-4 py-4 z-10">
        <h1 className="text-2xl font-bold text-slate-900">My Services</h1>
        <p className="text-sm text-slate-600">{services.length} requests</p>
      </div>

      {location.state?.success && (
        <div className="mx-4 mt-4 bg-emerald-50 border border-emerald-200 text-emerald-800 px-4 py-3 rounded-xl">
          Service request submitted! We'll contact you soon.
        </div>
      )}

      <div className="px-4 py-4">
        <button
          onClick={() => navigate('/services/book')}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white rounded-xl py-3 font-semibold mb-4 transition-colors"
        >
          + Book New Service
        </button>

        <div className="space-y-4">
          {services.length === 0 ? (
            <div className="text-center py-12">
              <Wrench size={64} className="text-slate-300 mx-auto mb-4" />
              <p className="text-slate-500">No service requests yet</p>
            </div>
          ) : (
            services.map((service) => (
              <div
                key={service.id}
                data-testid={`service-${service.id}`}
                className="bg-white rounded-xl border border-slate-100 shadow-sm p-4"
              >
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <p className="font-semibold text-slate-900">Request #{service.id}</p>
                    <p className="text-sm text-slate-500">
                      {new Date(service.created_at).toLocaleDateString()}
                    </p>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusBadge(service.status)}`}>
                    {service.status.replace('_', ' ').toUpperCase()}
                  </span>
                </div>

                <div className="space-y-2 mb-3">
                  <div className="flex items-center gap-2">
                    <Wrench size={16} className="text-blue-600" />
                    <p className="text-sm text-slate-900">
                      <span className="font-medium">{service.service_type}</span> - {service.appliance_type}
                    </p>
                  </div>
                  <p className="text-sm text-slate-600">{service.problem_description}</p>
                  {service.preferred_date && (
                    <div className="flex items-center gap-2 text-sm text-slate-500">
                      <Clock size={16} />
                      {new Date(service.preferred_date).toLocaleDateString()}
                      {service.preferred_time && ` at ${service.preferred_time}`}
                    </div>
                  )}
                </div>

                {service.assigned_to && (
                  <div className="bg-blue-50 border border-blue-100 rounded-lg p-2 text-sm">
                    <span className="text-blue-900">Assigned to: {service.assigned_to}</span>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default MyServices;
