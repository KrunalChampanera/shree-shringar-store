import { useState } from 'react';
import { Button, Form, InputGroup, Offcanvas, ProgressBar } from 'react-bootstrap';
import { Minus, Plus, ShoppingBag, Tag, Trash2, Truck } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { useAuth } from '../../context/AuthContext';
import { formatINR } from '../../utils/formatters';
import AuthModal from './AuthModal';

export default function CartDrawer({ onOpenCheckout }) {
  const {
    cart,
    cartCount,
    cartSubtotal,
    cartOpen,
    setCartOpen,
    updateCartQty,
    removeFromCart,
    settings,
    appliedPromo,
    setAppliedPromo
  } = useStore();
  const { isLoggedIn } = useAuth();

  const [promoInput, setPromoInput] = useState(appliedPromo || '');
  const [promoMsg, setPromoMsg] = useState('');
  const [authOpen, setAuthOpen] = useState(false);

  const isPromoValid = appliedPromo.trim().toUpperCase() === 'SHRINGAR10';
  const discount = isPromoValid ? Math.round(cartSubtotal * 0.1) : 0;
  const afterDiscount = Math.max(0, cartSubtotal - discount);
  const freeShippingLeft = Math.max(0, settings.freeShippingThreshold - afterDiscount);
  const shippingPct = Math.min(
    100,
    Math.round((afterDiscount / Math.max(1, settings.freeShippingThreshold)) * 100)
  );
  const shippingCost = cart.length === 0 || freeShippingLeft === 0 ? 0 : 120;
  const grandTotal = afterDiscount + shippingCost;

  const handleApplyPromo = (e) => {
    e.preventDefault();
    const code = promoInput.trim().toUpperCase();
    if (code === 'SHRINGAR10') {
      setAppliedPromo(code);
      setPromoMsg('10% Utsav discount applied!');
    } else {
      setAppliedPromo('');
      setPromoMsg('Try code SHRINGAR10 for 10% off.');
    }
  };

  const handleProceedCheckout = () => {
    if (!isLoggedIn) {
      setAuthOpen(true);
      return;
    }
    setCartOpen(false);
    onOpenCheckout();
  };

  return (
    <>
      <Offcanvas show={cartOpen} onHide={() => setCartOpen(false)} placement="end" className="cart-drawer-offcanvas">
        <Offcanvas.Header closeButton className="border-bottom bg-ivory px-4 py-3">
          <Offcanvas.Title className="font-serif fw-bold fs-4 d-flex align-items-center gap-2">
            <ShoppingBag size={20} className="text-maroon" />
            <span>Shringar Bag ({cartCount})</span>
          </Offcanvas.Title>
        </Offcanvas.Header>

        <Offcanvas.Body className="d-flex flex-column p-0 bg-ivory">
          <div className="p-3 bg-sand border-bottom">
            <div className="d-flex align-items-center gap-2 small fw-medium mb-2">
              <Truck size={16} className="text-teal flex-shrink-0" />
              {freeShippingLeft === 0 && cart.length > 0 ? (
                <span className="text-teal fw-semibold">
                  Unlocked Free Insured Pan-India Delivery!
                </span>
              ) : (
                <span>
                  Add <strong>{formatINR(freeShippingLeft)}</strong> more for Free Insured Delivery
                </span>
              )}
            </div>
            <ProgressBar now={shippingPct} variant="success" style={{ height: 6, borderRadius: 999 }} />
          </div>

          <div className="flex-grow-1 overflow-auto p-3">
            {cart.length === 0 ? (
              <div className="text-center py-5 px-3">
                <div
                  className="mx-auto mb-3 rounded-circle bg-sand d-flex align-items-center justify-content-center"
                  style={{ width: 72, height: 72 }}
                >
                  <ShoppingBag size={28} className="text-maroon" />
                </div>
                <h5 className="font-serif fw-bold">Your Shringar Bag is Empty</h5>
                <p className="text-muted-umber small mb-4">
                  Add handcrafted Vagas, Kundan Mungats, Meenakari Bansis, or Moti Malas for Prabhu.
                </p>
                <Button className="btn-shringar" onClick={() => setCartOpen(false)}>
                  Browse Collection
                </Button>
              </div>
            ) : (
              <div className="d-flex flex-column gap-3">
                {cart.map((item) => (
                  <div
                    key={`${item.productId}-${item.size}`}
                    className="bg-white rounded-3 border p-2 d-flex gap-3 shadow-sm"
                  >
                    <img
                      src={item.image}
                      alt={item.name}
                      className="rounded-2 object-fit-cover flex-shrink-0"
                      style={{ width: 68, height: 84 }}
                    />
                    <div className="flex-grow-1 min-w-0">
                      <div className="d-flex justify-content-between align-items-start gap-2">
                        <div className="fw-semibold small text-truncate" title={item.name}>
                          {item.name}
                        </div>
                        <button
                          type="button"
                          className="btn btn-link text-muted p-0 border-0"
                          onClick={() => removeFromCart(item.productId, item.size)}
                          aria-label="Remove item"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                      <div className="text-muted-umber mb-2" style={{ fontSize: '0.76rem' }}>
                        Size: <span className="fw-semibold text-dark">{item.size}</span>
                      </div>
                      <div className="d-flex align-items-center justify-content-between">
                        <div className="d-inline-flex align-items-center border rounded-pill px-1">
                          <Button
                            variant="link"
                            size="sm"
                            className="text-dark p-1"
                            onClick={() => updateCartQty(item.productId, item.size, -1)}
                          >
                            <Minus size={12} />
                          </Button>
                          <span className="px-2 small fw-bold">{item.qty}</span>
                          <Button
                            variant="link"
                            size="sm"
                            className="text-dark p-1"
                            onClick={() => updateCartQty(item.productId, item.size, 1)}
                          >
                            <Plus size={12} />
                          </Button>
                        </div>
                        <div className="fw-bold text-maroon small">
                          {formatINR(item.price * item.qty)}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {cart.length > 0 && (
            <div className="p-3 bg-white border-top shadow-sm">
              <Form onSubmit={handleApplyPromo} className="mb-2">
                <InputGroup size="sm">
                  <InputGroup.Text className="bg-ivory">
                    <Tag size={14} className="text-maroon" />
                  </InputGroup.Text>
                  <Form.Control
                    placeholder="Promo code (try SHRINGAR10)"
                    value={promoInput}
                    onChange={(e) => setPromoInput(e.target.value)}
                  />
                  <Button type="submit" variant="outline-dark">
                    Apply
                  </Button>
                </InputGroup>
                {promoMsg && (
                  <div className={`small mt-1 ${isPromoValid ? 'text-success' : 'text-muted'}`}>
                    {promoMsg}
                  </div>
                )}
              </Form>

              <div className="small d-flex justify-content-between mb-1">
                <span className="text-muted-umber">Subtotal</span>
                <span className="fw-semibold">{formatINR(cartSubtotal)}</span>
              </div>
              {discount > 0 && (
                <div className="small d-flex justify-content-between mb-1 text-success">
                  <span>Utsav Discount (10%)</span>
                  <span>-{formatINR(discount)}</span>
                </div>
              )}
              <div className="small d-flex justify-content-between mb-2">
                <span className="text-muted-umber">Insured Packaging &amp; Shipping</span>
                <span className="fw-semibold">{shippingCost === 0 ? 'Free' : formatINR(shippingCost)}</span>
              </div>
              <div className="d-flex justify-content-between align-items-center border-top pt-2 mb-3">
                <span className="fw-bold">Grand Total</span>
                <span className="fs-5 fw-bold text-maroon">{formatINR(grandTotal)}</span>
              </div>

              <Button
                className="btn-shringar w-100 py-2"
                onClick={handleProceedCheckout}
              >
                {isLoggedIn ? 'Proceed to Checkout' : 'Sign In to Checkout'}
              </Button>
              {!isLoggedIn && (
                <div className="text-center mt-2 small text-muted-umber">
                  You need to sign in before placing an order
                </div>
              )}
            </div>
          )}
        </Offcanvas.Body>
      </Offcanvas>

      <AuthModal
        show={authOpen}
        onHide={() => setAuthOpen(false)}
        onSuccess={() => {
          setAuthOpen(false);
          setCartOpen(false);
          onOpenCheckout();
        }}
      />
    </>
  );
}
