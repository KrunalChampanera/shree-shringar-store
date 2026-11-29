import { useState } from 'react';
import { Alert, Button, Col, Form, Modal, Nav, Row, Spinner } from 'react-bootstrap';
import { Eye, EyeOff, LogIn, UserPlus } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function AuthModal({ show, onHide, onSuccess, defaultTab = 'login' }) {
  const { login, register } = useAuth();
  const [tab, setTab] = useState(defaultTab);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showPwd, setShowPwd] = useState(false);

  // Login form
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPwd, setLoginPwd] = useState('');

  // Register form
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regPwd, setRegPwd] = useState('');
  const [regConfirm, setRegConfirm] = useState('');

  const resetForms = () => {
    setError('');
    setLoginEmail('');
    setLoginPwd('');
    setRegName('');
    setRegEmail('');
    setRegPhone('');
    setRegPwd('');
    setRegConfirm('');
    setShowPwd(false);
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    if (!loginEmail || !loginPwd) return setError('Please fill in all fields');
    try {
      setLoading(true);
      await login({ email: loginEmail, password: loginPwd });
      resetForms();
      onSuccess?.();
      onHide();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');
    if (!regName || !regEmail || !regPwd) return setError('Name, email and password are required');
    if (regPwd.length < 6) return setError('Password must be at least 6 characters');
    if (regPwd !== regConfirm) return setError('Passwords do not match');
    try {
      setLoading(true);
      await register({ name: regName, email: regEmail, phone: regPhone, password: regPwd });
      resetForms();
      onSuccess?.();
      onHide();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal show={show} onHide={onHide} centered size="md" className="auth-modal">
      <Modal.Header closeButton className="border-bottom bg-ivory px-4 py-3">
        <Modal.Title className="font-serif fw-bold fs-4">
          {tab === 'login' ? 'Welcome Back' : 'Create Account'}
        </Modal.Title>
      </Modal.Header>

      <Modal.Body className="p-4">
        <Nav variant="pills" className="justify-content-center gap-2 mb-4">
          <Nav.Item>
            <Nav.Link
              active={tab === 'login'}
              onClick={() => { setTab('login'); setError(''); }}
              className={`rounded-pill px-4 d-flex align-items-center gap-2 ${tab === 'login' ? 'text-white' : 'text-dark bg-sand'}`}
              style={tab === 'login' ? { backgroundColor: 'var(--ss-maroon)' } : {}}
            >
              <LogIn size={15} /> Login
            </Nav.Link>
          </Nav.Item>
          <Nav.Item>
            <Nav.Link
              active={tab === 'register'}
              onClick={() => { setTab('register'); setError(''); }}
              className={`rounded-pill px-4 d-flex align-items-center gap-2 ${tab === 'register' ? 'text-white' : 'text-dark bg-sand'}`}
              style={tab === 'register' ? { backgroundColor: 'var(--ss-maroon)' } : {}}
            >
              <UserPlus size={15} /> Register
            </Nav.Link>
          </Nav.Item>
        </Nav>

        {error && <Alert variant="danger" className="rounded-3 small">{error}</Alert>}

        {tab === 'login' ? (
          <Form onSubmit={handleLogin}>
            <Form.Group className="mb-3">
              <Form.Label className="small fw-semibold">Email Address</Form.Label>
              <Form.Control
                type="email"
                placeholder="you@example.com"
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                autoFocus
              />
            </Form.Group>
            <Form.Group className="mb-4">
              <Form.Label className="small fw-semibold">Password</Form.Label>
              <div className="position-relative">
                <Form.Control
                  type={showPwd ? 'text' : 'password'}
                  placeholder="Your password"
                  value={loginPwd}
                  onChange={(e) => setLoginPwd(e.target.value)}
                />
                <button
                  type="button"
                  className="position-absolute end-0 top-50 translate-middle-y me-3 border-0 bg-transparent text-muted"
                  onClick={() => setShowPwd(!showPwd)}
                >
                  {showPwd ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </Form.Group>
            <Button type="submit" disabled={loading} className="btn-shringar w-100 py-2 d-flex align-items-center justify-content-center gap-2">
              {loading ? <Spinner size="sm" /> : <LogIn size={16} />}
              <span>{loading ? 'Signing in...' : 'Sign In'}</span>
            </Button>
            <div className="text-center mt-3 small text-muted-umber">
              New to Shree Shringar?{' '}
              <button type="button" className="btn btn-link p-0 text-maroon fw-semibold small" onClick={() => { setTab('register'); setError(''); }}>
                Create an account
              </button>
            </div>
          </Form>
        ) : (
          <Form onSubmit={handleRegister}>
            <Row className="g-3">
              <Col sm={6}>
                <Form.Label className="small fw-semibold">Full Name *</Form.Label>
                <Form.Control
                  placeholder="Meera Patel"
                  value={regName}
                  onChange={(e) => setRegName(e.target.value)}
                  autoFocus
                />
              </Col>
              <Col sm={6}>
                <Form.Label className="small fw-semibold">Phone (Optional)</Form.Label>
                <Form.Control
                  placeholder="+91 98XXX XXXXX"
                  value={regPhone}
                  onChange={(e) => setRegPhone(e.target.value)}
                />
              </Col>
              <Col xs={12}>
                <Form.Label className="small fw-semibold">Email Address *</Form.Label>
                <Form.Control
                  type="email"
                  placeholder="you@example.com"
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                />
              </Col>
              <Col sm={6}>
                <Form.Label className="small fw-semibold">Password *</Form.Label>
                <div className="position-relative">
                  <Form.Control
                    type={showPwd ? 'text' : 'password'}
                    placeholder="Min 6 characters"
                    value={regPwd}
                    onChange={(e) => setRegPwd(e.target.value)}
                  />
                  <button
                    type="button"
                    className="position-absolute end-0 top-50 translate-middle-y me-3 border-0 bg-transparent text-muted"
                    onClick={() => setShowPwd(!showPwd)}
                  >
                    {showPwd ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </Col>
              <Col sm={6}>
                <Form.Label className="small fw-semibold">Confirm Password *</Form.Label>
                <Form.Control
                  type="password"
                  placeholder="Re-enter password"
                  value={regConfirm}
                  onChange={(e) => setRegConfirm(e.target.value)}
                />
              </Col>
            </Row>
            <Button type="submit" disabled={loading} className="btn-shringar w-100 py-2 mt-4 d-flex align-items-center justify-content-center gap-2">
              {loading ? <Spinner size="sm" /> : <UserPlus size={16} />}
              <span>{loading ? 'Creating account...' : 'Create Account'}</span>
            </Button>
            <div className="text-center mt-3 small text-muted-umber">
              Already have an account?{' '}
              <button type="button" className="btn btn-link p-0 text-maroon fw-semibold small" onClick={() => { setTab('login'); setError(''); }}>
                Sign in
              </button>
            </div>
          </Form>
        )}
      </Modal.Body>
    </Modal>
  );
}
