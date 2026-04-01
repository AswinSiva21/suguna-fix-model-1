import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import api from '../services/api';
import { Package, CheckCircle, Clock, Truck, XCircle } from 'lucide-react';

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const location = useLocation();

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const response = await api.get('/api/orders/my');
      setOrders(response.data.orders);
    } catch (error) {
      console.error('Error fetching orders:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'delivered': return <CheckCircle className="text-emerald-600" size={20} />;
      case 'processing': return <Truck className="text-blue-600" size={20} />;
      case 'confirmed': return <Clock className="text-amber-600" size={20} />;
      case 'cancelled': return <XCircle className="text-red-600" size={20} />;
      default: return <Clock className="text-slate-400" size={20} />;
    }
  };

  const getStatusBadge = (status) => {
    const styles = {
      pending: 'bg-amber-100 text-amber-800',
      confirmed: 'bg-blue-100 text-blue-800',
      processing: 'bg-purple-100 text-purple-800',
      delivered: 'bg-emerald-100 text-emerald-800',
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
        <h1 className="text-2xl font-bold text-slate-900">My Orders</h1>
        <p className="text-sm text-slate-600">{orders.length} orders</p>
      </div>

      {location.state?.success && (
        <div className="mx-4 mt-4 bg-emerald-50 border border-emerald-200 text-emerald-800 px-4 py-3 rounded-xl">
          Order placed successfully! You'll receive updates via SMS.
        </div>
      )}

      <div className="px-4 py-4 space-y-4">
        {orders.length === 0 ? (
          <div className="text-center py-12">
            <Package size={64} className="text-slate-300 mx-auto mb-4" />
            <p className="text-slate-500">No orders yet</p>
          </div>
        ) : (
          orders.map((order) => (
            <div
              key={order.id}
              data-testid={`order-${order.id}`}
              className="bg-white rounded-xl border border-slate-100 shadow-sm p-4"
            >
              <div className="flex justify-between items-start mb-3">
                <div>
                  <p className="font-semibold text-slate-900">Order #{order.id}</p>
                  <p className="text-sm text-slate-500">
                    {new Date(order.created_at).toLocaleDateString()}
                  </p>
                </div>
                <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusBadge(order.status)}`}>
                  {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                </span>
              </div>

              <div className="space-y-2 mb-3">
                {JSON.parse(order.items).map((item, index) => (
                  <div key={index} className="flex items-center gap-3">
                    <img
                      src={item.image_url}
                      alt={item.product_name}
                      className="w-12 h-12 object-cover rounded-lg"
                    />
                    <div className="flex-1">
                      <p className="text-sm font-medium text-slate-900 line-clamp-1">
                        {item.product_name}
                      </p>
                      <p className="text-xs text-slate-500">Qty: {item.quantity}</p>
                    </div>
                    <p className="text-sm font-semibold text-slate-900">
                      ₹{(item.price * item.quantity).toLocaleString()}
                    </p>
                  </div>
                ))}
              </div>

              <div className="border-t border-slate-200 pt-3 flex justify-between items-center">
                <span className="text-sm font-medium text-slate-600">Total</span>
                <span className="text-lg font-bold text-blue-600">₹{order.total_amount.toLocaleString()}</span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default Orders;
