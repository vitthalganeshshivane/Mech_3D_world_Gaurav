import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Box } from 'lucide-react';
import api, { getApiErrorMessage } from '../../services/api';
import { useAuth } from '../../context/AuthContext';

export default function AdminLoginPage() {
  const { loginAdmin } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await api.post('/admin/auth/login', form);
      loginAdmin(res.data.data.token, res.data.data.admin);
      navigate('/admin/dashboard', { replace: true });
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#111111] flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white p-8 space-y-6">
        <div className="flex items-center gap-3 text-[#111111]">
          <Box className="w-7 h-7" />
          <div>
            <h1 className="text-xl font-medium">Administrator Sign In</h1>
            <p className="text-xs text-[#707072]">Mech3D World Management Portal</p>
          </div>
        </div>

        {error && <div className="text-sm font-medium text-[#d30005]">{error}</div>}

        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="email"
            required
            placeholder="Admin Email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className="w-full bg-[#f5f5f5] rounded-full px-4 py-3 text-sm outline-none"
          />
          <input
            type="password"
            required
            placeholder="Password"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            className="w-full bg-[#f5f5f5] rounded-full px-4 py-3 text-sm outline-none"
          />
          <button type="submit" disabled={loading} className="btn-nike-primary w-full">
            {loading ? 'Authenticating...' : 'Sign In'}
          </button>
        </form>

        <div className="text-center">
          <Link to="/" className="text-xs font-medium underline text-[#707072]">
            Return to Storefront
          </Link>
        </div>
      </div>
    </div>
  );
}
