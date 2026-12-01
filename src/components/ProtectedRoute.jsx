import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user, token, loading } = useAuth();

  if (loading) return <div style={{ color: 'white', textAlign: 'center', marginTop: '2rem' }}>Cargando...</div>;
  if (!token || !user) return <Navigate to="/login" replace />;

  if (allowedRoles && !allowedRoles.includes(user.rol)) {
    return (
      <div style={{ color: '#EF4444', textAlign: 'center', marginTop: '4rem' }}>
        <h2>Acceso restringido</h2>
        <p>No tienes permisos para ver esta sección.</p>
      </div>
    );
  }

  return children;
};

export default ProtectedRoute; 