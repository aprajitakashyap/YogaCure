import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

// Detect which portal we're on and redirect to appropriate login/dashboard
export const PortalRedirect = () => {
  const navigate = useNavigate();

  useEffect(() => {
    const port = window.location.port;
    
    // Admin Portal (5174)
    if (port === '5174') {
      const token = sessionStorage.getItem('auth_token_admin');
      if (token) {
        navigate('/admin/dashboard', { replace: true });
      } else {
        navigate('/admin/login', { replace: true });
      }
    }
    // Trainer Portal (5175)
    else if (port === '5175') {
      const token = sessionStorage.getItem('auth_token_trainer');
      if (token) {
        navigate('/trainer/dashboard', { replace: true });
      } else {
        navigate('/trainer/login', { replace: true });
      }
    }
    // User Portal (5173 or default)
    else {
      const token = sessionStorage.getItem('auth_token_user');
      if (token) {
        navigate('/dashboard', { replace: true });
      } else {
        navigate('/', { replace: true });
      }
    }
  }, [navigate]);

  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
    </div>
  );
};
