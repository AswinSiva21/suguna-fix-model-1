import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { ArrowLeft, Plus } from 'lucide-react';

const ProductDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    fetchProduct();
  }, [id]);

  const fetchProduct = async () => {
    try {
      const response = await api.get(`/api/products/${id}`);
      setProduct(response.data.product);
    } catch (error) {
      console.error('Error fetching product:', error);
    } finally {
      setLoading(false);
    }
  };

  const addToCart = () => {
    const cart = JSON.parse(localStorage.getItem('cart') || '[]');
    const existingItem = cart.find(item => item.product_id === product.id);

    if (existingItem) {
      existingItem.quantity += quantity;
    } else {
      cart.push({
        product_id: product.id,
        name: product.name,
        price: product.price,
        image_url: product.image_url,
        quantity
      });
    }

    localStorage.setItem('cart', JSON.stringify(cart));
    navigate('/cart');
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen">
        <p className="text-slate-500 mb-4">Product not found</p>
        <button onClick={() => navigate('/products')} className="text-blue-600">
          Back to Products
        </button>
      </div>
    );
  }

  return (
    <div className="pb-24">
      <div className="sticky top-0 bg-white border-b border-slate-200 px-4 py-4 flex items-center gap-3 z-10">
        <button
          data-testid="back-btn"
          onClick={() => navigate(-1)}
          className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
        >
          <ArrowLeft size={24} />
        </button>
        <h1 className="text-lg font-semibold text-slate-900">Product Details</h1>
      </div>

      <img
        src={product.image_url}
        alt={product.name}
        className="w-full h-64 object-cover"
      />

      <div className="px-4 py-6">
        <p className="text-sm text-blue-600 font-medium mb-2">{product.category}</p>
        <h2 className="text-2xl font-bold text-slate-900 mb-3">{product.name}</h2>
        <p className="text-3xl font-bold text-blue-600 mb-4">₹{product.price.toLocaleString()}</p>

        {product.description && (
          <div className="mb-6">
            <h3 className="text-lg font-semibold text-slate-900 mb-2">Description</h3>
            <p className="text-slate-600 leading-relaxed">{product.description}</p>
          </div>
        )}

        {product.stock > 0 ? (
          <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-3 mb-6">
            <p className="text-emerald-800 text-sm font-medium">In Stock ({product.stock} available)</p>
          </div>
        ) : (
          <div className="bg-red-50 border border-red-200 rounded-lg p-3 mb-6">
            <p className="text-red-800 text-sm font-medium">Out of Stock</p>
          </div>
        )}

        <div className="mb-6">
          <label className="block text-sm font-medium text-slate-700 mb-2">Quantity</label>
          <div className="flex items-center gap-4">
            <button
              data-testid="decrease-quantity"
              onClick={() => setQuantity(Math.max(1, quantity - 1))}
              className="w-12 h-12 bg-slate-100 hover:bg-slate-200 rounded-lg font-semibold transition-colors"
            >
              -
            </button>
            <span className="text-xl font-semibold text-slate-900 w-12 text-center">{quantity}</span>
            <button
              data-testid="increase-quantity"
              onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
              disabled={quantity >= product.stock}
              className="w-12 h-12 bg-slate-100 hover:bg-slate-200 rounded-lg font-semibold transition-colors disabled:opacity-50"
            >
              +
            </button>
          </div>
        </div>
      </div>

      <div className="fixed bottom-0 w-full max-w-md bg-white border-t border-slate-200 px-4 py-4">
        <button
          data-testid="add-to-cart-btn"
          onClick={addToCart}
          disabled={product.stock === 0}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white rounded-xl py-3.5 font-semibold flex items-center justify-center gap-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <Plus size={20} />
          Add to Cart
        </button>
      </div>
    </div>
  );
};

export default ProductDetail;
