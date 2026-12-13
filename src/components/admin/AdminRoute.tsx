import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { PageLoader } from '@/components/ui/Spinner';

export function AdminRoute() {
  const { user, profile, loading, isAdmin } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen bg-sand-50 flex items-center justify-center">
        <PageLoader label="Vérification de la session…" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/admin/login" replace state={{ from: location.pathname }} />;
  }

  // User is authenticated but profile not loaded as admin
  if (!isAdmin) {
    return <Navigate to="/admin/login" replace state={{ reason: 'forbidden' }} />;
  }

  // profile is guaranteed by isAdmin, but keep type-safe
  if (!profile) {
    return <Navigate to="/admin/login" replace />;
  }

  return <Outlet />;
}
