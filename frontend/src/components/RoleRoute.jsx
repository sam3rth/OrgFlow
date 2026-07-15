import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/useAuth';

const loadingStyles = {
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'center',
  minHeight: '100vh',
  background:
    'radial-gradient(circle at top, rgba(37, 99, 235, 0.1), transparent 32%), linear-gradient(180deg, #f8fbff 0%, #eef4f8 100%)',
  color: '#10233b',
  fontSize: '16px',
  fontWeight: '600',
};

const RoleRoute = ({ children, allowedRoles }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return <div style={loadingStyles}>Loading OrgFlow...</div>;
  }

  if (!user) return <Navigate to='/login' replace />;
  if (!allowedRoles.includes(user.role)) return <Navigate to='/dashboard' replace />;

  return children;
};

export default RoleRoute;
