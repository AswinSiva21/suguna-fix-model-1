import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { ShoppingBag, Wrench, TrendingUp, Package } from 'lucide-react';

const Home = () => {
  const [categories, setCategories] = useState([]);
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [categoriesRes, productsRes] = await Promise.all([
        api.get('/api/products/categories'),
        api.get('/api/products')
      ]);
      setCategories(categoriesRes.data.categories);
      setFeaturedProducts(productsRes.data.products.slice(0, 6));
    } catch (error) {
      console.error('Error fetching data:', error);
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
    <div className="pb-20 min-h-screen">
      {/* Hero Banner */}
      <div 
        className="relative h-40 sm:h-48 md:h-64 lg:h-80 bg-cover bg-center"
        style={{ backgroundImage: 'url(https://images.pexels.com/photos/5463575/pexels-photo-5463575.jpeg)' }}
      >
        <div className="absolute inset-0 bg-gradient-to-r from-blue-900/80 to-blue-600/60"></div>
        <div className="relative h-full flex flex-col justify-center px-4 sm:px-6 lg:px-12 max-w-7xl mx-auto text-white">
          <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold mb-2">Suguna Appliances</h1>
          <p className="text-sm sm:text-base md:text-lg opacity-90">Quality appliances for your home</p>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="px-4 sm:px-6 lg:px-12 max-w-7xl mx-auto -mt-8 mb-8">
        <div className="bg-white rounded-2xl shadow-lg p-4 sm:p-6 grid grid-cols-2 lg:grid-cols-4 gap-4">
          <Link
            to="/products"
            data-testid="browse-products-btn"
            className="flex flex-col items-center gap-2 p-4 sm:p-6 bg-slate-50 rounded-xl hover:bg-slate-100 transition-colors touch-target"
          >
            <ShoppingBag className="text-blue-600" size={32} />
            <span className="text-sm sm:text-base font-medium text-slate-900">Shop Products</span>
          </Link>
          <Link
            to="/services/book"
            data-testid="book-service-btn"
            className="flex flex-col items-center gap-2 p-4 sm:p-6 bg-slate-50 rounded-xl hover:bg-slate-100 transition-colors touch-target"
          >
            <Wrench className="text-blue-600" size={32} />
            <span className="text-sm sm:text-base font-medium text-slate-900">Book Service</span>
          </Link>
          <Link
            to="/orders"
            className="hidden lg:flex flex-col items-center gap-2 p-4 sm:p-6 bg-slate-50 rounded-xl hover:bg-slate-100 transition-colors touch-target"
          >
            <Package className="text-blue-600" size={32} />
            <span className="text-sm sm:text-base font-medium text-slate-900">My Orders</span>
          </Link>
          <Link
            to="/profile"
            className="hidden lg:flex flex-col items-center gap-2 p-4 sm:p-6 bg-slate-50 rounded-xl hover:bg-slate-100 transition-colors touch-target"
          >
            <TrendingUp className="text-blue-600" size={32} />
            <span className="text-sm sm:text-base font-medium text-slate-900">My Profile</span>
          </Link>
        </div>
      </div>

      {/* Categories */}
      <div className="px-4 sm:px-6 lg:px-12 max-w-7xl mx-auto mb-8">
        <h2 className="text-xl sm:text-2xl md:text-3xl font-bold text-slate-900 mb-4">Shop by Category</h2>
        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-3 sm:gap-4">
          {categories.map((category) => (
            <Link
              key={category}
              to={`/products?category=${category}`}
              data-testid={`category-${category.toLowerCase()}-card`}
              className="bg-white rounded-xl border border-slate-100 shadow-sm p-3 sm:p-4 text-center hover:shadow-md transition-shadow touch-target"
            >
              <Package className="mx-auto mb-2 text-blue-600" size={28} />
              <p className="text-xs sm:text-sm font-medium text-slate-900 line-clamp-2">{category}</p>
            </Link>
          ))}
        </div>
      </div>

      {/* Featured Products */}
      <div className="px-4 sm:px-6 lg:px-12 max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl sm:text-2xl md:text-3xl font-bold text-slate-900">Featured Products</h2>
          <Link to="/products" className="text-sm sm:text-base text-blue-600 font-medium hover:text-blue-700">
            View All →
          </Link>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3 sm:gap-4">
          {featuredProducts.map((product) => (
            <Link
              key={product.id}
              to={`/products/${product.id}`}
              data-testid={`product-${product.id}-card`}
              className="bg-white rounded-xl border border-slate-100 shadow-sm overflow-hidden hover:shadow-md transition-shadow"
            >
              <img
                src={product.image_url}
                alt={product.name}
                className="w-full h-32 sm:h-40 md:h-48 object-cover"
              />
              <div className="p-3">
                <h3 className="text-sm font-semibold text-slate-900 mb-1 line-clamp-2">
                  {product.name}
                </h3>
                <p className="text-base sm:text-lg font-bold text-blue-600">₹{product.price.toLocaleString()}</p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Home;
