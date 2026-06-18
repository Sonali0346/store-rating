import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import StoreListPage from './pages/StoreListPage';
import AdminDashboard from './pages/AdminDashboard';
import OwnerDashboard from './pages/OwnerDashboard';
import StoreDetailsPage from './pages/StoreDetailsPage';
import UpdatePassword from './pages/UpdatePassword';
import HomePage from './pages/Home';

function PrivateRoute({ children }) {
  const { user } = useAuth();
  const location = useLocation();

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children;
}

function App() {
  const { user } = useAuth();

  return (
    <Routes>
      <Route
        path="/"
        element={
          user ? (
            user.role === 'admin' ? (
              <Navigate to="/admin" replace />
            ) : user.role === 'owner' ? (
              <Navigate to="/owner" replace />
            ) : (
              <Navigate to="/stores" replace />
            )
          ) : (
            <HomePage />
          )
        }
      />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route
        path="/stores"
        element={
          <PrivateRoute>
            <StoreListPage />
          </PrivateRoute>
        }
      />
      <Route
        path="/stores/:id"
        element={
          <PrivateRoute>
            <StoreDetailsPage />
          </PrivateRoute>
        }
      />
      <Route
        path="/admin"
        element={
          <PrivateRoute>
            <AdminDashboard />
          </PrivateRoute>
        }
      />
      <Route
        path="/owner"
        element={
          <PrivateRoute>
            <OwnerDashboard />
          </PrivateRoute>
        }
      />
      <Route
        path="/update-password"
        element={
          <PrivateRoute>
            <UpdatePassword />
          </PrivateRoute>
        }
      />
      <Route path="*" element={<Navigate to={user ? '/stores' : '/login'} replace />} />
    </Routes>
  );
}

export default App;
