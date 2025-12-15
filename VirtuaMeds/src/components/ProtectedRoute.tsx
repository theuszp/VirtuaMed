import { Navigate, Outlet } from 'react-router-dom';
import { useUser } from '../contexts/UserContext';
import { Loader2 } from 'lucide-react'; // Import Loader2 for loading indicator

interface ProtectedRouteProps {
  requiredRole?: 'patient' | 'doctor';
  redirectPath?: string;
}

export default function ProtectedRoute({ requiredRole, redirectPath = '/login' }: ProtectedRouteProps) {
  const { user, loading, profileLoading } = useUser(); // Get loading and profileLoading state from context

  // Wait for both authentication status and profile data to be loaded
  if (loading || profileLoading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <Loader2 className="animate-spin text-blue-500" size={48} /> {/* Loading indicator */}
      </div>
    );
  }

  // If not loading and no user (meaning authentication failed or user logged out)
  if (!user) {
    return <Navigate to={redirectPath} replace />;
  }
  
  // If user is authenticated and profile is loaded, check role
  if (requiredRole && user.role !== requiredRole) { 
    const homePath = user.role === 'doctor' ? '/doctor/dashboard' : '/dashboard';
    return <Navigate to={homePath} replace />;
  }

  // If user is logged in, profile loaded, and role matches (or no role is required), render the child routes
  return <Outlet />;
}