import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import api, { getApiErrorMessage } from '../../services/api';
import { useAuth } from '../../context/AuthContext';

export default function LoginPage() {
  const { loginCustomer } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from || '/account';

  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await api.post('/auth/login', form);
      loginCustomer(res.data.data.token, res.data.data.user);
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-16">
      <div className="space-y-6">
        <div>
          <h1 className="text-[32px] font-medium text-[#111111]">Sign In</h1>
          <p className="text-sm text-[#707072] mt-1">Access your enquiry bag, wishlist, and order progress.</p>
        </div>

        {error && <div className="text-sm font-medium text-[#d30005]">{error}</div>}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-[#111111] mb-1.5">Email Address</label>
            <input
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full bg-[#f5f5f5] rounded-full px-4 py-3 text-sm outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#111111] mb-1.5">Password</label>
            <input
              type="password"
              required
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              className="w-full bg-[#f5f5f5] rounded-full px-4 py-3 text-sm outline-none"
            />
          </div>
          <div className="flex justify-end">
            <Link to="/forgot-password" className="text-xs font-medium underline text-[#707072]">
              Forgot password?
            </Link>
          </div>
          <button type="submit" disabled={loading} className="btn-nike-primary w-full">
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <p className="text-center text-sm text-[#707072]">
          Not a member?{' '}
          <Link to="/register" className="underline font-medium text-[#111111]">
            Join Us
          </Link>
        </p>
      </div>
    </div>
  );
}
