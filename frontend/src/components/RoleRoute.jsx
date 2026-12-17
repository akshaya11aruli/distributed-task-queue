import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/useAuth';

function RoleRoute({ roles, children }) {
  const { user } = useAuth();

  if (!user || !roles.includes(user.role)) {
    return <Navigate to="/dashboard/overview" replace />;
  }

  return children;
}

export default RoleRoute;