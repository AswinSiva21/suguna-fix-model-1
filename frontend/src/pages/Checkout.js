import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { MapPin, Phone, CreditCard, ArrowLeft } from 'lucide-react';

const Checkout = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    delivery_address: '',
    delivery_phone: user?.phone || '',
    notes: ''
  });

  const cart = JSON.parse(localStorage.getItem('cart') || '[]');
  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const loadRazorpay = () => {
    return new Promise((resolve) => {
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  const handlePayment = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await loadRazorpay();
      if (!res) {
        alert('Razorpay SDK failed to load. Check your internet connection.');
        setLoading(false);
        return;
      }

      const { data: orderData } = await api.post('/api/payment/create-order', {
        amount: total
      });

      const options = {
        key: process.env.REACT_APP_RAZORPAY_KEY_ID,
        amount: orderData.order.amount,
        currency: orderData.order.currency,
        name: 'Suguna Appliances',
        description: 'Product Purchase',
        order_id: orderData.order.id,
        handler: async (response) => {
          try {
            await api.post('/api/payment/verify', response);
            await placeOrder(response.razorpay_payment_id);
          } catch (error) {
            alert('Payment verification failed');
            setLoading(false);
          }
        },
        prefill: {
          name: user.name || '',
          email: user.email || '',
          contact: formData.delivery_phone
        },
        theme: {
          color: '#2563EB'
        }
      };

      const paymentObject = new window.Razorpay(options);
      paymentObject.open();
      setLoading(false);
    } catch (error) {
      console.error('Payment error:', error);
      alert('Payment failed. Please try again.');
      setLoading(false);
    }
  };

  const placeOrder = async (payment_id) => {
    try {
      await api.post('/api/orders', {
        items: cart.map(item => ({
          product_id: item.product_id,
          quantity: item.quantity
        })),
        ...formData,
        payment_id
      });

      localStorage.removeItem('cart');
      navigate('/orders', { state: { success: true } });
    } catch (error) {
      console.error('Order placement error:', error);
      alert('Failed to place order. Please contact support.');
    }
  };

  if (cart.length === 0) {
    navigate('/cart');
    return null;
  }

  return (
    <div className="pb-24">
      <div className="sticky top-0 bg-white border-b border-slate-200 px-4 py-4 flex items-center gap-3 z-10">
        <button
          onClick={() => navigate(-1)}
          className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
        >
          <ArrowLeft size={24} />
        </button>
        <h1 className="text-lg font-semibold text-slate-900">Checkout</h1>
      </div>

      <form onSubmit={handlePayment} className="px-4 py-6 space-y-6">
        <div className="bg-white rounded-xl border border-slate-100 shadow-sm p-4">
          <h2 className="font-semibold text-slate-900 mb-4">Order Summary</h2>
          {cart.map((item, index) => (
            <div key={index} className="flex justify-between items-center py-2">
              <div className="flex-1">
                <p className="text-sm font-medium text-slate-900">{item.name}</p>
                <p className="text-xs text-slate-500">Qty: {item.quantity}</p>
              </div>
              <p className="font-semibold text-slate-900">₹{(item.price * item.quantity).toLocaleString()}</p>
            </div>
          ))}
          <div className="border-t border-slate-200 mt-3 pt-3 flex justify-between items-center">
            <span className="font-semibold text-slate-900">Total</span>
            <span className="text-xl font-bold text-blue-600">₹{total.toLocaleString()}</span>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">
            <MapPin className="inline mr-1" size={16} />
            Delivery Address *
          </label>
          <textarea
            data-testid="delivery-address"
            name="delivery_address"
            value={formData.delivery_address}
            onChange={handleChange}
            required
            rows={3}
            placeholder="Enter your complete delivery address"
            className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">
            <Phone className="inline mr-1" size={16} />
            Delivery Phone *
          </label>
          <input
            data-testid="delivery-phone"
            type="tel"
            name="delivery_phone"
            value={formData.delivery_phone}
            onChange={handleChange}
            required
            placeholder="+919876543210"
            className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">
            Additional Notes (Optional)
          </label>
          <textarea
            data-testid="notes"
            name="notes"
            value={formData.notes}
            onChange={handleChange}
            rows={2}
            placeholder="Any special instructions?"
            className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div className="fixed bottom-0 w-full max-w-md bg-white border-t border-slate-200 px-4 py-4 left-0">
          <button
            data-testid="pay-now-btn"
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white rounded-xl py-3.5 font-semibold flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
          >
            <CreditCard size={20} />
            {loading ? 'Processing...' : `Pay ₹${total.toLocaleString()}`}
          </button>
        </div>
      </form>
    </div>
  );
};

export default Checkout;
