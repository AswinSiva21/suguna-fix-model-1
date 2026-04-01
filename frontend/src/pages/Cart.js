import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Trash2, ShoppingBag } from 'lucide-react';

const Cart = () => {
  const [cart, setCart] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    loadCart();
  }, []);

  const loadCart = () => {
    const storedCart = JSON.parse(localStorage.getItem('cart') || '[]');
    setCart(storedCart);
  };

  const updateQuantity = (index, newQuantity) => {
    if (newQuantity < 1) return;
    const updatedCart = [...cart];
    updatedCart[index].quantity = newQuantity;
    setCart(updatedCart);
    localStorage.setItem('cart', JSON.stringify(updatedCart));
  };

  const removeItem = (index) => {
    const updatedCart = cart.filter((_, i) => i !== index);
    setCart(updatedCart);
    localStorage.setItem('cart', JSON.stringify(updatedCart));
  };

  const getTotal = () => {
    return cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  };

  if (cart.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen pb-20 px-4">
        <ShoppingBag size={64} className="text-slate-300 mb-4" />
        <p className="text-slate-500 mb-6 text-center">Your cart is empty</p>
        <button
          onClick={() => navigate('/products')}
          className="bg-blue-600 hover:bg-blue-700 text-white rounded-xl px-6 py-3 font-semibold transition-colors"
        >
          Browse Products
        </button>
      </div>
    );
  }

  return (
    <div className="pb-32">
      <div className="sticky top-0 bg-white border-b border-slate-200 px-4 py-4 z-10">
        <h1 className="text-2xl font-bold text-slate-900">Shopping Cart</h1>
        <p className="text-sm text-slate-600">{cart.length} items</p>
      </div>

      <div className="px-4 py-4 space-y-4">
        {cart.map((item, index) => (
          <div
            key={index}
            data-testid={`cart-item-${index}`}
            className="bg-white rounded-xl border border-slate-100 shadow-sm p-4 flex gap-4"
          >
            <img
              src={item.image_url}
              alt={item.name}
              className="w-20 h-20 object-cover rounded-lg"
            />
            <div className="flex-1">
              <h3 className="font-semibold text-slate-900 mb-1 line-clamp-2">{item.name}</h3>
              <p className="text-lg font-bold text-blue-600 mb-2">₹{item.price.toLocaleString()}</p>
              <div className="flex items-center gap-3">
                <button
                  data-testid={`decrease-qty-${index}`}
                  onClick={() => updateQuantity(index, item.quantity - 1)}
                  className="w-8 h-8 bg-slate-100 hover:bg-slate-200 rounded-lg font-semibold text-sm transition-colors"
                >
                  -
                </button>
                <span className="font-semibold text-slate-900 w-8 text-center">{item.quantity}</span>
                <button
                  data-testid={`increase-qty-${index}`}
                  onClick={() => updateQuantity(index, item.quantity + 1)}
                  className="w-8 h-8 bg-slate-100 hover:bg-slate-200 rounded-lg font-semibold text-sm transition-colors"
                >
                  +
                </button>
                <button
                  data-testid={`remove-item-${index}`}
                  onClick={() => removeItem(index)}
                  className="ml-auto p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="fixed bottom-16 w-full max-w-md bg-white border-t border-slate-200 px-4 py-4 space-y-3">
        <div className="flex justify-between items-center">
          <span className="text-lg font-semibold text-slate-900">Total</span>
          <span className="text-2xl font-bold text-blue-600">₹{getTotal().toLocaleString()}</span>
        </div>
        <button
          data-testid="checkout-btn"
          onClick={() => navigate('/checkout')}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white rounded-xl py-3.5 font-semibold transition-colors"
        >
          Proceed to Checkout
        </button>
      </div>
    </div>
  );
};

export default Cart;
