// Name: Pritesh Bagul (123B1D038)
import { useEffect, useState } from 'react';
import IssueCard from '../components/IssueCard.jsx';
import API from '../api/axios.js';

export default function ExpertDashboard() {
  const [issues, setIssues]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter]   = useState('open');
  const [search, setSearch]   = useState('');

  let user = {};
  try { user = JSON.parse(localStorage.getItem('kc_user')); } catch {}

  useEffect(() => {
    API.get('/issues')
      .then(res => setIssues(res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const filtered = issues
    .filter(i => filter === 'all' ? true : i.status === filter)
    .filter(i =>
      i.title.toLowerCase().includes(search.toLowerCase()) ||
      i.crop_type.toLowerCase().includes(search.toLowerCase()) ||
      (i.farmer_name || '').toLowerCase().includes(search.toLowerCase())
    );

  return (
    <div className="page-wrapper">
      <div style={{ marginBottom: '24px' }}>
        <h1 className="page-title" style={{ marginBottom: '4px' }}>Expert dashboard</h1>
        <p style={{ color: '#6b6b66', fontSize: '14px' }}>Welcome, {user.name}. Review farmer issues and post advisory.</p>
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
          <div style={{ fontSize: '13px', color: '#6b6b66' }}>Need attention</div>
        </div>
        <div className="card" style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '28px', fontWeight: 700, color: '#639922' }}>
            {issues.filter(i => i.status === 'resolved').length}
          </div>
          <div style={{ fontSize: '13px', color: '#6b6b66' }}>Resolved</div>
        </div>
      </div>

      {/* Search + filter */}
      <div style={{ display: 'flex', gap: '12px', marginBottom: '20px', flexWrap: 'wrap' }}>
        <input placeholder="Search by title, crop, farmer..."
          value={search} onChange={e => setSearch(e.target.value)}
          style={{ maxWidth: '300px' }} />
        <div style={{ display: 'flex', gap: '8px' }}>
          {['all','open','resolved'].map(f => (
            <button key={f} onClick={() => setFilter(f)}
              style={{
                padding: '6px 16px', borderRadius: '20px', fontSize: '13px',
                border: '1px solid #e2e2de',
                background: filter === f ? '#3B6D11' : 'transparent',
                color: filter === f ? '#fff' : '#6b6b66', cursor: 'pointer',
              }}>
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="loading">Loading issues...</div>
      ) : filtered.length === 0 ? (
        <div className="empty">No issues found.</div>
      ) : (
        <div className="grid-2">
          {filtered.map(issue => <IssueCard key={issue.id} issue={issue} />)}
        </div>
      )}
    </div>
  );
}
