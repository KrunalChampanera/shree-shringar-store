import { useEffect, useState } from 'react';
import { Alert, Button, Col, Form, Modal, Row, Spinner } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2, Lock, Package, ShieldCheck } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { useAuth } from '../../context/AuthContext';
import { formatINR } from '../../utils/formatters';
import AuthModal from './AuthModal';

export default function CheckoutModal({ show, onHide }) {
  const { cart, cartSubtotal, appliedPromo, settings, placeOrder } = useStore();
  const { user, token, isLoggedIn } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    customerName: '',
    phone: '',
    email: '',
    city: '',
    address: '',
    paymentMethod: 'UPI / Pre-Paid',
    notes: ''
  });
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [confirmedOrder, setConfirmedOrder] = useState(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);

  // Pre-fill from logged-in user profile
  useEffect(() => {
    if (show && user) {
      setForm((prev) => ({
        ...prev,
        customerName: prev.customerName || user.name || '',
        phone: prev.phone || user.phone || '',
        email: prev.email || user.email || '',
        city: prev.city || user.city || '',
        address: prev.address || user.address || ''
      }));
    }
  }, [show, user]);

  const discount =
    appliedPromo.trim().toUpperCase() === 'SHRINGAR10' ? Math.round(cartSubtotal * 0.1) : 0;
  const afterDiscount = Math.max(0, cartSubtotal - discount);
  const shipping = afterDiscount >= settings.freeShippingThreshold || cartSubtotal === 0 ? 0 : 120;
  const total = afterDiscount + shipping;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isLoggedIn) {
      setAuthModalOpen(true);
      return;
    }
    setErrorMsg('');
    try {
      setSubmitting(true);
      const order = await placeOrder(form, token);
      setConfirmedOrder(order);
    } catch (err) {
      setErrorMsg(err.message || 'Could not place order. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleClose = () => {
    setConfirmedOrder(null);
    setErrorMsg('');
    setForm({
      customerName: '',
      phone: '',
      email: '',
      city: '',
      address: '',
      paymentMethod: 'UPI / Pre-Paid',
      notes: ''
    });
    onHide();
  };

  return (
    <>
      <Modal show={show} onHide={handleClose} size="lg" centered scrollable>
        <Modal.Header closeButton className="border-bottom bg-ivory px-4 py-3">
          <Modal.Title className="font-serif fw-bold fs-3">
            {confirmedOrder ? 'Seva Order Confirmed' : 'Complete Your Shringar Order'}
          </Modal.Title>
        </Modal.Header>

        <Modal.Body className="p-4">
          {!isLoggedIn && !confirmedOrder ? (
            <div className="text-center py-4 px-2">
              <div
                className="mx-auto mb-3 rounded-circle bg-sand text-maroon d-flex align-items-center justify-content-center"
                style={{ width: 72, height: 72 }}
              >
                <Lock size={30} />
              </div>
              <h4 className="font-serif fw-bold mb-2">Please Sign In or Register First</h4>
              <p className="text-muted-umber small mb-4 mx-auto" style={{ maxWidth: 420 }}>
                To place your Shringar order and track delivery status in your account, sign in or
                create a free Shree Shringar account.
              </p>
              <Button className="btn-shringar px-4" onClick={() => setAuthModalOpen(true)}>
                Sign In / Create Account
              </Button>
            </div>
          ) : confirmedOrder ? (
            <div className="text-center py-4 px-2">
              <div
                className="mx-auto mb-3 rounded-circle bg-success-subtle text-success d-flex align-items-center justify-content-center"
                style={{ width: 76, height: 76 }}
              >
                <CheckCircle2 size={40} />
              </div>
              <h3 className="font-serif fw-bold mb-2">Jai Shri Krishna, {confirmedOrder.customerName}!</h3>
              <p className="text-muted-umber mb-3">
                Your order <strong>{confirmedOrder.id}</strong> for{' '}
                <strong className="text-maroon">{formatINR(confirmedOrder.total)}</strong> has been
                received and queued for atelier preparation.
              </p>
              <Alert variant="light" className="border text-start small mx-auto mb-4" style={{ maxWidth: 460 }}>
                <div><strong>Delivery City:</strong> {confirmedOrder.city}</div>
                <div><strong>Payment Mode:</strong> {confirmedOrder.paymentMethod}</div>
                <div><strong>Order Status:</strong> {confirmedOrder.status}</div>
              </Alert>
              <div className="d-flex justify-content-center flex-wrap gap-2">
                <Button
                  variant="outline-dark"
                  className="rounded-pill px-4 d-inline-flex align-items-center gap-2"
                  onClick={() => {
                    handleClose();
                    navigate('/account?tab=orders');
                  }}
                >
                  <Package size={15} /> View My Orders
                </Button>
                <Button className="btn-shringar px-4" onClick={handleClose}>
                  Continue Shopping
                </Button>
              </div>
            </div>
          ) : (
            <Form onSubmit={handleSubmit}>
              {errorMsg && <Alert variant="danger">{errorMsg}</Alert>}
              <Row className="g-4">
                <Col md={7}>
                  <h6 className="fw-bold mb-3 text-uppercase small tracking-wide-xs">
                    Devotee &amp; Delivery Details
                  </h6>
                  <Row className="g-3">
                    <Col sm={6}>
                      <Form.Label className="small fw-semibold">Full Name *</Form.Label>
                      <Form.Control
                        required
                        placeholder="e.g. Meera Patel"
                        value={form.customerName}
                        onChange={(e) => setForm({ ...form, customerName: e.target.value })}
                      />
                    </Col>
                    <Col sm={6}>
                      <Form.Label className="small fw-semibold">WhatsApp / Mobile *</Form.Label>
                      <Form.Control
                        required
                        placeholder="+91 98XXX XXXXX"
                        value={form.phone}
                        onChange={(e) => setForm({ ...form, phone: e.target.value })}
                      />
                    </Col>
                    <Col sm={6}>
                      <Form.Label className="small fw-semibold">Email (Optional)</Form.Label>
                      <Form.Control
                        type="email"
                        placeholder="name@example.com"
                        value={form.email}
                        onChange={(e) => setForm({ ...form, email: e.target.value })}
                      />
                    </Col>
                    <Col sm={6}>
                      <Form.Label className="small fw-semibold">City &amp; State *</Form.Label>
                      <Form.Control
                        required
                        placeholder="e.g. Surat, Gujarat"
                        value={form.city}
                        onChange={(e) => setForm({ ...form, city: e.target.value })}
                      />
                    </Col>
                    <Col xs={12}>
                      <Form.Label className="small fw-semibold">Delivery Address *</Form.Label>
                      <Form.Control
                        as="textarea"
                        rows={2}
                        required
                        placeholder="House / Haveli, Street, Landmark, Pincode"
                        value={form.address}
                        onChange={(e) => setForm({ ...form, address: e.target.value })}
                      />
                    </Col>
                    <Col xs={12}>
                      <Form.Label className="small fw-semibold">Payment Preference</Form.Label>
                      <Form.Select
                        value={form.paymentMethod}
                        onChange={(e) => setForm({ ...form, paymentMethod: e.target.value })}
                      >
                        <option>UPI / Pre-Paid</option>
                        <option>Credit / Debit Card</option>
                        <option>Cash on Delivery</option>
                      </Form.Select>
                    </Col>
                    <Col xs={12}>
                      <Form.Label className="small fw-semibold">
                        Swaroop Sizing / Seva Notes (Optional)
                      </Form.Label>
                      <Form.Control
                        placeholder="e.g. Please pack in velvet gift box for Ekadashi seva"
                        value={form.notes}
                        onChange={(e) => setForm({ ...form, notes: e.target.value })}
                      />
                    </Col>
                  </Row>
                </Col>

                <Col md={5}>
                  <div className="bg-sand rounded-4 p-3 border h-100 d-flex flex-column justify-content-between">
                    <div>
                      <h6 className="fw-bold mb-3 text-uppercase small tracking-wide-xs">
                        Order Summary ({cart.length} items)
                      </h6>
                      <div className="d-flex flex-column gap-2 mb-3" style={{ maxHeight: 210, overflowY: 'auto' }}>
                        {cart.map((item) => (
                          <div key={`${item.productId}-${item.size}`} className="d-flex justify-content-between small">
                            <div>
                              <div className="fw-semibold">{item.name}</div>
                              <div className="text-muted-umber" style={{ fontSize: '0.75rem' }}>
                                {item.size} × {item.qty}
                              </div>
                            </div>
                            <div className="fw-semibold">{formatINR(item.price * item.qty)}</div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="border-top pt-3">
                      <div className="d-flex justify-content-between small mb-1">
                        <span>Subtotal</span>
                        <span>{formatINR(cartSubtotal)}</span>
                      </div>
                      {discount > 0 && (
                        <div className="d-flex justify-content-between small text-success mb-1">
                          <span>Promo (SHRINGAR10)</span>
                          <span>-{formatINR(discount)}</span>
                        </div>
                      )}
                      <div className="d-flex justify-content-between small mb-2">
                        <span>Insured Shipping</span>
                        <span>{shipping === 0 ? 'Free' : formatINR(shipping)}</span>
                      </div>
                      <div className="d-flex justify-content-between fw-bold fs-5 border-top pt-2 mb-3">
                        <span>Payable</span>
                        <span className="text-maroon">{formatINR(total)}</span>
                      </div>

                      <Button
                        type="submit"
                        disabled={submitting}
                        className="btn-shringar w-100 py-2 d-flex align-items-center justify-content-center gap-2"
                      >
                        {submitting ? <Spinner size="sm" /> : <Lock size={15} />}
                        <span>{submitting ? 'Placing Order...' : 'Confirm Shringar Order'}</span>
                      </Button>
                      <div
                        className="text-center text-muted-umber mt-2 d-flex align-items-center justify-content-center gap-1"
                        style={{ fontSize: '0.74rem' }}
                      >
                        <ShieldCheck size={14} className="text-teal" />
                        <span>Velvet padded safe dispatch</span>
                      </div>
                    </div>
                  </div>
                </Col>
              </Row>
            </Form>
          )}
        </Modal.Body>
      </Modal>

      <AuthModal show={authModalOpen} onHide={() => setAuthModalOpen(false)} />
    </>
  );
}
