// Name: Pritesh Bagul (123B1D038)
import { useEffect, useState } from 'react';
import API from '../api/axios.js';

export default function AdminPanel() {
  const [stats, setStats]   = useState(null);
  const [users, setUsers]   = useState([]);
  const [tab, setTab]       = useState('stats');
  const [loading, setLoading] = useState(true);

  const fetchStats = () => API.get('/admin/stats').then(r => setStats(r.data));
  const fetchUsers = () => API.get('/admin/users').then(r => setUsers(r.data));

  useEffect(() => {
    Promise.all([fetchStats(), fetchUsers()])
      .finally(() => setLoading(false));
  }, []);

  const deleteUser = async (id, name) => {
    if (!window.confirm(`Delete user "${name}"?`)) return;
    await API.delete(`/admin/users/${id}`);
    fetchUsers();
  };

  const tabStyle = (t) => ({
    padding: '8px 20px', borderRadius: '20px', fontSize: '13px',
    border: '1px solid #e2e2de', cursor: 'pointer',
    background: tab === t ? '#3B6D11' : 'transparent',
    color: tab === t ? '#fff' : '#6b6b66',
  });

  return (
    <div className="page-wrapper">
      <h1 className="page-title">Admin panel</h1>

      <div style={{ display: 'flex', gap: '8px', marginBottom: '24px' }}>
        <button style={tabStyle('stats')} onClick={() => setTab('stats')}>Dashboard</button>
        <button style={tabStyle('users')} onClick={() => setTab('users')}>Users</button>
      </div>

      {loading ? <div className="loading">Loading...</div> : (
        <>
          {tab === 'stats' && stats && (
            <>
              <div className="grid-3" style={{ marginBottom: '16px' }}>
                {[
                  { label: 'Total users',    value: stats.total_users,    color: '#3B6D11' },
                  { label: 'Farmers',        value: stats.total_farmers,  color: '#639922' },
                  { label: 'Experts',        value: stats.total_experts,  color: '#534AB7' },
                ].map(s => (
                  <div key={s.label} className="card" style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: '30px', fontWeight: 700, color: s.color }}>{s.value}</div>
                    <div style={{ fontSize: '13px', color: '#6b6b66' }}>{s.label}</div>
                  </div>
                ))}
              </div>
              <div className="grid-3">
                {[
                  { label: 'Total issues',   value: stats.total_issues,    color: '#3B6D11' },
                  { label: 'Open issues',    value: stats.open_issues,     color: '#BA7517' },
                  { label: 'Resolved',       value: stats.resolved_issues, color: '#639922' },
                ].map(s => (
                  <div key={s.label} className="card" style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: '30px', fontWeight: 700, color: s.color }}>{s.value}</div>
                    <div style={{ fontSize: '13px', color: '#6b6b66' }}>{s.label}</div>
                  </div>
                ))}
              </div>
            </>
          )}

          {tab === 'users' && (
            <div className="card" style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid #e2e2de' }}>
                    {['Name','Email','Phone','Role','Language','Joined','Action'].map(h => (
                      <th key={h} style={{ textAlign: 'left', padding: '10px 12px', color: '#6b6b66', fontWeight: 500 }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {users.map(u => (
                    <tr key={u.id} style={{ borderBottom: '1px solid #f0f0ee' }}>
                      <td style={{ padding: '10px 12px', fontWeight: 500 }}>{u.name}</td>
                      <td style={{ padding: '10px 12px', color: '#6b6b66' }}>{u.email}</td>
                      <td style={{ padding: '10px 12px', color: '#6b6b66' }}>{u.phone}</td>
                      <td style={{ padding: '10px 12px' }}>
                        <span className={`badge badge-${u.role}`}>{u.role}</span>
                      </td>
                      <td style={{ padding: '10px 12px', color: '#6b6b66' }}>{u.language}</td>
                      <td style={{ padding: '10px 12px', color: '#6b6b66' }}>
                        {new Date(u.created_at).toLocaleDateString()}
                      </td>
                      <td style={{ padding: '10px 12px' }}>
                        {u.role !== 'admin' && (
                          <button className="btn btn-red" style={{ padding: '4px 12px', fontSize: '12px' }}
                            onClick={() => deleteUser(u.id, u.name)}>
                            Delete
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </div>
  );
}
