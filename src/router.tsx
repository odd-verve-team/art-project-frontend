import {
  createBrowserRouter,
  createRoutesFromElements,
  Navigate,
  Route,
} from 'react-router-dom';

import { MainLayout } from '@/components/layout/MainLayout';
import { ProfileLayout } from '@/components/layout/ProfileLayout';
import { ProtectedRoute } from '@/components/layout/ProtectedRoute';
import { RouteErrorBoundary } from '@/components/layout/RouteErrorBoundary';
import { HomePage } from '@/pages/HomePage';
import { GalleryPage } from '@/pages/GalleryPage';
import { ArtworkPage } from '@/pages/ArtworkPage';
import { ArtistProfilePage } from '@/pages/ArtistProfilePage';
import { SearchPage } from '@/pages/SearchPage';
import { LoginPage } from '@/pages/LoginPage';
import { NotFoundPage } from '@/pages/NotFoundPage';
import { ProfileSettings } from '@/components/features/Profile/ProfileSettings';
import { ProfileFavorites } from '@/components/features/Profile/ProfileFavorites';
import { ProfileNotifications } from '@/components/features/Profile/ProfileNotifications';
import { ProfileMyArts } from '@/components/features/Profile/ProfileMyArts';
import { ProfileNewArt } from '@/components/features/Profile/ProfileNewArt';
import { ProfileIndexRedirect } from '@/components/features/Profile/ProfileIndexRedirect';
import { AdminModeration } from '@/components/features/Admin/AdminModeration';

export const router = createBrowserRouter(
  createRoutesFromElements(
    <>
      {/* Standalone Auth Route */}
      <Route
        path="/login"
        element={<LoginPage />}
        errorElement={<RouteErrorBoundary />}
      />

      {/* Main Layout Routes */}
      <Route
        path="/"
        element={<MainLayout />}
        errorElement={<RouteErrorBoundary />}
      >
        {/* Public Routes */}
        <Route index element={<HomePage />} />
        <Route path="gallery" element={<GalleryPage />} />
        <Route path="gallery/:id" element={<ArtworkPage />} />
        <Route path="artists/:id" element={<ArtistProfilePage />} />
        <Route path="search" element={<SearchPage />} />
        {/* Protected Profile & Admin Routes */}
        <Route
          path="profile"
          element={
            <ProtectedRoute allowedRoles={['user', 'artist', 'admin']}>
              <ProfileLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<ProfileIndexRedirect />} />

          <Route
            path="settings"
            element={
              <ProtectedRoute allowedRoles={['user', 'artist']}>
                <ProfileSettings />
              </ProtectedRoute>
            }
          />
          <Route
            path="favorites"
            element={
              <ProtectedRoute allowedRoles={['user', 'artist']}>
                <ProfileFavorites />
              </ProtectedRoute>
            }
          />
          <Route
            path="notifications"
            element={
              <ProtectedRoute allowedRoles={['user', 'artist']}>
                <ProfileNotifications />
              </ProtectedRoute>
            }
          />

          {/* Artist Only Routes */}
          <Route
            path="arts"
            element={
              <ProtectedRoute allowedRoles={['artist']}>
                <ProfileMyArts />
              </ProtectedRoute>
            }
          />
          <Route
            path="arts/new"
            element={
              <ProtectedRoute allowedRoles={['artist']}>
                <ProfileNewArt />
              </ProtectedRoute>
            }
          />

          {/* Admin Only Route */}
          <Route
            path="admin"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <AdminModeration />
              </ProtectedRoute>
            }
          />
        </Route>

        <Route
          path="admin"
          element={<Navigate to="/profile/admin" replace />}
        />
      </Route>

      {/* Fallback Route */}
      <Route
        element={<MainLayout hideFooter />}
        errorElement={<RouteErrorBoundary />}
      >
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </>,
  ),
);
