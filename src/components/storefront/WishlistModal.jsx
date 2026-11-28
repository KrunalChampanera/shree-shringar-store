import { Button, Modal } from 'react-bootstrap';
import { Heart, ShoppingBag, Trash2 } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { formatINR } from '../../utils/formatters';

export default function WishlistModal({ show, onHide, onInspectProduct }) {
  const { products, wishlist, toggleWishlist, addToCart } = useStore();
  const savedItems = products.filter((p) => wishlist.includes(p.id));

  return (
    <Modal show={show} onHide={onHide} centered size="md">
      <Modal.Header closeButton className="bg-ivory border-bottom">
        <Modal.Title className="font-serif fw-bold fs-3 d-flex align-items-center gap-2">
          <Heart size={20} className="text-maroon" />
          <span>Saved Shringar ({savedItems.length})</span>
        </Modal.Title>
      </Modal.Header>
      <Modal.Body className="p-3">
        {savedItems.length === 0 ? (
          <div className="text-center py-4 text-muted-umber small">
            Tap the heart icon on any Vaga, Mungat, Bansi, or Mala to save it for upcoming Utsavs.
          </div>
        ) : (
          <div className="d-flex flex-column gap-2">
            {savedItems.map((item) => (
              <div
                key={item.id}
                className="d-flex align-items-center gap-3 p-2 border rounded-3 bg-white"
              >
                <img
                  src={item.image}
                  alt={item.name}
                  className="product-thumb-sm cursor-pointer"
                  onClick={() => {
                    onHide();
                    onInspectProduct(item);
                  }}
                />
                <div className="flex-grow-1 min-w-0">
                  <div className="fw-semibold small text-truncate">{item.name}</div>
                  <div className="text-maroon fw-bold small">{formatINR(item.price)}</div>
                </div>
                <Button
                  size="sm"
                  className="btn-shringar px-3 py-2"
                  onClick={() => {
                    addToCart(item, item.sizes?.[0], 1, true);
                    onHide();
                  }}
                >
                  <ShoppingBag size={14} />
                </Button>
                <Button
                  size="sm"
                  variant="light"
                  className="border rounded-circle p-2 d-inline-flex align-items-center justify-content-center"
                  onClick={() => toggleWishlist(item.id)}
                >
                  <Trash2 size={14} />
                </Button>
              </div>
            ))}
          </div>
        )}
      </Modal.Body>
    </Modal>
  );
}
