import { useEffect, useState } from 'react';
import { Badge, Button, Container, Offcanvas, Spinner } from 'react-bootstrap';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  ExternalLink,
  FolderKanban,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquareHeart,
  Package,
  RefreshCw,
  Settings,
  ShieldCheck,
  ShoppingCart,
  Users
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { useAdminAuth } from '../context/AdminAuthContext';
import AdminOverview from '../components/admin/AdminOverview';
import AdminProducts from '../components/admin/AdminProducts';
import AdminOrders from '../components/admin/AdminOrders';
import { AdminCategories, AdminInquiries } from '../components/admin/AdminCategoriesInquiries';
import AdminSettings from '../components/admin/AdminSettings';
import AdminUsers from '../components/admin/AdminUsers';

const NAV_ITEMS = [
  { id: 'overview', label: 'Dashboard Overview', icon: LayoutDashboard },
  { id: 'products', label: 'Vagas & Inventory', icon: Package },
  { id: 'orders', label: 'Customer Orders', icon: ShoppingCart },
  { id: 'users', label: 'Registered Users', icon: Users },
  { id: 'categories', label: 'Categories', icon: FolderKanban },
  { id: 'inquiries', label: 'Custom Seva Inquiries', icon: MessageSquareHeart },
  { id: 'settings', label: 'Store Settings', icon: Settings }
];

const VALID_TABS = new Set(NAV_ITEMS.map((i) => i.id));

export default function AdminPage() {
  const { settings, orders, inquiries, dbError, refreshAdminData, clearAdminData, notify } = useStore();
  const { admin, adminToken, adminLogout } = useAdminAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const pathSeg = location.pathname.replace(/^\/admin\/?/, '').split('/')[0] || 'overview';
  const activeTab = VALID_TABS.has(pathSeg) ? pathSeg : 'overview';

  const [mobileMenu, setMobileMenu] = useState(false);
  const [syncing, setSyncing] = useState(false);

  useEffect(() => {
    if (!adminToken) return;
    refreshAdminData(adminToken).catch(() => {});
  }, [adminToken, refreshAdminData]);

  const setActiveTab = (tabId) => {
    const dest = tabId === 'overview' ? '/admin' : `/admin/${tabId}`;
    navigate(dest);
  };

  const handleLogout = () => {
    adminLogout();
    clearAdminData();
    notify('Logged out of Admin Console');
    navigate('/admin/login', { replace: true });
  };

  const pendingOrdersCount = orders.filter((o) => o.status === 'Pending').length;
  const newInquiriesCount = inquiries.filter((i) => i.status === 'New').length;

  const handleSync = async () => {
    try {
      setSyncing(true);
      await refreshAdminData(adminToken);
      notify('Synced latest data from MongoDB');
    } catch {
      notify('Session expired — please sign in again', 'warning');
      handleLogout();
    } finally {
      setSyncing(false);
    }
  };

  const renderSidebarContent = () => (
    <div className="d-flex flex-column h-100 p-3">
      <div className="d-flex align-items-center gap-2 px-2 pb-3 mb-3 border-bottom border-secondary border-opacity-25">
        <div className="brand-crest">श्री</div>
        <div className="min-w-0">
          <div className="font-serif fw-bold fs-5 text-white lh-1 text-truncate">{settings.storeName}</div>
          <div className="text-secondary d-flex align-items-center gap-1 mt-1" style={{ fontSize: '0.72rem' }}>
            <ShieldCheck size={12} className="text-warning flex-shrink-0" />
            <span className="text-truncate">Admin: {admin?.username || 'krunal'}</span>
          </div>
        </div>
      </div>

      <div className="d-flex flex-column gap-1 flex-grow-1">
        {NAV_ITEMS.map((item) => {
          const IconComp = item.icon;
          const badge =
            item.id === 'orders' && pendingOrdersCount > 0
              ? pendingOrdersCount
              : item.id === 'inquiries' && newInquiriesCount > 0
              ? newInquiriesCount
              : null;
          return (
            <button
              key={item.id}
              type="button"
              className={`admin-nav-item ${activeTab === item.id ? 'active' : ''}`}
              onClick={() => {
                setActiveTab(item.id);
                setMobileMenu(false);
              }}
            >
              <IconComp size={18} />
              <span className="flex-grow-1">{item.label}</span>
              {badge && (
                <Badge bg="warning" text="dark" pill>
                  {badge}
                </Badge>
              )}
            </button>
          );
        })}
      </div>

      <div className="pt-3 border-top border-secondary border-opacity-25 d-flex flex-column gap-2">
        <Link
          to="/"
          className="btn btn-outline-light btn-sm w-100 rounded-pill d-flex align-items-center justify-content-center gap-2 py-2"
        >
          <ExternalLink size={15} />
          <span>Open Customer Storefront</span>
        </Link>
        <Button
          variant="danger"
          size="sm"
          className="w-100 rounded-pill d-flex align-items-center justify-content-center gap-2 py-2"
          onClick={handleLogout}
        >
          <LogOut size={15} />
          <span>Logout Admin</span>
        </Button>
      </div>
    </div>
  );

  const activeTitle = NAV_ITEMS.find((i) => i.id === activeTab)?.label || 'Admin';

  return (
    <div className="admin-shell d-flex">
      <aside className="admin-sidebar d-none d-lg-block">{renderSidebarContent()}</aside>

      <Offcanvas
        show={mobileMenu}
        onHide={() => setMobileMenu(false)}
        className="bg-dark text-white"
        style={{ width: 270 }}
      >
        <Offcanvas.Header closeButton closeVariant="white" className="pb-0" />
        <Offcanvas.Body className="p-0">{renderSidebarContent()}</Offcanvas.Body>
      </Offcanvas>

      <div className="flex-grow-1 min-w-0 d-flex flex-column">
        <header className="bg-white border-bottom px-2 px-sm-3 px-md-4 py-2 py-md-3 d-flex align-items-center justify-content-between sticky-top gap-2 flex-wrap">
          <div className="d-flex align-items-center gap-2 gap-sm-3 min-w-0">
            <Button
              variant="light"
              size="sm"
              className="d-lg-none border rounded-3 p-1 p-sm-2 flex-shrink-0"
              onClick={() => setMobileMenu(true)}
              aria-label="Open navigation menu"
            >
              <Menu size={18} />
            </Button>
            <div className="min-w-0">
              <h4 className="font-serif fw-bold mb-0 fs-5 fs-md-3 text-truncate">{activeTitle}</h4>
              <div className="text-muted-umber small d-none d-sm-block text-truncate">
                Manage Thakorji Vagas, Mungats, Bansis, Malas &amp; Orders
              </div>
            </div>
          </div>

          <div className="d-flex align-items-center gap-1 gap-sm-2 flex-shrink-0">
            <span
              className={`badge rounded-pill px-2 py-1 px-sm-3 py-sm-2 d-inline-flex align-items-center gap-1 ${
                dbError ? 'bg-danger-subtle text-danger' : 'bg-success-subtle text-success'
              }`}
              style={{ fontSize: '0.74rem' }}
            >
              <span
                className="rounded-circle d-inline-block flex-shrink-0"
                style={{
                  width: 7,
                  height: 7,
                  backgroundColor: dbError ? '#dc3545' : '#198754'
                }}
              />
              <span className="d-none d-sm-inline">{dbError ? 'DB Error' : 'MongoDB Connected'}</span>
              <span className="d-sm-none">{dbError ? 'DB' : 'MongoDB'}</span>
            </span>

            <Button
              variant="light"
              size="sm"
              disabled={syncing}
              onClick={handleSync}
              className="border rounded-pill px-2 py-1 px-sm-3 py-sm-2 d-inline-flex align-items-center gap-1"
              title="Refresh live MongoDB data"
            >
              {syncing ? <Spinner size="sm" /> : <RefreshCw size={13} />}
              <span className="d-none d-md-inline">Sync DB</span>
            </Button>

            <Link
              to="/"
              className="btn btn-sm btn-shringar-outline d-none d-sm-inline-flex align-items-center gap-1 px-2 py-1 px-sm-3 py-sm-2 text-nowrap"
              style={{ fontSize: '0.8rem' }}
            >
              <ExternalLink size={13} />
              <span>Storefront</span>
            </Link>

            <Button
              variant="outline-danger"
              size="sm"
              onClick={handleLogout}
              className="rounded-pill px-2 py-1 px-sm-3 py-sm-2 d-inline-flex align-items-center gap-1 text-nowrap"
              title="Sign out of Admin Console"
              style={{ fontSize: '0.8rem' }}
            >
              <LogOut size={13} />
              <span>Logout</span>
            </Button>
          </div>
        </header>

        <Container fluid className="p-3 p-md-4 flex-grow-1">
          {dbError && (
            <div className="alert alert-danger rounded-4 mb-4 small d-flex align-items-center justify-content-between gap-3">
              <div>
                <strong>MongoDB API Error:</strong> {dbError}
              </div>
              <Button size="sm" variant="danger" className="rounded-pill px-3" onClick={handleSync}>
                Retry Connection
              </Button>
            </div>
          )}
          {activeTab === 'overview' && <AdminOverview onNavigate={setActiveTab} />}
          {activeTab === 'products' && <AdminProducts />}
          {activeTab === 'orders' && <AdminOrders />}
          {activeTab === 'users' && <AdminUsers />}
          {activeTab === 'categories' && <AdminCategories />}
          {activeTab === 'inquiries' && <AdminInquiries />}
          {activeTab === 'settings' && (
            <AdminSettings key={settings._id || settings.updatedAt || 'default'} />
          )}
        </Container>
      </div>
    </div>
  );
}
