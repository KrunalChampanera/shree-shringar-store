import { Spinner, Toast, ToastContainer } from 'react-bootstrap';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AdminAuthProvider, useAdminAuth } from './context/AdminAuthContext';
import { AuthProvider } from './context/AuthContext';
import { StoreProvider, useStore } from './context/StoreContext';
import StorefrontPage from './pages/StorefrontPage';
import AdminPage from './pages/AdminPage';
import AdminLoginPage from './pages/AdminLoginPage';
import MyAccountPage from './pages/MyAccountPage';

function AdminAuthLoading() {
  return (
    <div className="min-vh-100 d-flex flex-column align-items-center justify-content-center bg-dark text-white gap-3">
      <Spinner animation="border" variant="warning" />
      <div className="small text-secondary">Verifying admin session...</div>
    </div>
  );
}

function AdminLoginRoute() {
  const { isAdminAuthenticated, adminChecking } = useAdminAuth();
  if (adminChecking) return <AdminAuthLoading />;
  if (isAdminAuthenticated) return <Navigate to="/admin" replace />;
  return <AdminLoginPage />;
}

function ProtectedAdminRoute() {
  const { isAdminAuthenticated, adminChecking } = useAdminAuth();
  const location = useLocation();
  if (adminChecking) return <AdminAuthLoading />;
  if (!isAdminAuthenticated) {
    return <Navigate to="/admin/login" state={{ from: location.pathname }} replace />;
  }
  return <AdminPage />;
}

function AppShell() {
  const { toastMsg, setToastMsg } = useStore();

  return (
    <>
      <Routes>
        <Route path="/" element={<StorefrontPage />} />
        <Route path="/account" element={<MyAccountPage />} />
        <Route path="/admin/login" element={<AdminLoginRoute />} />
        <Route path="/admin/*" element={<ProtectedAdminRoute />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>

      <ToastContainer position="bottom-end" className="p-2 p-sm-3" style={{ zIndex: 1090 }}>
        {toastMsg && (
          <Toast
            key={toastMsg.id}
            bg={toastMsg.variant === 'warning' ? 'warning' : 'dark'}
            onClose={() => setToastMsg(null)}
            delay={3200}
            autohide
            className="text-white border-0 shadow-lg rounded-3"
          >
            <Toast.Body className="d-flex align-items-center justify-content-between gap-3 py-2 px-3">
              <span className="small fw-medium">{toastMsg.message}</span>
              <button
                type="button"
                className="btn-close btn-close-white btn-sm"
                aria-label="Close"
                onClick={() => setToastMsg(null)}
              />
            </Toast.Body>
          </Toast>
        )}
      </ToastContainer>
    </>
  );
}

export default function App() {
  return (
    <AdminAuthProvider>
      <AuthProvider>
        <StoreProvider>
          <AppShell />
        </StoreProvider>
      </AuthProvider>
    </AdminAuthProvider>
  );
}
