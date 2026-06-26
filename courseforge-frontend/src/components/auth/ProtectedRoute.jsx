import { Navigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';

export default function ProtectedRoute({ children }) {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        height: '100vh',
        background: '#1a0505',
        color: '#c9a96e',
        fontFamily: 'Roboto, sans-serif',
        fontSize: '0.9rem',
        letterSpacing: '0.05em',
      }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{
            width: 36,
            height: 36,
            border: '3px solid rgba(201,169,110,0.2)',
            borderTopColor: '#c9a96e',
            borderRadius: '50%',
            animation: 'cfSpin 0.8s linear infinite',
            margin: '0 auto 16px',
          }} />
          <style>{`@keyframes cfSpin { to { transform: rotate(360deg); } }`}</style>
          Loading…
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return children;
}
