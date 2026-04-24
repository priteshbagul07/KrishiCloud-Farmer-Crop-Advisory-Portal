// Name: Pritesh Bagul (123B1D038)
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../api/axios.js';
import IssueCard from '../components/IssueCard.jsx';

export default function FarmerDashboard() {
  const navigate = useNavigate();
  const [issues, setIssues]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter]   = useState('all');

  let user = {};
  try { user = JSON.parse(localStorage.getItem('kc_user')); } catch {}

  useEffect(() => {
    API.get('/issues')
      .then(res => setIssues(res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const filtered = filter === 'all' ? issues : issues.filter(i => i.status === filter);

  return (
    <div className="page-wrapper">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h1 className="page-title" style={{ marginBottom: '4px' }}>Welcome, {user.name} 👋</h1>
          <p style={{ color: '#6b6b66', fontSize: '14px' }}>Your crop issues and expert advice</p>
        </div>
        <button className="btn btn-green" onClick={() => navigate('/farmer/post-issue')}>
          + Post new issue
        </button>
      </div>

      {/* Stats */}
      <div className="grid-3" style={{ marginBottom: '24px' }}>
        <div className="card" style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '28px', fontWeight: 700, color: '#3B6D11' }}>{issues.length}</div>
          <div style={{ fontSize: '13px', color: '#6b6b66' }}>Total issues</div>
        </div>
        <div className="card" style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '28px', fontWeight: 700, color: '#BA7517' }}>
            {issues.filter(i => i.status === 'open').length}
          </div>
          <div style={{ fontSize: '13px', color: '#6b6b66' }}>Open</div>
        </div>
        <div className="card" style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '28px', fontWeight: 700, color: '#639922' }}>
            {issues.filter(i => i.status === 'resolved').length}
          </div>
          <div style={{ fontSize: '13px', color: '#6b6b66' }}>Resolved</div>
        </div>
      </div>

      {/* Filter tabs */}
      <div style={{ display: 'flex', gap: '8px', marginBottom: '20px' }}>
        {['all', 'open', 'resolved'].map(f => (
          <button key={f} onClick={() => setFilter(f)}
            style={{
              padding: '6px 16px', borderRadius: '20px', fontSize: '13px', border: '1px solid #e2e2de',
              background: filter === f ? '#3B6D11' : 'transparent',
              color: filter === f ? '#fff' : '#6b6b66', cursor: 'pointer',
            }}>
            {f.charAt(0).toUpperCase() + f.slice(1)}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="loading">Loading your issues...</div>
      ) : filtered.length === 0 ? (
        <div className="empty">
          No issues found. <span style={{ color: '#3B6D11', cursor: 'pointer' }}
            onClick={() => navigate('/farmer/post-issue')}>Post your first issue →</span>
        </div>
      ) : (
        <div className="grid-2">
          {filtered.map(issue => <IssueCard key={issue.id} issue={issue} />)}
        </div>
      )}
    </div>
  );
}
