import { Badge, Button, Card } from 'react-bootstrap';
import { Heart, Plus, Star } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { formatINR, getDiscountPercent } from '../../utils/formatters';

export default function ProductCard({ product, onInspect }) {
  const { addToCart, wishlist, toggleWishlist } = useStore();
  const isWishlisted = wishlist.includes(product.id);
  const discount = getDiscountPercent(product.price, product.compareAtPrice);
  const outOfStock = product.stock <= 0;

  return (
    <Card className="product-card border">
      <div className="product-img-wrap" onClick={() => onInspect(product)}>
        <img src={product.image} alt={product.name} loading="lazy" />

        <div className="product-badge-top d-flex align-items-center gap-1 gap-sm-2">
          <span className="d-none d-sm-inline">{product.utsav}</span>
          {discount > 0 ? (
            <Badge bg="danger" pill style={{ fontSize: '0.65rem' }}>
              -{discount}%
            </Badge>
          ) : (
            <span className="d-sm-none">{product.utsav}</span>
          )}
        </div>

        <button
          type="button"
          className={`wishlist-btn ${isWishlisted ? 'active' : ''}`}
          aria-label="Toggle wishlist"
          onClick={(e) => {
            e.stopPropagation();
            toggleWishlist(product.id);
          }}
        >
          <Heart size={16} fill={isWishlisted ? 'currentColor' : 'none'} />
        </button>

        <div className="quick-add-bar" onClick={(e) => e.stopPropagation()}>
          <Button
            variant={outOfStock ? 'secondary' : 'dark'}
            disabled={outOfStock}
            className="w-100 rounded-pill py-1 py-sm-2 fw-semibold d-flex align-items-center justify-content-center gap-1 shadow-sm"
            style={{ fontSize: '0.84rem' }}
            onClick={() => addToCart(product, product.sizes?.[0], 1, true)}
          >
            {outOfStock ? (
              <span>Out of Stock</span>
            ) : (
              <>
                <Plus size={14} />
                <span className="d-none d-sm-inline">Quick Add • {product.sizes?.[0]}</span>
                <span className="d-sm-none">Add</span>
              </>
            )}
          </Button>
        </div>
      </div>

      <Card.Body className="p-2 p-sm-3 d-flex flex-column justify-content-between">
        <div>
          <div className="d-flex align-items-center justify-content-between mb-1">
            <span
              className="text-uppercase fw-semibold text-muted-umber"
              style={{ fontSize: '0.66rem', letterSpacing: '0.06em' }}
            >
              {product.category}
            </span>
            <span className="d-inline-flex align-items-center gap-1 small fw-semibold">
              <Star size={11} fill="#c49a45" color="#c49a45" />
              <span style={{ fontSize: '0.78rem' }}>{Number(product.rating || 5).toFixed(1)}</span>
            </span>
          </div>

          <h3
            className="fw-semibold mb-1 cursor-pointer product-card-title"
            title={product.name}
            onClick={() => onInspect(product)}
          >
            {product.name}
          </h3>

          <div className="text-muted-umber mb-2 text-truncate" style={{ fontSize: '0.74rem' }}>
            {product.craftOrigin} • {product.sizes?.length || 1} sizes
          </div>
        </div>

        <div className="d-flex align-items-center justify-content-between pt-2 border-top">
          <div className="d-flex align-items-baseline gap-1 gap-sm-2 flex-wrap">
            <span className="fw-bold text-maroon product-card-price" style={{ fontSize: '1.02rem' }}>
              {formatINR(product.price)}
            </span>
            {product.compareAtPrice > product.price && (
              <span className="text-muted text-decoration-line-through small" style={{ fontSize: '0.74rem' }}>
                {formatINR(product.compareAtPrice)}
              </span>
            )}
          </div>

          {product.stock > 0 && product.stock <= 5 && (
            <span className="badge bg-warning-subtle text-warning-emphasis rounded-pill d-none d-sm-inline" style={{ fontSize: '0.68rem' }}>
              Only {product.stock} left
            </span>
          )}
        </div>
      </Card.Body>
    </Card>
  );
}
