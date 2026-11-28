import { Toast, ToastContainer } from 'react-bootstrap';
import { Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { StoreProvider, useStore } from './context/StoreContext';
import StorefrontPage from './pages/StorefrontPage';
import AdminPage from './pages/AdminPage';
import MyAccountPage from './pages/MyAccountPage';

function AppShell() {
  const { toastMsg, setToastMsg } = useStore();

  return (
    <>
      <Routes>
        <Route path="/" element={<StorefrontPage />} />
        <Route path="/admin" element={<AdminPage />} />
        <Route path="/account" element={<MyAccountPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>

      <ToastContainer position="bottom-end" className="p-3" style={{ zIndex: 1090 }}>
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
    <AuthProvider>
      <StoreProvider>
        <AppShell />
      </StoreProvider>
    </AuthProvider>
  );
}
