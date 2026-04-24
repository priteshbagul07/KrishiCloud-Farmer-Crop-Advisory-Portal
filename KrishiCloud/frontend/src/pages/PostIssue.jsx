// Name: Pritesh Bagul (123B1D038)
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../api/axios.js';

const CROPS = ['Wheat','Rice','Maize','Sugarcane','Cotton','Soybean','Tomato','Onion','Potato','Other'];

export default function PostIssue() {
  const navigate = useNavigate();
  const [form, setForm]     = useState({ title: '', description: '', crop_type: '', language: 'en' });
  const [photo, setPhoto]   = useState(null);
  const [preview, setPreview] = useState(null);
  const [error, setError]   = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });

  const handlePhoto = e => {
    const file = e.target.files[0];
    if (file) {
      setPhoto(file);
      setPreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async e => {
    e.preventDefault();
    setError('');
    if (!form.crop_type) { setError('Please select a crop type.'); return; }
    setLoading(true);

    try {
      const data = new FormData();
      Object.entries(form).forEach(([k, v]) => data.append(k, v));
      if (photo) data.append('photo', photo);

      await API.post('/issues', data, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      navigate('/farmer');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to post issue.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-wrapper" style={{ maxWidth: '640px' }}>
      <button className="btn btn-outline" style={{ marginBottom: '16px' }} onClick={() => navigate('/farmer')}>
        ← Back
      </button>
      <h1 className="page-title">Post a crop issue</h1>

      <div className="card">
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Issue title</label>
            <input name="title" placeholder="e.g. Yellow spots on wheat leaves"
              value={form.title} onChange={handleChange} required />
          </div>

          <div className="form-group">
            <label>Description</label>
            <textarea name="description" rows={4}
              placeholder="Describe the problem in detail — when it started, affected area, any treatments tried..."
              value={form.description} onChange={handleChange} required
              style={{ resize: 'vertical' }} />
          </div>

          <div className="grid-2">
            <div className="form-group">
              <label>Crop type</label>
              <select name="crop_type" value={form.crop_type} onChange={handleChange} required>
                <option value="">Select crop</option>
                {CROPS.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>Your language</label>
              <select name="language" value={form.language} onChange={handleChange}>
                <option value="en">English</option>
                <option value="hi">Hindi</option>
                <option value="mr">Marathi</option>
              </select>
            </div>
          </div>

          <div className="form-group">
            <label>Crop photo (optional)</label>
            <input type="file" accept="image/*" onChange={handlePhoto}
              style={{ padding: '8px', background: '#f7f7f3' }} />
          </div>

          {preview && (
            <img src={preview} alt="Preview"
              style={{ width: '100%', maxHeight: '240px', objectFit: 'cover', borderRadius: '8px', marginBottom: '16px' }} />
          )}

          {error && <p className="error-msg">{error}</p>}

          <button className="btn btn-green" style={{ width: '100%' }} type="submit" disabled={loading}>
            {loading ? 'Posting...' : 'Submit issue'}
          </button>
        </form>
      </div>
    </div>
  );
}
