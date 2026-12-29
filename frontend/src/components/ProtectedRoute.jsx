import { Navigate, useLocation } from 'react-router-dom';
import { LoaderCircle } from 'lucide-react';

import useAuth from '../hooks/useAuth';

function ProtectedRoute({ children }) {
  const { loading, isAuthenticated } = useAuth();

  const location = useLocation();

  if (loading) {
    return (
      <div className="flex min-h-[50vh] flex-col
                      items-center justify-center gap-3">

        <LoaderCircle
          size={36}
          className="animate-spin text-brand"
        />

        <p className="text-muted">
          Se verifică autentificarea...
        </p>

      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <Navigate
        to="/login"
        state={{
          from: location.pathname + location.search
        }}
        replace
      />
    );
  }

  return children;
}

export default ProtectedRoute;