import { useEffect, useState } from 'react';
import { Button, Container, Dropdown, Form, InputGroup, Nav, Navbar } from 'react-bootstrap';
import { Link, useNavigate } from 'react-router-dom';
import { Heart, LogOut, Package, Search, ShoppingBag, Sparkles, User, X } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { useAuth } from '../../context/AuthContext';
import AuthModal from './AuthModal';

export default function StoreNavbar({
  searchQuery,
  setSearchQuery,
  selectedCategory,
  onSelectCategory,
  onOpenWishlist,
  onOpenCustomSeva
}) {
  const { settings, cartCount, setCartOpen, wishlist, notify } = useStore();
  const { user, isLoggedIn, logout } = useAuth();
  const navigate = useNavigate();
  const [scrolled, setScrolled] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);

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
    setMenuOpen(false);
    onSelectCategory(val);
    document.getElementById('catalog-section')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSearchChange = (val) => {
    setSearchQuery(val);
    if (val.trim()) {
      document.getElementById('catalog-section')?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleLogout = () => {
    setMenuOpen(false);
    logout();
    notify('Signed out successfully');
  };

  return (
    <header className="sticky-top" style={{ zIndex: 1030 }}>
      <div className="announcement-bar py-1 py-md-2 px-2 px-md-3 text-center">
        <Container>
          <span className="fw-medium d-inline-flex align-items-center justify-content-center gap-2">
            <Sparkles size={13} className="text-warning flex-shrink-0 d-none d-sm-inline" />
            <span className="d-none d-md-inline">{settings.announcementText}</span>
            <span className="d-md-none text-truncate" style={{ fontSize: '0.74rem' }}>
              Free Insured Delivery &bull; Code <strong>SHRINGAR10</strong> for 10% Off
            </span>
          </span>
        </Container>
      </div>

      <Navbar
        expand="lg"
        expanded={menuOpen}
        onToggle={setMenuOpen}
        className={`store-navbar py-2 ${scrolled ? 'scrolled' : ''}`}
      >
        <Container className="d-flex align-items-center justify-content-between">
          <Navbar.Brand
            as={Link}
            to="/"
            onClick={() => onSelectCategory('All')}
            className="d-flex align-items-center gap-1 gap-sm-2 text-decoration-none me-1 me-md-2"
          >
            <div className="brand-crest">श्री</div>
            <span className="brand-wordmark">{settings.storeName}</span>
          </Navbar.Brand>

          {/* Mobile Action Icons + Toggle */}
          <div className="d-flex align-items-center gap-1 d-lg-none flex-shrink-0">
            <button
              type="button"
              className="nav-icon-btn"
              aria-label="Search Shringar"
              onClick={() => {
                setSearchOpen((v) => !v);
                if (!searchOpen) {
                  setTimeout(() => {
                    document.getElementById('mobile-search-strip')?.focus();
                  }, 80);
                }
              }}
            >
              {searchOpen ? <X size={14} /> : <Search size={14} />}
            </button>

            {/* Mobile User Icon */}
            {isLoggedIn ? (
              <button
                type="button"
                className="nav-icon-btn"
                aria-label="My Account"
                onClick={() => navigate('/account')}
                title={user?.name}
              >
                <User size={14} className="text-maroon" />
              </button>
            ) : (
              <button
                type="button"
                className="nav-icon-btn"
                aria-label="Sign In"
                onClick={() => setAuthOpen(true)}
              >
                <User size={14} />
              </button>
            )}

            <button
              type="button"
              className="nav-icon-btn"
              aria-label="Wishlist"
              onClick={onOpenWishlist}
            >
              <Heart size={14} className={wishlist.length ? 'text-maroon' : ''} />
              {wishlist.length > 0 && <span className="nav-badge-dot">{wishlist.length}</span>}
            </button>
            <button
              type="button"
              className="nav-bag-btn"
              aria-label="Shringar Bag"
              onClick={() => setCartOpen(true)}
            >
              <ShoppingBag size={13} />
              <span className="d-none d-sm-inline">Bag</span>
              {cartCount > 0 && <span>({cartCount})</span>}
            </button>
            <Navbar.Toggle aria-controls="store-main-nav" className="border-0 shadow-none p-1 ms-0" />
          </div>

          <Navbar.Collapse id="store-main-nav" className="mt-2 mt-lg-0">
            {/* Mobile In-Menu Search Box */}
            <div className="d-lg-none pt-2 pb-3 px-1 border-bottom">
              <InputGroup size="sm" className="rounded-pill overflow-hidden border bg-white shadow-sm">
                <InputGroup.Text className="bg-white border-0 ps-3 pe-1">
                  <Search size={14} className="text-muted-umber" />
                </InputGroup.Text>
                <Form.Control
                  type="text"
                  placeholder="Search Vagas, Mungats, Bansis, Malas, Toys..."
                  value={searchQuery}
                  onChange={(e) => handleSearchChange(e.target.value)}
                  className="border-0 shadow-none bg-white py-2"
                />
                {searchQuery && (
                  <Button
                    variant="white"
                    className="border-0 px-2 text-muted"
                    onClick={() => setSearchQuery('')}
                    aria-label="Clear search"
                  >
                    <X size={14} />
                  </Button>
                )}
              </InputGroup>
            </div>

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
                onClick={() => {
                  setMenuOpen(false);
                  onOpenCustomSeva();
                }}
                className="nav-link-modern text-maroon fw-semibold"
              >
                Custom Seva
              </Nav.Link>
              <div className="d-lg-none mt-2 pt-2 border-top d-flex flex-wrap gap-2">
                {isLoggedIn ? (
                  <>
                    <Button
                      size="sm"
                      variant="outline-dark"
                      className="rounded-pill px-3"
                      onClick={() => {
                        setMenuOpen(false);
                        navigate('/account?tab=profile');
                      }}
                    >
                      My Profile ({user?.name?.split(' ')[0]})
                    </Button>
                    <Button
                      size="sm"
                      variant="outline-dark"
                      className="rounded-pill px-3"
                      onClick={() => {
                        setMenuOpen(false);
                        navigate('/account?tab=orders');
                      }}
                    >
                      My Orders
                    </Button>
                    <Button
                      size="sm"
                      variant="outline-danger"
                      className="rounded-pill px-3"
                      onClick={handleLogout}
                    >
                      Sign Out
                    </Button>
                  </>
                ) : (
                  <Button
                    size="sm"
                    className="btn-shringar px-3 py-1"
                    onClick={() => {
                      setMenuOpen(false);
                      setAuthOpen(true);
                    }}
                  >
                    Sign In / Register
                  </Button>
                )}
              </div>
            </Nav>

            <div className="d-none d-lg-flex align-items-center gap-2 ms-2">
              {/* Integrated Desktop Navbar Search Box */}
              <div className="nav-search-bar">
                <Search size={14} className="text-muted-umber me-2 flex-shrink-0" />
                <input
                  type="text"
                  className="nav-search-field"
                  placeholder="Search Shringar..."
                  value={searchQuery}
                  onChange={(e) => handleSearchChange(e.target.value)}
                />
                {searchQuery && (
                  <button
                    type="button"
                    className="nav-search-clear-btn"
                    onClick={() => setSearchQuery('')}
                    aria-label="Clear search"
                  >
                    <X size={14} />
                  </button>
                )}
              </div>

              {/* Desktop User / Auth */}
              {isLoggedIn ? (
                <Dropdown align="end">
                  <Dropdown.Toggle
                    as="button"
                    className="nav-icon-btn border-0 p-0 dropdown-toggle-no-caret d-flex align-items-center justify-content-center"
                    title={user?.name}
                    id="user-dropdown"
                    style={{ cursor: 'pointer' }}
                  >
                    <div
                      className="rounded-circle d-flex align-items-center justify-content-center"
                      style={{
                        width: 34,
                        height: 34,
                        background: 'linear-gradient(135deg, #7a1f2b, #c49a45)',
                        color: '#fff',
                        fontWeight: 700,
                        fontSize: '0.85rem'
                      }}
                    >
                      {user?.name?.charAt(0).toUpperCase() || 'U'}
                    </div>
                  </Dropdown.Toggle>
                  <Dropdown.Menu className="shadow-lg border-0 rounded-3 py-2" style={{ minWidth: 210 }}>
                    <div className="px-3 py-2 border-bottom">
                      <div className="fw-bold small">{user?.name}</div>
                      <div className="text-muted-umber" style={{ fontSize: '0.74rem' }}>{user?.email}</div>
                    </div>
                    <Dropdown.Item
                      onClick={() => navigate('/account?tab=profile')}
                      className="d-flex align-items-center gap-2 py-2 small"
                    >
                      <User size={15} /> My Profile
                    </Dropdown.Item>
                    <Dropdown.Item
                      onClick={() => navigate('/account?tab=orders')}
                      className="d-flex align-items-center gap-2 py-2 small"
                    >
                      <Package size={15} /> My Orders
                    </Dropdown.Item>
                    <Dropdown.Divider />
                    <Dropdown.Item
                      onClick={handleLogout}
                      className="d-flex align-items-center gap-2 py-2 small text-danger"
                    >
                      <LogOut size={15} /> Sign Out
                    </Dropdown.Item>
                  </Dropdown.Menu>
                </Dropdown>
              ) : (
                <button
                  type="button"
                  className="nav-icon-btn"
                  title="Sign In / Register"
                  aria-label="Sign In"
                  onClick={() => setAuthOpen(true)}
                >
                  <User size={16} />
                </button>
              )}

              <button
                type="button"
                className="nav-icon-btn"
                title="Saved Shringar"
                aria-label="Saved Shringar"
                onClick={onOpenWishlist}
              >
                <Heart size={16} className={wishlist.length ? 'text-maroon' : ''} />
                {wishlist.length > 0 && <span className="nav-badge-dot">{wishlist.length}</span>}
              </button>

              <button
                type="button"
                className="nav-bag-btn"
                onClick={() => setCartOpen(true)}
              >
                <ShoppingBag size={15} />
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
                <Search size={15} className="text-muted-umber" />
              </InputGroup.Text>
              <Form.Control
                id="mobile-search-strip"
                type="text"
                placeholder="Search Thakorji Vagas, Mungats, Bansis, Moti Malas, Toys..."
                value={searchQuery}
                onChange={(e) => handleSearchChange(e.target.value)}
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
                aria-label="Close search"
              >
                <X size={15} />
              </Button>
            </InputGroup>
          </Container>
        </div>
      )}

      <AuthModal
        show={authOpen}
        onHide={() => setAuthOpen(false)}
        onSuccess={() => notify('Welcome to Shree Shringar! 🙏')}
      />
    </header>
  );
}
