import { useState } from 'react';
import { Badge, Button, Carousel, Col, Modal, Row, Tab, Tabs } from 'react-bootstrap';
import { Check, Heart, Minus, Plus, Ruler, ShieldCheck, ShoppingBag, Star } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { SIZE_GUIDE } from '../../data/constants';
import { formatINR, getDiscountPercent } from '../../utils/formatters';

export default function ProductDetailModal({ product, show, onHide }) {
  const { addToCart, wishlist, toggleWishlist } = useStore();
  const [selectedSize, setSelectedSize] = useState(() => product?.sizes?.[0] || 'Standard');
  const [selectedColor, setSelectedColor] = useState(() => product?.colors?.[0] || 'Traditional');
  const [qty, setQty] = useState(1);
  const [activeSlide, setActiveSlide] = useState(0);

  if (!product) return null;

  const slides = [
    product.image,
    ...(product.gallery || []).filter((img) => img && img !== product.image)
  ].filter(Boolean);

  const isWishlisted = wishlist.includes(product.id);
  const discount = getDiscountPercent(product.price, product.compareAtPrice);
  const outOfStock = product.stock <= 0;

  return (
    <Modal
      show={show}
      onHide={onHide}
      size="xl"
      centered
      scrollable
      contentClassName="border-0 rounded-4 overflow-hidden"
    >
      <Modal.Header closeButton className="border-0 pb-0 px-4 pt-4">
        <div className="d-flex align-items-center gap-2">
          <Badge bg="light" text="dark" className="border rounded-pill px-3 py-1">
            {product.category}
          </Badge>
          <span className="text-muted-umber small">SKU: {product.sku}</span>
        </div>
      </Modal.Header>

      <Modal.Body className="p-4">
        <Row className="g-4">
          <Col lg={5}>
            <div className="rounded-4 overflow-hidden border bg-sand" style={{ aspectRatio: '3 / 4' }}>
              {slides.length > 1 ? (
                <Carousel
                  activeIndex={activeSlide}
                  onSelect={(idx) => setActiveSlide(idx)}
                  interval={null}
                  className="h-100"
                >
                  {slides.map((src, idx) => (
                    <Carousel.Item key={`${src}-${idx}`} className="h-100">
                      <img
                        src={src}
                        alt={`${product.name} slide ${idx + 1}`}
                        className="w-100 h-100 object-fit-cover"
                        style={{ aspectRatio: '3 / 4' }}
                      />
                    </Carousel.Item>
                  ))}
                </Carousel>
              ) : (
                <img
                  src={product.image}
                  alt={product.name}
                  className="w-100 h-100 object-fit-cover"
                />
              )}
            </div>

            {slides.length > 1 && (
              <div className="d-flex gap-2 mt-2">
                {slides.map((src, idx) => (
                  <img
                    key={`thumb-${src}-${idx}`}
                    src={src}
                    alt=""
                    className={`image-preset-thumb ${activeSlide === idx ? 'selected' : ''}`}
                    style={{ width: 52, height: 66 }}
                    onClick={() => setActiveSlide(idx)}
                  />
                ))}
              </div>
            )}
          </Col>

          <Col lg={7}>
            <div className="d-flex align-items-center gap-2 mb-2">
              <span className="badge rounded-pill text-bg-warning bg-opacity-25 text-dark px-3 py-1">
                {product.utsav}
              </span>
              <span className="d-inline-flex align-items-center gap-1 small fw-semibold">
                <Star size={14} fill="#c49a45" color="#c49a45" />
                {Number(product.rating || 5).toFixed(1)} ({product.reviews || 0} reviews)
              </span>
            </div>

            <h2 className="font-serif fw-bold mb-2" style={{ fontSize: 'clamp(1.45rem, 3vw, 2.1rem)' }}>
              {product.name}
            </h2>

            <div className="d-flex align-items-baseline gap-3 mb-3">
              <span className="fs-3 fw-bold text-maroon">{formatINR(product.price)}</span>
              {product.compareAtPrice > product.price && (
                <>
                  <span className="text-muted text-decoration-line-through fs-5">
                    {formatINR(product.compareAtPrice)}
                  </span>
                  <Badge bg="danger" className="rounded-pill">
                    Save {discount}%
                  </Badge>
                </>
              )}
            </div>

            <p className="text-muted-umber mb-4" style={{ lineHeight: 1.65 }}>
              {product.description}
            </p>

            <div className="mb-3">
              <div className="d-flex justify-content-between align-items-center mb-2">
                <span className="fw-semibold small text-uppercase tracking-wide-xs">
                  Select Thakorji Swaroop Size
                </span>
                <span className="small text-teal d-inline-flex align-items-center gap-1">
                  <Ruler size={14} /> Tailored fit
                </span>
              </div>
              <div className="d-flex flex-wrap gap-2">
                {(product.sizes || ['Standard']).map((sz) => (
                  <button
                    key={sz}
                    type="button"
                    className={`size-pill ${selectedSize === sz ? 'selected' : ''}`}
                    onClick={() => setSelectedSize(sz)}
                  >
                    {sz}
                  </button>
                ))}
              </div>
            </div>

            {product.colors?.length > 0 && (
              <div className="mb-4">
                <div className="fw-semibold small text-uppercase tracking-wide-xs mb-2">
                  Shade &amp; Finish
                </div>
                <div className="d-flex flex-wrap gap-2">
                  {product.colors.map((clr) => (
                    <button
                      key={clr}
                      type="button"
                      className={`size-pill ${selectedColor === clr ? 'selected' : ''}`}
                      onClick={() => setSelectedColor(clr)}
                    >
                      {selectedColor === clr && <Check size={12} className="me-1" />}
                      {clr}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="d-flex flex-wrap align-items-center gap-3 mb-4">
              <div className="d-inline-flex align-items-center border rounded-pill bg-white px-2 py-1">
                <Button
                  variant="link"
                  size="sm"
                  className="text-dark p-1"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                >
                  <Minus size={15} />
                </Button>
                <span className="px-3 fw-bold">{qty}</span>
                <Button
                  variant="link"
                  size="sm"
                  className="text-dark p-1"
                  onClick={() => setQty((q) => Math.min(Math.max(1, product.stock), q + 1))}
                >
                  <Plus size={15} />
                </Button>
              </div>

              <Button
                disabled={outOfStock}
                className="btn-shringar flex-grow-1 py-2 d-flex align-items-center justify-content-center gap-2"
                onClick={() => {
                  addToCart(product, selectedSize, qty, true);
                  onHide();
                }}
              >
                <ShoppingBag size={18} />
                <span>
                  {outOfStock
                    ? 'Currently Out of Stock'
                    : `Add to Shringar Bag • ${formatINR(product.price * qty)}`}
                </span>
              </Button>

              <Button
                variant="outline-secondary"
                className="rounded-circle p-2 d-inline-flex align-items-center justify-content-center"
                style={{ width: 42, height: 42 }}
                onClick={() => toggleWishlist(product.id)}
                title="Save to Wishlist"
              >
                <Heart
                  size={18}
                  className={isWishlisted ? 'text-maroon' : ''}
                  fill={isWishlisted ? '#7a1f2b' : 'none'}
                />
              </Button>
            </div>

            <div className="p-3 rounded-3 bg-sand mb-3 d-flex align-items-center gap-2 small">
              <ShieldCheck size={18} className="text-teal flex-shrink-0" />
              <span>
                <strong>Craft Origin:</strong> {product.craftOrigin} • <strong>Material:</strong>{' '}
                {product.material}
              </span>
            </div>

            <Tabs defaultActiveKey="care" className="small">
              <Tab eventKey="care" title="Seva & Care">
                <div className="pt-3 text-muted-umber small">
                  {product.careNote || 'Keep stored in dry butter paper inside padded box.'}
                </div>
              </Tab>
              <Tab eventKey="guide" title="Swaroop Size Guide">
                <div className="pt-3 table-responsive">
                  <table className="table table-sm table-bordered mb-0 small">
                    <thead className="table-light">
                      <tr>
                        <th>Swaroop No.</th>
                        <th>Idol Height</th>
                        <th>Vaga Ghera Width</th>
                      </tr>
                    </thead>
                    <tbody>
                      {SIZE_GUIDE.map((row) => (
                        <tr key={row.size}>
                          <td className="fw-semibold">{row.size}</td>
                          <td>{row.height}</td>
                          <td>{row.ghera}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Tab>
            </Tabs>
          </Col>
        </Row>
      </Modal.Body>
    </Modal>
  );
}
