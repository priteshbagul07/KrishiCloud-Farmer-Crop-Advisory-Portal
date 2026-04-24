// Name: Pritesh Bagul (123B1D038)
import { useNavigate, Link } from 'react-router-dom';

const styles = {
  nav: {
    background: '#fff',
    borderBottom: '1px solid #e2e2de',
    padding: '0 24px',
    height: '58px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    position: 'sticky',
    top: 0,
    zIndex: 100,
  },
  logo: { fontSize: '18px', fontWeight: 700, color: '#3B6D11', letterSpacing: '-0.5px' },
  right: { display: 'flex', alignItems: 'center', gap: '14px' },
  username: { fontSize: '13px', color: '#6b6b66' },
  badge: {
    fontSize: '11px', fontWeight: 500, padding: '3px 10px',
    borderRadius: '20px', background: '#EAF3DE', color: '#3B6D11',
  },
  logoutBtn: {
    fontSize: '13px', padding: '7px 16px', border: '1px solid #e2e2de',
    borderRadius: '8px', background: 'transparent', cursor: 'pointer',
    color: '#5F5E5A', fontFamily: 'inherit',
  },
};

export default function Navbar() {
  const navigate = useNavigate();
  let user = null;
  try { user = JSON.parse(localStorage.getItem('kc_user')); } catch {}

  const logout = () => {
    localStorage.removeItem('kc_token');
    localStorage.removeItem('kc_user');
    navigate('/login');
  };

  return (
    <nav style={styles.nav}>
      <Link to="/" style={styles.logo}>🌾 KrishiCloud</Link>
      <div style={styles.right}>
        {user ? (
          <>
            <span style={styles.username}>{user.name}</span>
            <span style={styles.badge}>{user.role}</span>
            <button style={styles.logoutBtn} onClick={logout}>Logout</button>
          </>
        ) : (
          <>
            <Link to="/login"    style={{ fontSize: '13px', color: '#3B6D11' }}>Login</Link>
            <Link to="/register" style={{ fontSize: '13px', color: '#3B6D11' }}>Register</Link>
          </>
        )}
      </div>
    </nav>
  );
}
