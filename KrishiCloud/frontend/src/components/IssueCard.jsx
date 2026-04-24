// Name: Pritesh Bagul (123B1D038)
import { useNavigate } from 'react-router-dom';

export default function IssueCard({ issue }) {
  const navigate = useNavigate();

  return (
    <div
      className="card"
      style={{ cursor: 'pointer', transition: 'box-shadow .15s' }}
      onClick={() => navigate(`/issues/${issue.id}`)}
      onMouseEnter={e => e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.1)'}
      onMouseLeave={e => e.currentTarget.style.boxShadow = ''}
    >
      {issue.photo_signed_url && (
        <img
          src={issue.photo_signed_url}
          alt="Crop"
          style={{
            width: '100%', height: '160px', objectFit: 'cover',
            borderRadius: '8px', marginBottom: '12px',
          }}
        />
      )}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
        <h3 style={{ fontSize: '15px', fontWeight: 600, flex: 1, marginRight: '8px' }}>{issue.title}</h3>
        <span className={`badge badge-${issue.status}`}>{issue.status}</span>
      </div>
      <p style={{ fontSize: '13px', color: '#6b6b66', marginBottom: '10px', lineHeight: 1.5 }}>
        {issue.description.slice(0, 100)}{issue.description.length > 100 ? '...' : ''}
      </p>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: '#888' }}>
        <span>Crop: {issue.crop_type}</span>
        <span>{issue.reply_count || 0} replies</span>
      </div>
      {issue.farmer_name && (
        <div style={{ fontSize: '12px', color: '#888', marginTop: '6px' }}>
          By: {issue.farmer_name}
        </div>
      )}
    </div>
  );
}
