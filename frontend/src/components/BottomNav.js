import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Home, ShoppingCart, Package, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const BottomNav = () => {
  const location = useLocation();
  const { user } = useAuth();

  const isActive = (path) => location.pathname === path;

  const navItems = [
    { path: '/', icon: Home, label: 'Home', testId: 'nav-home' },
    { path: '/cart', icon: ShoppingCart, label: 'Cart', testId: 'nav-cart' },
    { path: '/orders', icon: Package, label: 'Orders', testId: 'nav-orders' },
    { path: '/profile', icon: User, label: 'Profile', testId: 'nav-profile' },
  ];

  if (!user || location.pathname.startsWith('/admin') || location.pathname === '/login') {
    return null;
  }

  return (
    <div className="fixed bottom-0 w-full max-w-md bg-white border-t border-slate-200 flex justify-around items-center h-16 z-50 safe-bottom">
      {navItems.map(({ path, icon: Icon, label, testId }) => (
        <Link
          key={path}
          to={path}
          data-testid={testId}
          className={`flex flex-col items-center gap-1 py-2 px-4 transition-colors ${
            isActive(path) ? 'text-blue-600' : 'text-slate-400 hover:text-slate-600'
          }`}
        >
          <Icon size={22} strokeWidth={2} />
          <span className="text-xs font-medium">{label}</span>
        </Link>
      ))}
    </div>
  );
};

export default BottomNav;
