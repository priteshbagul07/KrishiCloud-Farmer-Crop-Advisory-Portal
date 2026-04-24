// Name: Pritesh Bagul (123B1D038)
import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import API from '../api/axios.js';

export default function IssueDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [issue, setIssue]     = useState(null);
  const [reply, setReply]     = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [msg, setMsg]         = useState('');

  let user = {};
  try { user = JSON.parse(localStorage.getItem('kc_user')); } catch {}

  const fetchIssue = () => {
    setLoading(true);
    API.get(`/issues/${id}`)
      .then(res => setIssue(res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchIssue(); }, [id]);

  const handleReply = async e => {
    e.preventDefault();
    if (!reply.trim()) return;
    setSubmitting(true); setMsg('');
    try {
      await API.post(`/advisory/${id}`, { reply_text: reply });
      setReply('');
      setMsg('Advisory posted. Farmer notified via SMS!');
      fetchIssue();
    } catch (err) {
      setMsg(err.response?.data?.message || 'Failed to post reply.');
    } finally {
      setSubmitting(false);
    }
  };

  const markResolved = async () => {
    try {
      await API.patch(`/issues/${id}/status`, { status: 'resolved' });
      fetchIssue();
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) return <div className="loading" style={{ padding: '60px' }}>Loading issue...</div>;
  if (!issue)  return <div className="empty">Issue not found.</div>;

  return (
    <div className="page-wrapper" style={{ maxWidth: '760px' }}>
      <button className="btn btn-outline" style={{ marginBottom: '16px' }} onClick={() => navigate(-1)}>
        ← Back
      </button>

      {/* Issue detail card */}
      <div className="card" style={{ marginBottom: '20px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px', flexWrap: 'wrap', gap: '8px' }}>
          <h1 style={{ fontSize: '20px', fontWeight: 700 }}>{issue.title}</h1>
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
            <span className={`badge badge-${issue.status}`}>{issue.status}</span>
            {(user.role === 'expert' || user.role === 'admin') && issue.status === 'open' && (
              <button className="btn btn-green" style={{ padding: '5px 12px', fontSize: '12px' }}
                onClick={markResolved}>
                Mark resolved
              </button>
            )}
          </div>
        </div>

        {issue.photo_signed_url && (
          <img src={issue.photo_signed_url} alt="Crop"
            style={{ width: '100%', maxHeight: '320px', objectFit: 'cover', borderRadius: '10px', marginBottom: '16px' }} />
        )}

        <p style={{ fontSize: '15px', lineHeight: 1.7, color: '#333', marginBottom: '16px' }}>{issue.description}</p>

        <div style={{ display: 'flex', gap: '20px', fontSize: '13px', color: '#6b6b66', flexWrap: 'wrap' }}>
          <span>Crop: <strong>{issue.crop_type}</strong></span>
          <span>By: <strong>{issue.farmer_name}</strong></span>
          <span>Posted: <strong>{new Date(issue.created_at).toLocaleDateString()}</strong></span>
          <span>Language: <strong>{issue.language}</strong></span>
        </div>
      </div>

      {/* Replies */}
      <h2 style={{ fontSize: '16px', fontWeight: 600, marginBottom: '14px' }}>
        Expert advisory ({(issue.replies || []).length})
      </h2>

      {(issue.replies || []).length === 0 ? (
        <div className="card" style={{ marginBottom: '20px', color: '#6b6b66', fontSize: '14px' }}>
          No advisory replies yet.
        </div>
      ) : (
        (issue.replies || []).map(r => (
          <div key={r.id} className="card" style={{ marginBottom: '12px', borderLeft: '3px solid #3B6D11' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
              <span style={{ fontSize: '13px', fontWeight: 600, color: '#3B6D11' }}>{r.expert_name}</span>
              <span style={{ fontSize: '12px', color: '#888' }}>{new Date(r.created_at).toLocaleDateString()}</span>
            </div>
            <p style={{ fontSize: '14px', lineHeight: 1.6 }}>{r.reply_text}</p>
            {r.translated_text && (
              <div style={{ marginTop: '10px', padding: '10px', background: '#EAF3DE', borderRadius: '8px', fontSize: '13px', color: '#3B6D11' }}>
                <strong>Translated:</strong> {r.translated_text}
              </div>
            )}
          </div>
        ))
      )}

      {/* Post reply — only experts/admins */}
      {(user.role === 'expert' || user.role === 'admin') && (
        <div className="card" style={{ marginTop: '20px' }}>
          <h3 style={{ fontSize: '15px', fontWeight: 600, marginBottom: '12px' }}>Post advisory</h3>
          <form onSubmit={handleReply}>
            <div className="form-group">
              <label>Your advice (in English — auto-translated for farmer)</label>
              <textarea rows={4} value={reply} onChange={e => setReply(e.target.value)}
                placeholder="Provide detailed crop advisory..."
                style={{ resize: 'vertical' }} required />
            </div>
            {msg && <p className={msg.includes('notified') ? 'success-msg' : 'error-msg'}>{msg}</p>}
            <button className="btn btn-green" type="submit" disabled={submitting}>
              {submitting ? 'Posting...' : 'Post advisory & notify farmer'}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
