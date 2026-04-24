// Name: Pritesh Bagul (123B1D038)
import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import API from '../api/axios.js';

export default function Register() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: '', email: '', phone: '', password: '', role: 'farmer', language: 'en',
  });
  const [error, setError]     = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async e => {
    e.preventDefault();
    setError(''); setSuccess('');
    setLoading(true);
    try {
      await API.post('/auth/register', form);
      setSuccess('Registration successful! Redirecting to login...');
      setTimeout(() => navigate('/login'), 1500);
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '88vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px' }}>
      <div style={{ width: '100%', maxWidth: '440px' }}>
        <div style={{ textAlign: 'center', marginBottom: '24px' }}>
          <div style={{ fontSize: '32px' }}>🌾</div>
          <h1 style={{ fontSize: '22px', fontWeight: 700, color: '#3B6D11' }}>Create account</h1>
        </div>

        <div className="card">
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Full name</label>
              <input name="name" placeholder="Ramesh Patil"
                value={form.name} onChange={handleChange} required />
            </div>
            <div className="form-group">
              <label>Email</label>
              <input name="email" type="email" placeholder="you@example.com"
                value={form.email} onChange={handleChange} required />
            </div>
            <div className="form-group">
              <label>Phone (without +91)</label>
              <input name="phone" placeholder="9876543210"
                value={form.phone} onChange={handleChange} required />
            </div>
            <div className="form-group">
              <label>Password</label>
              <input name="password" type="password" placeholder="Min 6 characters"
                value={form.password} onChange={handleChange} required minLength={6} />
            </div>
            <div className="grid-2">
              <div className="form-group">
                <label>Role</label>
                <select name="role" value={form.role} onChange={handleChange}>
                  <option value="farmer">Farmer</option>
                  <option value="expert">Expert</option>
                </select>
              </div>
              <div className="form-group">
                <label>Preferred language</label>
                <select name="language" value={form.language} onChange={handleChange}>
                  <option value="en">English</option>
                  <option value="hi">Hindi</option>
                  <option value="mr">Marathi</option>
                </select>
              </div>
            </div>
            {error   && <p className="error-msg">{error}</p>}
            {success && <p className="success-msg">{success}</p>}
            <button className="btn btn-green" style={{ width: '100%', marginTop: '8px' }}
              type="submit" disabled={loading}>
              {loading ? 'Registering...' : 'Create account'}
            </button>
          </form>
          <p style={{ fontSize: '13px', color: '#6b6b66', marginTop: '16px', textAlign: 'center' }}>
            Already have an account? <Link to="/login" style={{ color: '#3B6D11', fontWeight: 500 }}>Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
