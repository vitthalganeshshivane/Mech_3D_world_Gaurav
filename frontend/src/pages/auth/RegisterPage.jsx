import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api, { getApiErrorMessage } from '../../services/api';
import { useAuth } from '../../context/AuthContext';

export default function RegisterPage() {
  const { loginCustomer } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    fullName: '',
    email: '',
    mobile: '',
    password: '',
    confirmPassword: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (form.password !== form.confirmPassword) {
      setError('Password confirmation does not match.');
      return;
    }
    setLoading(true);
    try {
      const res = await api.post('/auth/register', form);
      loginCustomer(res.data.data.token, res.data.data.user);
      navigate('/account', { replace: true });
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-14">
      <div className="space-y-6">
        <div>
          <h1 className="text-[32px] font-medium text-[#111111]">Become a Member</h1>
          <p className="text-sm text-[#707072] mt-1">Immediate registration — no OTP verification required.</p>
        </div>

        {error && <div className="text-sm font-medium text-[#d30005]">{error}</div>}

        <form onSubmit={handleSubmit} className="space-y-4">
          <input required minLength={2} placeholder="Full Name *" value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} className="w-full bg-[#f5f5f5] rounded-full px-4 py-3 text-sm outline-none" />
          <input type="email" required placeholder="Email Address *" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full bg-[#f5f5f5] rounded-full px-4 py-3 text-sm outline-none" />
          <input required placeholder="Mobile Number *" value={form.mobile} onChange={(e) => setForm({ ...form, mobile: e.target.value })} className="w-full bg-[#f5f5f5] rounded-full px-4 py-3 text-sm outline-none" />
          <input type="password" required minLength={8} placeholder="Password (min 8 chars) *" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="w-full bg-[#f5f5f5] rounded-full px-4 py-3 text-sm outline-none" />
          <input type="password" required minLength={8} placeholder="Confirm Password *" value={form.confirmPassword} onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })} className="w-full bg-[#f5f5f5] rounded-full px-4 py-3 text-sm outline-none" />

          <button type="submit" disabled={loading} className="btn-nike-primary w-full">
            {loading ? 'Creating Account...' : 'Join Us'}
          </button>
        </form>

        <p className="text-center text-sm text-[#707072]">
          Already a member?{' '}
          <Link to="/login" className="underline font-medium text-[#111111]">
            Sign In
          </Link>
        </p>
      </div>
    </div>
  );
}
