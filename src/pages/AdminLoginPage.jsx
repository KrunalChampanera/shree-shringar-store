import { useState } from 'react';
import { Alert, Button, Card, Container, Form, InputGroup, Spinner } from 'react-bootstrap';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, Eye, EyeOff, Lock, ShieldCheck, User } from 'lucide-react';
import { useAdminAuth } from '../context/AdminAuthContext';
import { useStore } from '../context/StoreContext';

export default function AdminLoginPage() {
  const { adminLogin } = useAdminAuth();
  const { settings, notify } = useStore();
  const navigate = useNavigate();
  const location = useLocation();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!username.trim() || !password) {
      setError('Please enter both admin username and password.');
      return;
    }

    try {
      setLoading(true);
      await adminLogin(username.trim(), password);
      notify('Signed in to Admin Console');
      const fromPath = location.state?.from;
      const target =
        fromPath && fromPath.startsWith('/admin') && fromPath !== '/admin/login'
          ? fromPath
          : '/admin';
      navigate(target, { replace: true });
    } catch (err) {
      setError(err.message || 'Invalid username or password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="min-vh-100 d-flex align-items-center justify-content-center py-5 px-3"
      style={{
        background:
          'radial-gradient(circle at 80% 15%, rgba(198, 151, 63, 0.16), transparent 42%), radial-gradient(circle at 15% 85%, rgba(125, 29, 43, 0.28), transparent 46%), #191513'
      }}
    >
      <Container style={{ maxWidth: 440 }}>
        <Card className="border-0 rounded-4 shadow-lg overflow-hidden">
          <div
            className="p-4 text-center text-white"
            style={{
              background: 'linear-gradient(135deg, #5b121d 0%, #7d1d2b 60%, #155256 100%)'
            }}
          >
            <div className="d-flex justify-content-center mb-3">
              <div
                className="brand-crest"
                style={{ width: 52, height: 52, fontSize: '1.6rem', border: '2px solid rgba(255,255,255,0.3)' }}
              >
                श्री
              </div>
            </div>
            <h3 className="font-serif fw-bold mb-1">{settings.storeName}</h3>
            <div className="d-inline-flex align-items-center gap-1 rounded-pill px-3 py-1 bg-black bg-opacity-25 small text-warning">
              <ShieldCheck size={14} />
              <span>Admin Management Console</span>
            </div>
          </div>

          <Card.Body className="p-4 p-sm-4 bg-ivory">
            <div className="text-center mb-4">
              <h5 className="font-serif fw-bold fs-3 mb-1">Administrator Sign In</h5>
              <p className="text-muted-umber small mb-0">
                Authentication is required to access inventory, orders, and store controls.
              </p>
            </div>

            {error && (
              <Alert variant="danger" className="rounded-3 small py-2">
                {error}
              </Alert>
            )}

            <Form onSubmit={handleSubmit}>
              <Form.Group className="mb-3">
                <Form.Label className="small fw-semibold">Admin Username</Form.Label>
                <InputGroup className="rounded-3 overflow-hidden border bg-white">
                  <InputGroup.Text className="bg-white border-0 text-muted-umber">
                    <User size={16} />
                  </InputGroup.Text>
                  <Form.Control
                    type="text"
                    placeholder="Enter admin username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    autoComplete="username"
                    autoFocus
                    className="border-0 shadow-none"
                  />
                </InputGroup>
              </Form.Group>

              <Form.Group className="mb-4">
                <Form.Label className="small fw-semibold">Password</Form.Label>
                <InputGroup className="rounded-3 overflow-hidden border bg-white">
                  <InputGroup.Text className="bg-white border-0 text-muted-umber">
                    <Lock size={16} />
                  </InputGroup.Text>
                  <Form.Control
                    type={showPwd ? 'text' : 'password'}
                    placeholder="Enter admin password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete="current-password"
                    className="border-0 shadow-none"
                  />
                  <Button
                    type="button"
                    variant="white"
                    className="border-0 text-muted"
                    onClick={() => setShowPwd((v) => !v)}
                    aria-label={showPwd ? 'Hide password' : 'Show password'}
                  >
                    {showPwd ? <EyeOff size={16} /> : <Eye size={16} />}
                  </Button>
                </InputGroup>
              </Form.Group>

              <Button
                type="submit"
                disabled={loading}
                className="btn-shringar w-100 py-2 d-flex align-items-center justify-content-center gap-2"
              >
                {loading ? <Spinner size="sm" /> : <Lock size={15} />}
                <span>{loading ? 'Verifying...' : 'Sign In to Admin Panel'}</span>
              </Button>
            </Form>

            <div className="text-center mt-4 pt-3 border-top">
              <Link
                to="/"
                className="text-decoration-none small text-muted-umber d-inline-flex align-items-center gap-1"
              >
                <ArrowLeft size={14} />
                <span>Back to Customer Storefront</span>
              </Link>
            </div>
          </Card.Body>
        </Card>
      </Container>
    </div>
  );
}
