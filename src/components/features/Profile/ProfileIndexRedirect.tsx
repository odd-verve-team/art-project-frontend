import { Navigate } from 'react-router-dom';
import { useAuthStore } from '@/store/useAuthStore';

export const ProfileIndexRedirect = () => {
  const user = useAuthStore((state) => state.user);
  const isAdmin = user?.role?.toLowerCase() === 'admin';

  return <Navigate to={isAdmin ? 'admin' : 'settings'} replace />;
};