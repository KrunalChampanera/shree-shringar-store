import { useMemo, useState } from 'react';
import { Badge, Button, Col, Container, Form, Row, Spinner } from 'react-bootstrap';
import { Calendar, CloudRain, Crown, RotateCcw, Search, Sparkles, Sun, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { UTSAV_COLLECTIONS } from '../data/constants';
import StoreNavbar from '../components/storefront/StoreNavbar';
import HeroBanner from '../components/storefront/HeroBanner';
import ProductCard from '../components/storefront/ProductCard';
import ProductDetailModal from '../components/storefront/ProductDetailModal';
import CartDrawer from '../components/storefront/CartDrawer';
import CheckoutModal from '../components/storefront/CheckoutModal';
import WishlistModal from '../components/storefront/WishlistModal';
import CustomSevaModal from '../components/storefront/CustomSevaModal';
import StoreFooter from '../components/storefront/StoreFooter';

const UTSAV_ICONS = {
  'Annakut Royal': Crown,
  'Grishma Malmal': Sun,
  'Varsha Hindola': CloudRain,
  'Nitya Seva': Calendar
};

export default function StorefrontPage() {
  const { products, categories, loading, dbError } = useStore();

  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedUtsav, setSelectedUtsav] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('featured');

  const [inspectedProduct, setInspectedProduct] = useState(null);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [wishlistOpen, setWishlistOpen] = useState(false);
  const [customSevaOpen, setCustomSevaOpen] = useState(false);

  const activeProducts = useMemo(() => products.filter((p) => p.active), [products]);
  const activeCategories = useMemo(() => categories.filter((c) => c.active), [categories]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = activeProducts.filter((p) => {
      const catOk = selectedCategory === 'All' || p.category === selectedCategory;
      const utsavOk = selectedUtsav === 'All' || p.utsav === selectedUtsav;
      const searchOk =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        (p.material || '').toLowerCase().includes(q) ||
        (p.craftOrigin || '').toLowerCase().includes(q);
      return catOk && utsavOk && searchOk;
    });

    if (sortBy === 'price-asc') return [...list].sort((a, b) => a.price - b.price);
    if (sortBy === 'price-desc') return [...list].sort((a, b) => b.price - a.price);
    if (sortBy === 'rating') return [...list].sort((a, b) => (b.rating || 0) - (a.rating || 0));
    return [...list].sort((a, b) => Number(b.featured) - Number(a.featured));
  }, [activeProducts, selectedCategory, selectedUtsav, searchQuery, sortBy]);

  const scrollToCatalog = () => {
    document.getElementById('catalog-section')?.scrollIntoView({ behavior: 'smooth' });
  };

  const resetFilters = () => {
    setSelectedCategory('All');
    setSelectedUtsav('All');
    setSearchQuery('');
    setSortBy('featured');
  };

  return (
    <div className="min-vh-100 d-flex flex-column">
      <StoreNavbar
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        selectedCategory={selectedCategory}
        onSelectCategory={setSelectedCategory}
        onOpenWishlist={() => setWishlistOpen(true)}
        onOpenCustomSeva={() => setCustomSevaOpen(true)}
      />

      <main className="flex-grow-1">
        <HeroBanner
          onShopNow={scrollToCatalog}
          onOpenCustomSeva={() => setCustomSevaOpen(true)}
        />

        {dbError && (
          <Container className="mt-4">
            <div className="alert alert-warning rounded-4 mb-0 small">
              <strong>Backend Connection Notice:</strong> {dbError}. Ensure MongoDB &amp; API server
              are running (`npm start`).
            </div>
          </Container>
        )}

        {/* Shop by Sacred Category */}
        <section className="py-4 py-md-5">
          <Container>
            <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-end mb-3 mb-md-4 gap-2">
              <div>
                <div
                  className="text-uppercase fw-bold text-maroon mb-1"
                  style={{ fontSize: '0.73rem', letterSpacing: '0.12em' }}
                >
                  Curated Craftsmanship
                </div>
                <h2 className="section-heading mb-0">
                  Shop by Shringar Category
                </h2>
              </div>
              <p className="text-muted-umber small mb-0">
                Select any category to explore matching designs
              </p>
            </div>

            <div className="category-grid">
              {activeCategories.map((cat) => {
                const count = activeProducts.filter((p) => p.category === cat.name).length;
                const isSelected = selectedCategory === cat.name;
                return (
                  <div
                    key={cat.id}
                    className={`category-tile ${isSelected ? 'active-cat' : ''}`}
                    onClick={() => {
                      setSelectedCategory(isSelected ? 'All' : cat.name);
                      scrollToCatalog();
                    }}
                  >
                    <div className="category-tile-img">
                      <img src={cat.image} alt={cat.name} loading="lazy" />
                    </div>
                    <div className="p-2 p-md-3 text-center">
                      <div className="fw-bold small text-truncate">{cat.name}</div>
                      <div className="text-muted-umber mt-1" style={{ fontSize: '0.72rem' }}>
                        {count} {count === 1 ? 'design' : 'designs'}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </Container>
        </section>

        {/* Seasonal & Utsav Curations */}
        <section className="py-4 py-md-5 bg-sand border-top border-bottom">
          <Container>
            <div className="d-flex justify-content-between align-items-center mb-3 mb-md-4">
              <h3 className="section-heading mb-0">Utsav &amp; Ritu Collections</h3>
              {selectedUtsav !== 'All' && (
                <Button
                  size="sm"
                  variant="outline-dark"
                  className="rounded-pill px-3"
                  onClick={() => setSelectedUtsav('All')}
                >
                  Show All Utsavs
                </Button>
              )}
            </div>
            <Row className="g-2 g-sm-3">
              {UTSAV_COLLECTIONS.map((u) => {
                const IconComp = UTSAV_ICONS[u.id] || Sparkles;
                const active = selectedUtsav === u.id;
                return (
                  <Col key={u.id} xs={6} lg={3}>
                    <div
                      className="utsav-card"
                      style={active ? { borderColor: u.accent, borderWidth: 2 } : {}}
                      onClick={() => {
                        setSelectedUtsav(active ? 'All' : u.id);
                        scrollToCatalog();
                      }}
                    >
                      <div className="d-flex align-items-center justify-content-between mb-2 mb-sm-3 gap-1">
                        <div className="utsav-icon-circle flex-shrink-0" style={{ color: u.accent }}>
                          <IconComp size={18} />
                        </div>
                        <Badge
                          bg="light"
                          text="dark"
                          className="border rounded-pill px-2 py-1 text-truncate"
                          style={{ fontSize: '0.68rem', maxWidth: 110 }}
                        >
                          {u.season}
                        </Badge>
                      </div>
                      <h5 className="font-serif fw-bold mb-1" style={{ fontSize: 'clamp(1.05rem, 2.2vw, 1.45rem)' }}>
                        {u.title}
                      </h5>
                      <p className="text-muted-umber small mb-0 d-none d-sm-block">{u.subtitle}</p>
                    </div>
                  </Col>
                );
              })}
            </Row>
          </Container>
        </section>

        {/* Main Interactive Catalog Grid */}
        <section id="catalog-section" className="py-4 py-md-5">
          <Container>
            <div className="d-flex flex-column flex-lg-row justify-content-between align-items-lg-center gap-3 mb-3 mb-md-4">
              <div>
                <h2 className="section-heading mb-1">
                  {selectedCategory === 'All' ? 'Complete Shringar Collection' : selectedCategory}
                </h2>
                <div className="text-muted-umber small">
                  Showing <strong>{filteredProducts.length}</strong> handcrafted items
                  {selectedUtsav !== 'All' && (
                    <span>
                      {' '}
                      in <Badge bg="secondary">{selectedUtsav}</Badge>
                    </span>
                  )}
                  {searchQuery && (
                    <span>
                      {' '}
                      matching &ldquo;<strong>{searchQuery}</strong>&rdquo;
                    </span>
                  )}
                </div>
              </div>

              <div className="d-flex flex-wrap align-items-center gap-2">
                {/* Dedicated In-Catalog Search Box */}
                <div style={{ minWidth: 180, maxWidth: 260 }} className="flex-grow-1 flex-sm-grow-0">
                  <div className="d-flex align-items-center bg-white border rounded-pill px-3 py-1 shadow-sm">
                    <Search size={14} className="text-muted-umber me-2 flex-shrink-0" />
                    <input
                      type="text"
                      className="border-0 shadow-none bg-transparent w-100 small"
                      placeholder="Search designs..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      style={{ outline: 'none', fontSize: '0.84rem' }}
                    />
                    {searchQuery && (
                      <button
                        type="button"
                        className="btn-clear-search ms-1"
                        onClick={() => setSearchQuery('')}
                        aria-label="Clear search"
                        style={{ border: 'none', background: 'transparent', padding: 0 }}
                      >
                        <X size={13} className="text-muted" />
                      </button>
                    )}
                  </div>
                </div>

                <Form.Select
                  size="sm"
                  value={selectedUtsav}
                  onChange={(e) => setSelectedUtsav(e.target.value)}
                  className="select-pill flex-grow-1 flex-sm-grow-0"
                  aria-label="Filter by Utsav"
                >
                  <option value="All">All Utsavs</option>
                  {UTSAV_COLLECTIONS.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.id}
                    </option>
                  ))}
                  <option value="Sharad Purnima">Sharad Purnima</option>
                </Form.Select>

                <Form.Select
                  size="sm"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="select-pill flex-grow-1 flex-sm-grow-0"
                  aria-label="Sort products"
                >
                  <option value="featured">Sort: Featured</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                  <option value="rating">Highest Rated</option>
                </Form.Select>

                {(selectedCategory !== 'All' || selectedUtsav !== 'All' || searchQuery) && (
                  <Button
                    size="sm"
                    variant="light"
                    className="rounded-pill border d-inline-flex align-items-center gap-1 px-3"
                    onClick={resetFilters}
                  >
                    <RotateCcw size={13} />
                    <span>Reset</span>
                  </Button>
                )}
              </div>
            </div>

            <div className="filter-pills-scroll mb-3">
              <button
                type="button"
                className={`filter-pill ${selectedCategory === 'All' ? 'active' : ''}`}
                onClick={() => setSelectedCategory('All')}
              >
                All Items ({activeProducts.length})
              </button>
              {activeCategories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  className={`filter-pill ${selectedCategory === cat.name ? 'active' : ''}`}
                  onClick={() => setSelectedCategory(cat.name)}
                >
                  {cat.name}
                </button>
              ))}
            </div>

            {loading ? (
              <div className="text-center py-5">
                <Spinner animation="border" variant="danger" />
                <div className="text-muted-umber small mt-2">Loading Shringar collection...</div>
              </div>
            ) : filteredProducts.length === 0 ? (
              <div className="text-center py-5 bg-white rounded-4 border">
                <h4 className="font-serif fw-bold">No matching Shringar pieces found</h4>
                <p className="text-muted-umber small mb-3">
                  Try clearing your filters or search query.
                </p>
                <Button className="btn-shringar" onClick={resetFilters}>
                  View All Shringar
                </Button>
              </div>
            ) : (
              <Row className="g-2 g-sm-3 g-lg-4">
                {filteredProducts.map((product) => (
                  <Col key={product.id} xs={6} sm={6} md={4} xl={3}>
                    <ProductCard
                      product={product}
                      onInspect={(prod) => setInspectedProduct(prod)}
                    />
                  </Col>
                ))}
              </Row>
            )}
          </Container>
        </section>

        {/* Custom Haveli & Mandir Banner */}
        <section className="py-4">
          <Container>
            <div
              className="rounded-4 p-4 p-lg-5 text-white d-flex flex-column flex-lg-row align-items-lg-center justify-content-between gap-4 shadow"
              style={{
                background: 'linear-gradient(125deg, #5c141e 0%, #7a1f2b 55%, #144e52 100%)'
              }}
            >
              <div>
                <div
                  className="text-uppercase fw-semibold text-warning mb-2"
                  style={{ fontSize: '0.75rem', letterSpacing: '0.12em' }}
                >
                  Bespoke Mandir &amp; Pushtimarg Haveli Seva
                </div>
                <h3 className="font-serif fw-bold mb-2" style={{ fontSize: 'clamp(1.5rem, 3vw, 2.15rem)' }}>
                  Need Custom Swaroop Sizing or Bulk Utsav Sets?
                </h3>
                <p className="mb-0 text-white-50 small" style={{ maxWidth: 640 }}>
                  From miniature Size 0 Bal Gopal to 24-inch Mota Swaroops, our karigars craft
                  matching Vagas, Pagh-Mungat, Bansis, and Moti Malas to your exact mandir
                  measurements.
                </p>
              </div>
              <Button
                variant="light"
                size="lg"
                className="rounded-pill px-4 fw-bold text-maroon flex-shrink-0 w-100 w-lg-auto"
                onClick={() => setCustomSevaOpen(true)}
              >
                Request Custom Tailoring
              </Button>
            </div>
          </Container>
        </section>
      </main>

      <StoreFooter
        onSelectCategory={setSelectedCategory}
        onOpenCustomSeva={() => setCustomSevaOpen(true)}
      />

      <ProductDetailModal
        key={inspectedProduct?.id || 'none'}
        product={inspectedProduct}
        show={Boolean(inspectedProduct)}
        onHide={() => setInspectedProduct(null)}
      />

      <CartDrawer onOpenCheckout={() => setCheckoutOpen(true)} />

      <CheckoutModal show={checkoutOpen} onHide={() => setCheckoutOpen(false)} />

      <WishlistModal
        show={wishlistOpen}
        onHide={() => setWishlistOpen(false)}
        onInspectProduct={(prod) => setInspectedProduct(prod)}
      />

      <CustomSevaModal show={customSevaOpen} onHide={() => setCustomSevaOpen(false)} />
    </div>
  );
}
