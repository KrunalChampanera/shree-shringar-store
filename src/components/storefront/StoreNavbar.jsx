import { useEffect, useState } from 'react';
import { Button, Container, Form, InputGroup, Nav, Navbar } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { Heart, Search, ShoppingBag, Sparkles, X } from 'lucide-react';
import { useStore } from '../../context/StoreContext';

export default function StoreNavbar({
  searchQuery,
  setSearchQuery,
  selectedCategory,
  onSelectCategory,
  onOpenWishlist,
  onOpenCustomSeva
}) {
  const { settings, cartCount, setCartOpen, wishlist } = useStore();
  const [scrolled, setScrolled] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const navCategories = [
    { label: 'All Shringar', value: 'All' },
    { label: 'Vagas', value: 'Vagas & Vastra' },
    { label: 'Mungat', value: 'Mungat & Pagh' },
    { label: 'Bansi', value: 'Bansi' },
    { label: 'Malas', value: 'Malas & Kantha' },
    { label: 'Toys', value: 'Toys & Khel' },
    { label: 'Sets', value: 'Complete Shringar' }
  ];

  const handleCatClick = (val) => {
    onSelectCategory(val);
    document.getElementById('catalog-section')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <header className="sticky-top" style={{ zIndex: 1030 }}>
      <div className="announcement-bar py-2 px-3 text-center">
        <Container>
          <span className="fw-medium d-inline-flex align-items-center justify-content-center gap-2">
            <Sparkles size={13} className="text-warning flex-shrink-0 d-none d-sm-inline" />
            <span>{settings.announcementText}</span>
          </span>
        </Container>
      </div>

      <Navbar expand="lg" className={`store-navbar py-2 ${scrolled ? 'scrolled' : ''}`}>
        <Container className="d-flex align-items-center justify-content-between">
          <Navbar.Brand
            as={Link}
            to="/"
            onClick={() => onSelectCategory('All')}
            className="d-flex align-items-center gap-2 text-decoration-none me-2"
          >
            <div className="brand-crest">श्री</div>
            <span className="brand-wordmark">{settings.storeName}</span>
          </Navbar.Brand>

          {/* Mobile Action Icons + Toggle */}
          <div className="d-flex align-items-center gap-2 d-lg-none">
            <button
              type="button"
              className="nav-icon-btn"
              aria-label="Search"
              onClick={() => setSearchOpen((v) => !v)}
            >
              <Search size={17} />
            </button>
            <button
              type="button"
              className="nav-icon-btn"
              aria-label="Wishlist"
              onClick={onOpenWishlist}
            >
              <Heart size={17} />
              {wishlist.length > 0 && <span className="nav-badge-dot">{wishlist.length}</span>}
            </button>
            <button
              type="button"
              className="nav-bag-btn"
              aria-label="Shringar Bag"
              onClick={() => setCartOpen(true)}
            >
              <ShoppingBag size={16} />
              {cartCount > 0 && <span>{cartCount}</span>}
            </button>
            <Navbar.Toggle aria-controls="store-main-nav" className="border-0 shadow-none p-1" />
          </div>

          <Navbar.Collapse id="store-main-nav">
            <Nav className="mx-auto my-2 my-lg-0 gap-lg-1 align-items-lg-center">
              {navCategories.map((c) => (
                <Nav.Link
                  key={c.value}
                  onClick={() => handleCatClick(c.value)}
                  className={`nav-link-modern ${selectedCategory === c.value ? 'active' : ''}`}
                >
                  {c.label}
                </Nav.Link>
              ))}
              <Nav.Link
                onClick={onOpenCustomSeva}
                className="nav-link-modern text-maroon fw-semibold"
              >
                Custom Seva
              </Nav.Link>
            </Nav>

            <div className="d-none d-lg-flex align-items-center gap-2 ms-2">
              <button
                type="button"
                className="nav-icon-btn"
                title="Search Shringar"
                aria-label="Search Shringar"
                onClick={() => setSearchOpen((v) => !v)}
              >
                {searchOpen ? <X size={17} /> : <Search size={17} />}
              </button>

              <button
                type="button"
                className="nav-icon-btn"
                title="Saved Shringar"
                aria-label="Saved Shringar"
                onClick={onOpenWishlist}
              >
                <Heart size={17} className={wishlist.length ? 'text-maroon' : ''} />
                {wishlist.length > 0 && <span className="nav-badge-dot">{wishlist.length}</span>}
              </button>

              <button
                type="button"
                className="nav-bag-btn"
                onClick={() => setCartOpen(true)}
              >
                <ShoppingBag size={16} />
                <span>Bag</span>
                {cartCount > 0 && (
                  <span className="badge rounded-pill bg-white text-dark ms-1">{cartCount}</span>
                )}
              </button>
            </div>
          </Navbar.Collapse>
        </Container>
      </Navbar>

      {searchOpen && (
        <div className="bg-white border-bottom py-2 shadow-sm">
          <Container>
            <InputGroup>
              <InputGroup.Text className="bg-ivory border-end-0 rounded-start-pill ps-3">
                <Search size={16} className="text-muted-umber" />
              </InputGroup.Text>
              <Form.Control
                type="search"
                placeholder="Search Thakorji Vagas, Mungats, Bansis, Moti Malas, Nathdwara..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="border-start-0 border-end-0 shadow-none bg-ivory"
                autoFocus
              />
              <Button
                variant="light"
                className="border border-start-0 rounded-end-pill px-3"
                onClick={() => {
                  setSearchQuery('');
                  setSearchOpen(false);
                }}
              >
                <X size={16} />
              </Button>
            </InputGroup>
          </Container>
        </div>
      )}
    </header>
  );
}
