import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import { TrendingUp, Package, ShoppingCart, Wrench, DollarSign, Clock } from 'lucide-react';

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const response = await api.get('/api/reports/dashboard');
      setStats(response.data.stats);
    } catch (error) {
      console.error('Error fetching stats:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="max-w-7xl mx-auto px-4 py-6">
        <h1 className="text-3xl font-bold text-slate-900 mb-6">Admin Dashboard</h1>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
          <div className="bg-white rounded-xl border border-slate-200 p-6">
            <div className="flex items-center justify-between mb-2">
              <DollarSign size={24} className="text-emerald-600" />
              <span className="text-xs text-slate-500">Total Revenue</span>
            </div>
            <p className="text-2xl font-bold text-slate-900">₹{stats?.total_revenue?.toLocaleString() || 0}</p>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 p-6">
            <div className="flex items-center justify-between mb-2">
              <ShoppingCart size={24} className="text-blue-600" />
              <span className="text-xs text-slate-500">Total Orders</span>
            </div>
            <p className="text-2xl font-bold text-slate-900">{stats?.total_orders || 0}</p>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 p-6">
            <div className="flex items-center justify-between mb-2">
              <Wrench size={24} className="text-purple-600" />
              <span className="text-xs text-slate-500">Service Requests</span>
            </div>
            <p className="text-2xl font-bold text-slate-900">{stats?.total_services || 0}</p>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 p-6">
            <div className="flex items-center justify-between mb-2">
              <Package size={24} className="text-amber-600" />
              <span className="text-xs text-slate-500">Active Products</span>
            </div>
            <p className="text-2xl font-bold text-slate-900">{stats?.total_products || 0}</p>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 p-6">
            <div className="flex items-center justify-between mb-2">
              <Clock size={24} className="text-red-600" />
              <span className="text-xs text-slate-500">Pending Orders</span>
            </div>
            <p className="text-2xl font-bold text-slate-900">{stats?.pending_orders || 0}</p>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 p-6">
            <div className="flex items-center justify-between mb-2">
              <Clock size={24} className="text-orange-600" />
              <span className="text-xs text-slate-500">Pending Services</span>
            </div>
            <p className="text-2xl font-bold text-slate-900">{stats?.pending_services || 0}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Link
            to="/admin/products"
            data-testid="admin-products-link"
            className="bg-white hover:bg-slate-50 rounded-xl border border-slate-200 p-6 transition-colors"
          >
            <Package size={32} className="text-blue-600 mb-3" />
            <h3 className="font-semibold text-slate-900 mb-1">Products</h3>
            <p className="text-sm text-slate-500">Manage inventory</p>
          </Link>

          <Link
            to="/admin/orders"
            data-testid="admin-orders-link"
            className="bg-white hover:bg-slate-50 rounded-xl border border-slate-200 p-6 transition-colors"
          >
            <ShoppingCart size={32} className="text-emerald-600 mb-3" />
            <h3 className="font-semibold text-slate-900 mb-1">Orders</h3>
            <p className="text-sm text-slate-500">View & manage orders</p>
          </Link>

          <Link
            to="/admin/services"
            data-testid="admin-services-link"
            className="bg-white hover:bg-slate-50 rounded-xl border border-slate-200 p-6 transition-colors"
          >
            <Wrench size={32} className="text-purple-600 mb-3" />
            <h3 className="font-semibold text-slate-900 mb-1">Services</h3>
            <p className="text-sm text-slate-500">Manage service requests</p>
          </Link>

          <Link
            to="/admin/offline-sales"
            data-testid="admin-offline-sales-link"
            className="bg-white hover:bg-slate-50 rounded-xl border border-slate-200 p-6 transition-colors"
          >
            <DollarSign size={32} className="text-amber-600 mb-3" />
            <h3 className="font-semibold text-slate-900 mb-1">Offline Sales</h3>
            <p className="text-sm text-slate-500">Record in-shop sales</p>
          </Link>

          <Link
            to="/admin/reports"
            data-testid="admin-reports-link"
            className="bg-white hover:bg-slate-50 rounded-xl border border-slate-200 p-6 transition-colors"
          >
            <TrendingUp size={32} className="text-red-600 mb-3" />
            <h3 className="font-semibold text-slate-900 mb-1">Reports</h3>
            <p className="text-sm text-slate-500">View analytics</p>
          </Link>
        </div>

        <div className="mt-8">
          <Link
            to="/"
            className="inline-block bg-blue-600 hover:bg-blue-700 text-white rounded-xl px-6 py-3 font-semibold transition-colors"
          >
            ← Back to Store
          </Link>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
