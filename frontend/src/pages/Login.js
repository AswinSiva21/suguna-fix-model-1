import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { Phone, KeyRound, User, Mail, UserPlus } from 'lucide-react';

const Login = () => {
  const [step, setStep] = useState(1);
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [isNewUser, setIsNewUser] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSendOTP = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await api.post('/api/auth/send-otp', { phone });
      
      // Show the OTP that was generated
      const generatedOTP = response.data.otp;
      if (generatedOTP) {
        setError(`✅ OTP Generated: ${generatedOTP} (Valid for 10 minutes)`);
      } else if (response.data.mock) {
        setError('Development Mode: Check console for OTP');
      } else {
        setError('OTP sent successfully to your phone!');
      }
      
      console.log('📱 OTP Response:', response.data);
      setStep(2);
    } catch (err) {
      console.error('OTP Error:', err);
      setError(err.response?.data?.error || err.message || 'Failed to send OTP. Please check your connection.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOTP = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      console.log('Verifying OTP:', { phone, otp });
      const response = await api.post('/api/auth/verify-otp', {
        phone,
        otp,
        name: name || undefined,
        email: email || undefined,
      });

      console.log('Verification Response:', response.data);
      login(response.data.user, response.data.token);
      
      if (response.data.user.role === 'admin') {
        navigate('/admin');
      } else {
        navigate('/');
      }
    } catch (err) {
      console.error('Verify Error:', err);
      console.error('Error Response:', err.response?.data);
      setError(err.response?.data?.error || err.message || 'Invalid OTP. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4 py-8">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-lg p-6 sm:p-8">
        <div className="text-center mb-6 sm:mb-8">
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 mb-2">Suguna Appliances</h1>
          <p className="text-sm sm:text-base text-slate-600">
            {step === 1 ? 'Login or Register' : isNewUser ? 'Complete Registration' : 'Verify OTP'}
          </p>
        </div>

        {step === 1 ? (
          <form onSubmit={handleSendOTP} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Phone Number
              </label>
              <div className="relative">
                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                <input
                  data-testid="login-phone-input"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+919876543210"
                  required
                  className="w-full pl-12 pr-4 py-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <p className="text-xs text-slate-500 mt-1">
                Enter phone with country code (e.g., +91 for India)
              </p>
            </div>

            {error && (
              <div className={`border px-4 py-3 rounded-lg text-sm ${
                error.includes('successfully') || error.includes('Development Mode')
                  ? 'bg-amber-50 border-amber-200 text-amber-800'
                  : 'bg-red-50 border-red-200 text-red-800'
              }`}>
                {error}
              </div>
            )}

            <button
              data-testid="send-otp-btn"
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white rounded-xl py-3.5 font-semibold transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
            >
              <Phone size={20} />
              {loading ? 'Sending...' : 'Send OTP'}
            </button>

            <div className="text-center text-sm text-slate-600">
              <p>New users will be registered automatically</p>
            </div>
          </form>
        ) : (
          <form onSubmit={handleVerifyOTP} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Enter OTP *
              </label>
              <div className="relative">
                <KeyRound className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                <input
                  data-testid="otp-input"
                  type="text"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  placeholder="123456"
                  required
                  maxLength={6}
                  className="w-full pl-12 pr-4 py-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-lg tracking-widest text-center font-semibold"
                />
              </div>
              <p className="text-xs text-slate-500 mt-1">
                Enter the 6-digit OTP sent to {phone}
              </p>
            </div>

            <div className="bg-blue-50 border border-blue-100 rounded-xl p-4">
              <div className="flex items-start gap-2">
                <UserPlus className="text-blue-600 mt-0.5" size={18} />
                <div className="flex-1">
                  <p className="text-sm font-medium text-blue-900 mb-2">
                    Optional: Complete your profile
                  </p>
                  
                  <div className="space-y-3">
                    <div>
                      <label className="block text-xs font-medium text-blue-800 mb-1">
                        Your Name
                      </label>
                      <div className="relative">
                        <User className="absolute left-2 top-1/2 -translate-y-1/2 text-blue-400" size={16} />
                        <input
                          data-testid="name-input"
                          type="text"
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder="Your Name"
                          className="w-full pl-9 pr-3 py-2 border border-blue-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm bg-white"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-blue-800 mb-1">
                        Email Address
                      </label>
                      <div className="relative">
                        <Mail className="absolute left-2 top-1/2 -translate-y-1/2 text-blue-400" size={16} />
                        <input
                          data-testid="email-input"
                          type="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="email@example.com"
                          className="w-full pl-9 pr-3 py-2 border border-blue-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm bg-white"
                        />
                      </div>
                    </div>
                  </div>
                  
                  <p className="text-xs text-blue-700 mt-2">
                    You can skip and add these details later in your profile
                  </p>
                </div>
              </div>
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded-lg text-sm">
                {error}
              </div>
            )}

            <div className="flex gap-3">
              <button
                data-testid="back-btn"
                type="button"
                onClick={() => {
                  setStep(1);
                  setOtp('');
                  setError('');
                }}
                className="w-full bg-slate-100 hover:bg-slate-200 text-slate-900 rounded-xl py-3.5 font-semibold transition-colors"
              >
                Back
              </button>
              <button
                data-testid="verify-otp-btn"
                type="submit"
                disabled={loading}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white rounded-xl py-3.5 font-semibold transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {loading ? 'Verifying...' : 'Verify & Continue'}
              </button>
            </div>

            <button
              type="button"
              onClick={handleSendOTP}
              className="w-full text-sm text-blue-600 hover:text-blue-700 font-medium"
            >
              Resend OTP
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

export default Login;
