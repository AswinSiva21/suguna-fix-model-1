import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { User, Phone, Mail, LogOut, Shield, Package, Wrench } from 'lucide-react';

const Profile = () => {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="pb-20">
      <div className="sticky top-0 bg-white border-b border-slate-200 px-4 py-4 z-10">
        <h1 className="text-2xl font-bold text-slate-900">Profile</h1>
      </div>

      <div className="px-4 py-6 space-y-6">
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
          <div className="flex items-center gap-4 mb-6">
            <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center">
              <User size={32} className="text-blue-600" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-900">{user?.name || 'User'}</h2>
              {isAdmin() && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-emerald-100 text-emerald-800 rounded-full text-xs font-medium mt-1">
                  <Shield size={12} />
                  Admin
                </span>
              )}
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex items-center gap-3 text-slate-700">
              <Phone size={18} className="text-slate-400" />
              <span>{user?.phone}</span>
            </div>
            {user?.email && (
              <div className="flex items-center gap-3 text-slate-700">
                <Mail size={18} className="text-slate-400" />
                <span>{user?.email}</span>
              </div>
            )}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
          <button
            onClick={() => navigate('/orders')}
            className="w-full flex items-center gap-3 px-4 py-4 hover:bg-slate-50 transition-colors border-b border-slate-100"
          >
            <Package size={20} className="text-blue-600" />
            <span className="flex-1 text-left font-medium text-slate-900">My Orders</span>
            <span className="text-slate-400">›</span>
          </button>
          <button
            onClick={() => navigate('/services')}
            className="w-full flex items-center gap-3 px-4 py-4 hover:bg-slate-50 transition-colors"
          >
            <Wrench size={20} className="text-blue-600" />
            <span className="flex-1 text-left font-medium text-slate-900">My Services</span>
            <span className="text-slate-400">›</span>
          </button>
        </div>

        {isAdmin() && (
          <button
            onClick={() => navigate('/admin')}
            className="w-full bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl py-3.5 font-semibold flex items-center justify-center gap-2 transition-colors"
          >
            <Shield size={20} />
            Admin Dashboard
          </button>
        )}

        <button
          data-testid="logout-btn"
          onClick={handleLogout}
          className="w-full bg-red-50 hover:bg-red-100 text-red-600 rounded-xl py-3.5 font-semibold flex items-center justify-center gap-2 transition-colors"
        >
          <LogOut size={20} />
          Logout
        </button>
      </div>
    </div>
  );
};

export default Profile;
