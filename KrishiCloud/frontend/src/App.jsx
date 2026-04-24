// Name: Pritesh Bagul (123B1D038)
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import FarmerDashboard from './pages/FarmerDashboard.jsx';
import ExpertDashboard from './pages/ExpertDashboard.jsx';
import AdminPanel from './pages/AdminPanel.jsx';
import PostIssue from './pages/PostIssue.jsx';
import IssueDetail from './pages/IssueDetail.jsx';
import Navbar from './components/Navbar.jsx';

const getUser = () => {
  try { return JSON.parse(localStorage.getItem('kc_user')); }
  catch { return null; }
};

const PrivateRoute = ({ children, roles }) => {
  const user = getUser();
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/" replace />;
  return children;
};

const HomeRedirect = () => {
  const user = getUser();
  if (!user) return <Navigate to="/login" replace />;
  if (user.role === 'farmer') return <Navigate to="/farmer" replace />;
  if (user.role === 'expert') return <Navigate to="/expert" replace />;
  if (user.role === 'admin')  return <Navigate to="/admin"  replace />;
  return <Navigate to="/login" replace />;
};

export default function App() {
  return (
    <BrowserRouter>
      <Navbar />
      <Routes>
        <Route path="/" element={<HomeRedirect />} />
        <Route path="/login"    element={<Login />} />
        <Route path="/register" element={<Register />} />

        <Route path="/farmer" element={
          <PrivateRoute roles={['farmer']}>
            <FarmerDashboard />
          </PrivateRoute>
        } />

        <Route path="/farmer/post-issue" element={
          <PrivateRoute roles={['farmer']}>
            <PostIssue />
          </PrivateRoute>
        } />

        <Route path="/expert" element={
          <PrivateRoute roles={['expert']}>
            <ExpertDashboard />
          </PrivateRoute>
        } />

        <Route path="/admin" element={
          <PrivateRoute roles={['admin']}>
            <AdminPanel />
          </PrivateRoute>
        } />

        <Route path="/issues/:id" element={
          <PrivateRoute roles={['farmer','expert','admin']}>
            <IssueDetail />
          </PrivateRoute>
        } />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
