import { useEffect, useState } from 'react';
import { Alert, Button, Card, Col, Container, Form, Row, Spinner } from 'react-bootstrap';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  Edit3,
  LogOut,
  MapPin,
  Package,
  Save,
  ShoppingBag,
  User
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { formatINR } from '../utils/formatters';

const STATUS_CLASSES = {
  Pending: 'status-pending',
  Crafting: 'status-crafting',
  Packed: 'status-packed',
  Shipped: 'status-shipped',
  Delivered: 'status-delivered',
  Cancelled: 'status-cancelled'
};

const ORDER_STEPS = ['Pending', 'Crafting', 'Packed', 'Shipped', 'Delivered'];

export default function MyAccountPage() {
  const { user, isLoggedIn, authLoading, logout, updateProfile, fetchMyOrders, myOrders } = useAuth();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTab = searchParams.get('tab') === 'orders' ? 'orders' : 'profile';
  const [activeSection, setActiveSection] = useState(initialTab);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [form, setForm] = useState({
    name: '',
    phone: '',
    city: '',
    address: ''
  });

  useEffect(() => {
    const tabParam = searchParams.get('tab');
    if (tabParam === 'orders' || tabParam === 'profile') {
      setActiveSection(tabParam);
    }
  }, [searchParams]);

  useEffect(() => {
    if (!authLoading && !isLoggedIn) {
      navigate('/', { replace: true });
    }
  }, [authLoading, isLoggedIn, navigate]);

  useEffect(() => {
    if (user) {
      setForm({
        name: user.name || '',
        phone: user.phone || '',
        city: user.city || '',
        address: user.address || ''
      });
    }
  }, [user]);

  useEffect(() => {
    if (activeSection === 'orders' && isLoggedIn) {
      setOrdersLoading(true);
      fetchMyOrders().finally(() => setOrdersLoading(false));
    }
  }, [activeSection, isLoggedIn, fetchMyOrders]);

  if (authLoading) {
    return (
      <div className="min-vh-100 d-flex align-items-center justify-content-center bg-ivory">
        <Spinner variant="danger" />
      </div>
    );
  }

  if (!isLoggedIn) return null;

  const switchSection = (sec) => {
    setActiveSection(sec);
    setSearchParams({ tab: sec });
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      setSaving(true);
      await updateProfile(form);
      setEditing(false);
      setSuccess('Profile updated successfully!');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/', { replace: true });
  };

  return (
    <div className="min-vh-100" style={{ background: '#f8f5f0' }}>
      <div
        className="py-4"
        style={{ background: 'linear-gradient(125deg, #5c141e 0%, #7a1f2b 55%, #144e52 100%)' }}
      >
        <Container className="d-flex align-items-center justify-content-between flex-wrap gap-3">
          <div className="d-flex align-items-center gap-3">
            <Button
              variant="link"
              className="text-white p-0"
              onClick={() => navigate('/')}
              aria-label="Back to Storefront"
            >
              <ArrowLeft size={20} />
            </Button>
            <div>
              <h3 className="font-serif fw-bold text-white mb-0">My Account</h3>
              <div className="text-white-50 small">Welcome back, {user.name}</div>
            </div>
          </div>
          <Link to="/" className="btn btn-light btn-sm rounded-pill px-3 fw-semibold text-maroon">
            Continue Shopping
          </Link>
        </Container>
      </div>

      <Container className="py-4">
        <Row className="g-4">
          <Col lg={3}>
            <Card className="border-0 shadow-sm rounded-4 overflow-hidden">
              <Card.Body className="p-0">
                <div className="p-4 text-center border-bottom">
                  <div
                    className="mx-auto mb-3 rounded-circle d-flex align-items-center justify-content-center"
                    style={{
                      width: 72,
                      height: 72,
                      background: 'linear-gradient(135deg, #7a1f2b, #c49a45)',
                      fontSize: '1.8rem',
                      fontWeight: 700,
                      color: '#fff',
                      fontFamily: "'Cormorant Garamond', serif"
                    }}
                  >
                    {user.name.charAt(0).toUpperCase()}
                  </div>
                  <h6 className="fw-bold mb-0">{user.name}</h6>
                  <div className="text-muted-umber small text-truncate" title={user.email}>{user.email}</div>
                </div>
                <div className="p-2">
                  {[
                    { id: 'profile', label: 'My Profile', icon: User },
                    { id: 'orders', label: 'My Orders', icon: ShoppingBag }
                  ].map((item) => {
                    const Icon = item.icon;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        className={`d-flex align-items-center gap-2 w-100 text-start px-3 py-2 rounded-3 border-0 small fw-medium ${
                          activeSection === item.id ? 'text-white' : 'text-dark bg-transparent'
                        }`}
                        style={activeSection === item.id ? { background: 'var(--ss-maroon)' } : {}}
                        onClick={() => switchSection(item.id)}
                      >
                        <Icon size={16} />
                        {item.label}
                      </button>
                    );
                  })}
                  <hr className="my-2" />
                  <button
                    type="button"
                    className="d-flex align-items-center gap-2 w-100 text-start px-3 py-2 rounded-3 border-0 small fw-medium text-danger bg-transparent"
                    onClick={handleLogout}
                  >
                    <LogOut size={16} />
                    Sign Out
                  </button>
                </div>
              </Card.Body>
            </Card>
          </Col>

          <Col lg={9}>
            {activeSection === 'profile' && (
              <Card className="border-0 shadow-sm rounded-4">
                <Card.Header className="bg-white border-bottom px-4 py-3 d-flex align-items-center justify-content-between">
                  <h5 className="font-serif fw-bold mb-0">Profile &amp; Saved Address</h5>
                  {!editing && (
                    <Button
                      size="sm"
                      variant="outline-dark"
                      className="rounded-pill px-3 d-flex align-items-center gap-1"
                      onClick={() => setEditing(true)}
                    >
                      <Edit3 size={14} /> Edit
                    </Button>
                  )}
                </Card.Header>
                <Card.Body className="p-4">
                  {error && <Alert variant="danger" className="rounded-3 small">{error}</Alert>}
                  {success && <Alert variant="success" className="rounded-3 small">{success}</Alert>}

                  {editing ? (
                    <Form onSubmit={handleSaveProfile}>
                      <Row className="g-3">
                        <Col sm={6}>
                          <Form.Label className="small fw-semibold">Full Name</Form.Label>
                          <Form.Control
                            required
                            value={form.name}
                            onChange={(e) => setForm({ ...form, name: e.target.value })}
                          />
                        </Col>
                        <Col sm={6}>
                          <Form.Label className="small fw-semibold">Phone</Form.Label>
                          <Form.Control
                            value={form.phone}
                            onChange={(e) => setForm({ ...form, phone: e.target.value })}
                          />
                        </Col>
                        <Col sm={6}>
                          <Form.Label className="small fw-semibold">City &amp; State</Form.Label>
                          <Form.Control
                            value={form.city}
                            onChange={(e) => setForm({ ...form, city: e.target.value })}
                          />
                        </Col>
                        <Col sm={6}>
                          <Form.Label className="small fw-semibold">Email (read-only)</Form.Label>
                          <Form.Control value={user.email} disabled />
                        </Col>
                        <Col xs={12}>
                          <Form.Label className="small fw-semibold">Delivery Address</Form.Label>
                          <Form.Control
                            as="textarea"
                            rows={2}
                            value={form.address}
                            onChange={(e) => setForm({ ...form, address: e.target.value })}
                          />
                        </Col>
                      </Row>
                      <div className="d-flex gap-2 mt-4">
                        <Button
                          type="submit"
                          disabled={saving}
                          className="btn-shringar d-flex align-items-center gap-2"
                        >
                          {saving ? <Spinner size="sm" /> : <Save size={15} />}
                          {saving ? 'Saving...' : 'Save Changes'}
                        </Button>
                        <Button
                          variant="outline-secondary"
                          className="rounded-pill"
                          onClick={() => {
                            setEditing(false);
                            setForm({
                              name: user.name || '',
                              phone: user.phone || '',
                              city: user.city || '',
                              address: user.address || ''
                            });
                          }}
                        >
                          Cancel
                        </Button>
                      </div>
                    </Form>
                  ) : (
                    <Row className="g-4">
                      <Col sm={6}>
                        <div className="text-muted-umber small mb-1">Full Name</div>
                        <div className="fw-semibold">{user.name}</div>
                      </Col>
                      <Col sm={6}>
                        <div className="text-muted-umber small mb-1">Email</div>
                        <div className="fw-semibold">{user.email}</div>
                      </Col>
                      <Col sm={6}>
                        <div className="text-muted-umber small mb-1">Phone</div>
                        <div className="fw-semibold">{user.phone || '—'}</div>
                      </Col>
                      <Col sm={6}>
                        <div className="text-muted-umber small mb-1">City &amp; State</div>
                        <div className="fw-semibold d-flex align-items-center gap-1">
                          {user.city ? (
                            <>
                              <MapPin size={14} className="text-muted" />
                              {user.city}
                            </>
                          ) : (
                            '—'
                          )}
                        </div>
                      </Col>
                      <Col xs={12}>
                        <div className="text-muted-umber small mb-1">Delivery Address</div>
                        <div className="fw-semibold">{user.address || '—'}</div>
                      </Col>
                      <Col xs={12}>
                        <div className="text-muted-umber small mb-1">Member Since</div>
                        <div className="fw-semibold">
                          {new Date(user.createdAt).toLocaleDateString('en-IN', {
                            day: 'numeric',
                            month: 'long',
                            year: 'numeric'
                          })}
                        </div>
                      </Col>
                    </Row>
                  )}
                </Card.Body>
              </Card>
            )}

            {activeSection === 'orders' && (
              <Card className="border-0 shadow-sm rounded-4">
                <Card.Header className="bg-white border-bottom px-4 py-3 d-flex align-items-center justify-content-between">
                  <h5 className="font-serif fw-bold mb-0 d-flex align-items-center gap-2">
                    <Package size={20} className="text-maroon" />
                    My Orders ({myOrders.length})
                  </h5>
                </Card.Header>
                <Card.Body className="p-4">
                  {ordersLoading ? (
                    <div className="text-center py-5">
                      <Spinner variant="danger" />
                      <div className="text-muted-umber small mt-2">Loading your orders...</div>
                    </div>
                  ) : myOrders.length === 0 ? (
                    <div className="text-center py-5">
                      <div
                        className="mx-auto mb-3 rounded-circle bg-sand d-flex align-items-center justify-content-center"
                        style={{ width: 72, height: 72 }}
                      >
                        <ShoppingBag size={28} className="text-maroon" />
                      </div>
                      <h5 className="font-serif fw-bold">No Orders Yet</h5>
                      <p className="text-muted-umber small mb-3">
                        Start exploring our handcrafted Shringar collection.
                      </p>
                      <Button className="btn-shringar" onClick={() => navigate('/')}>
                        Browse Collection
                      </Button>
                    </div>
                  ) : (
                    <div className="d-flex flex-column gap-3">
                      {myOrders.map((order) => {
                        const stepIdx = ORDER_STEPS.indexOf(order.status);
                        return (
                          <div key={order.id || order._id} className="border rounded-4 bg-white overflow-hidden">
                            <div className="bg-sand px-3 px-md-4 py-2 border-bottom d-flex flex-wrap justify-content-between align-items-center gap-2 small">
                              <div className="d-flex flex-wrap gap-3">
                                <div>
                                  <span className="text-muted-umber">ORDER #:</span>{' '}
                                  <strong className="text-ink">{order.orderNumber || order.id}</strong>
                                </div>
                                <div>
                                  <span className="text-muted-umber">PLACED:</span>{' '}
                                  <strong>
                                    {order.date ||
                                      new Date(order.createdAt).toLocaleDateString('en-IN', {
                                        day: 'numeric',
                                        month: 'short',
                                        year: 'numeric'
                                      })}
                                  </strong>
                                </div>
                                <div>
                                  <span className="text-muted-umber">TOTAL:</span>{' '}
                                  <strong className="text-maroon">{formatINR(order.total)}</strong>
                                </div>
                              </div>
                              <span className={`status-chip ${STATUS_CLASSES[order.status] || ''}`}>
                                {order.status}
                              </span>
                            </div>

                            <div className="p-3 p-md-4">
                              <div className="d-flex flex-column gap-2 mb-3">
                                {(order.items || []).map((item, idx) => (
                                  <div
                                    key={`${item.name}-${idx}`}
                                    className="d-flex align-items-center justify-content-between gap-3"
                                  >
                                    <div className="d-flex align-items-center gap-3 min-w-0">
                                      {item.image && (
                                        <img
                                          src={item.image}
                                          alt={item.name}
                                          className="rounded-2 object-fit-cover border flex-shrink-0"
                                          style={{ width: 48, height: 58 }}
                                        />
                                      )}
                                      <div className="min-w-0">
                                        <div className="fw-semibold small text-truncate">{item.name}</div>
                                        <div className="text-muted-umber" style={{ fontSize: '0.75rem' }}>
                                          Size: {item.size} • Qty: {item.qty}
                                        </div>
                                      </div>
                                    </div>
                                    <div className="fw-semibold small text-nowrap">
                                      {formatINR((item.price || 0) * item.qty)}
                                    </div>
                                  </div>
                                ))}
                              </div>

                              <div className="pt-2 border-top d-flex flex-wrap justify-content-between gap-2 small text-muted-umber">
                                <div>
                                  <strong>Ship to:</strong> {order.customerName}, {order.address}, {order.city}
                                </div>
                                <div>
                                  <strong>Payment:</strong> {order.paymentMethod}
                                </div>
                              </div>

                              {order.status !== 'Cancelled' && (
                                <div className="mt-3 pt-2 border-top d-flex align-items-center justify-content-between gap-1 overflow-auto">
                                  {ORDER_STEPS.map((st, i) => {
                                    const active = stepIdx >= i;
                                    return (
                                      <div key={st} className="d-flex align-items-center gap-1 flex-shrink-0">
                                        <span
                                          className={`rounded-circle d-inline-block`}
                                          style={{
                                            width: 9,
                                            height: 9,
                                            backgroundColor: active ? 'var(--ss-maroon)' : '#d9d0c3'
                                          }}
                                        />
                                        <span
                                          style={{
                                            fontSize: '0.72rem',
                                            fontWeight: active ? 700 : 500,
                                            color: active ? 'var(--ss-maroon)' : 'var(--ss-muted)'
                                          }}
                                        >
                                          {st}
                                        </span>
                                        {i < ORDER_STEPS.length - 1 && (
                                          <span className="text-muted mx-1" style={{ fontSize: '0.7rem' }}>
                                            ›
                                          </span>
                                        )}
                                      </div>
                                    );
                                  })}
                                </div>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </Card.Body>
              </Card>
            )}
          </Col>
        </Row>
      </Container>
    </div>
  );
}
