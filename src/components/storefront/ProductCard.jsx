import { Badge, Button, Card } from 'react-bootstrap';
import { Heart, Plus, ShoppingBag, Star } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { formatINR, getDiscountPercent } from '../../utils/formatters';

export default function ProductCard({ product, onInspect }) {
  const { addToCart, wishlist, toggleWishlist } = useStore();
  const isWishlisted = wishlist.includes(product.id);
  const discount = getDiscountPercent(product.price, product.compareAtPrice);
  const outOfStock = product.stock <= 0;
  const primarySize = product.sizes?.[0] || 'Standard';

  return (
    <Card className="product-card border">
      <div className="product-img-wrap" onClick={() => onInspect(product)}>
        <img src={product.image} alt={product.name} loading="lazy" />

        {(discount > 0 || product.utsav) && (
          <div className="product-badge-top d-flex align-items-center gap-1 gap-sm-2">
            <span className="d-none d-sm-inline">{product.utsav}</span>
            {discount > 0 ? (
              <Badge bg="danger" pill style={{ fontSize: '0.64rem' }}>
                -{discount}%
              </Badge>
            ) : (
              <span className="d-sm-none">{product.utsav}</span>
            )}
          </div>
        )}

        <button
          type="button"
          className={`wishlist-btn ${isWishlisted ? 'active' : ''}`}
          aria-label="Toggle wishlist"
          onClick={(e) => {
            e.stopPropagation();
            toggleWishlist(product.id);
          }}
        >
          <Heart size={15} fill={isWishlisted ? 'currentColor' : 'none'} />
        </button>
      </div>

      <Card.Body className="p-2 p-sm-3 d-flex flex-column justify-content-between flex-grow-1">
        <div>
          <div className="d-flex align-items-center justify-content-between gap-1 mb-1">
            <span
              className="text-uppercase fw-semibold text-teal text-truncate"
              style={{ fontSize: '0.64rem', letterSpacing: '0.06em' }}
            >
              {product.category}
            </span>
            <span className="d-inline-flex align-items-center gap-1 small fw-semibold flex-shrink-0">
              <Star size={11} fill="#c6973f" color="#c6973f" />
              <span style={{ fontSize: '0.76rem' }}>{Number(product.rating || 5).toFixed(1)}</span>
            </span>
          </div>

          <h3
            className="fw-semibold mb-1 cursor-pointer product-card-title"
            title={product.name}
            onClick={() => onInspect(product)}
          >
            {product.name}
          </h3>

          <div className="text-muted-umber mb-2 text-truncate" style={{ fontSize: '0.73rem' }}>
            {product.craftOrigin} • {product.sizes?.length || 1} {product.sizes?.length === 1 ? 'size' : 'sizes'}
          </div>
        </div>

        <div className="pt-2 border-top">
          <div className="d-flex align-items-center justify-content-between gap-1 mb-2">
            <div className="d-flex align-items-baseline gap-1 gap-sm-2 flex-wrap">
              <span className="fw-bold text-maroon product-card-price" style={{ fontSize: '1.04rem' }}>
                {formatINR(product.price)}
              </span>
              {product.compareAtPrice > product.price && (
                <span className="text-muted text-decoration-line-through" style={{ fontSize: '0.74rem' }}>
                  {formatINR(product.compareAtPrice)}
                </span>
              )}
            </div>

            {product.stock > 0 && product.stock <= 5 && (
              <span
                className="badge bg-warning-subtle text-warning-emphasis rounded-pill d-none d-sm-inline"
                style={{ fontSize: '0.66rem' }}
              >
                Only {product.stock} left
              </span>
            )}
          </div>

          <Button
            disabled={outOfStock}
            className="btn-quick-add w-100 d-flex align-items-center justify-content-center gap-1 text-nowrap"
            onClick={() => addToCart(product, primarySize, 1, true)}
          >
            {outOfStock ? (
              <span>Out of Stock</span>
            ) : (
              <>
                <ShoppingBag size={13} className="d-none d-sm-inline" />
                <Plus size={14} className="d-sm-none" />
                <span className="d-none d-sm-inline text-truncate">
                  Quick Add{primarySize && primarySize.length <= 12 ? ` • ${primarySize}` : ''}
                </span>
                <span className="d-sm-none">Add to Bag</span>
              </>
            )}
          </Button>
        </div>
      </Card.Body>
    </Card>
  );
}
