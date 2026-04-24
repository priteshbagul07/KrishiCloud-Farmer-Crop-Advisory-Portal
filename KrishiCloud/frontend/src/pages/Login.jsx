// Name: Pritesh Bagul (123B1D038)
import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import API from '../api/axios.js';

export default function Login() {
  const navigate = useNavigate();
  const [form, setForm]   = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async e => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await API.post('/auth/login', form);
      localStorage.setItem('kc_token', res.data.token);
      localStorage.setItem('kc_user', JSON.stringify(res.data.user));
      const role = res.data.user.role;
      if (role === 'farmer') navigate('/farmer');
      else if (role === 'expert') navigate('/expert');
      else navigate('/admin');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '88vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px' }}>
      <div style={{ width: '100%', maxWidth: '420px' }}>
        <div style={{ textAlign: 'center', marginBottom: '28px' }}>
          <div style={{ fontSize: '36px', marginBottom: '8px' }}>🌾</div>
          <h1 style={{ fontSize: '24px', fontWeight: 700, color: '#3B6D11' }}>KrishiCloud</h1>
          <p style={{ color: '#6b6b66', fontSize: '14px', marginTop: '4px' }}>Farmer Crop Advisory Portal</p>
        </div>

        <div className="card">
          <h2 style={{ fontSize: '18px', fontWeight: 600, marginBottom: '20px' }}>Sign in</h2>
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Email</label>
              <input name="email" type="email" placeholder="you@example.com"
                value={form.email} onChange={handleChange} required />
            </div>
            <div className="form-group">
              <label>Password</label>
              <input name="password" type="password" placeholder="••••••••"
                value={form.password} onChange={handleChange} required />
            </div>
            {error && <p className="error-msg">{error}</p>}
            <button className="btn btn-green" style={{ width: '100%', marginTop: '8px' }}
              type="submit" disabled={loading}>
              {loading ? 'Signing in...' : 'Sign in'}
            </button>
          </form>
          <p style={{ fontSize: '13px', color: '#6b6b66', marginTop: '16px', textAlign: 'center' }}>
            No account? <Link to="/register" style={{ color: '#3B6D11', fontWeight: 500 }}>Register</Link>
          </p>
        </div>

        <div style={{ marginTop: '16px', padding: '14px', background: '#EAF3DE', borderRadius: '10px', fontSize: '12px', color: '#3B6D11' }}>
          <strong>Demo credentials:</strong><br />
          Admin: admin@krishicloud.com / password<br />
          Register as Farmer or Expert to test
        </div>
      </div>
    </div>
  );
}
