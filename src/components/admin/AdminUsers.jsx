import { useEffect, useMemo, useState } from 'react';
import { Badge, Button, Card, Col, Form, InputGroup, Modal, Row, Spinner, Table } from 'react-bootstrap';
import { Eye, IndianRupee, Mail, MapPin, Search, ShoppingBag, Users, X } from 'lucide-react';
import { useAdminAuth } from '../../context/AdminAuthContext';
import { formatINR } from '../../utils/formatters';

const STATUS_CLASSES = {
  Pending: 'status-pending',
  Crafting: 'status-crafting',
  Packed: 'status-packed',
  Shipped: 'status-shipped',
  Delivered: 'status-delivered',
  Cancelled: 'status-cancelled'
};

export default function AdminUsers() {
  const { adminToken } = useAdminAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedUser, setSelectedUser] = useState(null);
  const [userOrders, setUserOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(false);

  useEffect(() => {
    if (!adminToken) return;
    let active = true;
    fetch('/api/users', {
      cache: 'no-store',
      headers: { Authorization: `Bearer ${adminToken}` }
    })
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => {
        if (active) setUsers(Array.isArray(data) ? data : []);
      })
      .catch(() => {
        if (active) setUsers([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [adminToken]);

  const viewUserOrders = async (u) => {
    setSelectedUser(u);
    setOrdersLoading(true);
    try {
      const res = await fetch('/api/orders', {
        cache: 'no-store',
        headers: { Authorization: `Bearer ${adminToken}` }
      });
      const all = res.ok ? await res.json() : [];
      const uid = String(u.id || u._id);
      const filtered = (Array.isArray(all) ? all : []).filter(
        (o) => o.userId && String(o.userId) === uid
      );
      setUserOrders(filtered);
    } catch {
      setUserOrders([]);
    } finally {
      setOrdersLoading(false);
    }
  };

  const filteredUsers = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return users;
    return users.filter(
      (u) =>
        (u.name || '').toLowerCase().includes(q) ||
        (u.email || '').toLowerCase().includes(q) ||
        (u.phone || '').toLowerCase().includes(q) ||
        (u.city || '').toLowerCase().includes(q)
    );
  }, [users, search]);

  const totalOrdersFromUsers = users.reduce((sum, u) => sum + (u.ordersCount || 0), 0);
  const totalRevenueFromUsers = users.reduce((sum, u) => sum + (u.totalSpent || 0), 0);

  if (loading) {
    return (
      <div className="text-center py-5">
        <Spinner variant="danger" />
        <div className="text-muted-umber small mt-2">Loading registered users...</div>
      </div>
    );
  }

  return (
    <>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
        <div>
          <h4 className="font-serif fw-bold mb-1">Registered Users ({users.length})</h4>
          <p className="text-muted-umber small mb-0">
            All customers registered on the storefront and their order history
          </p>
        </div>
        <div style={{ minWidth: 220, maxWidth: 320 }} className="flex-grow-1 flex-sm-grow-0">
          <InputGroup size="sm" className="rounded-pill overflow-hidden border bg-white">
            <InputGroup.Text className="bg-white border-0 ps-3">
              <Search size={14} className="text-muted-umber" />
            </InputGroup.Text>
            <Form.Control
              placeholder="Search name, email, phone..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="border-0 shadow-none"
            />
            {search && (
              <Button
                variant="white"
                className="border-0 px-2 text-muted"
                onClick={() => setSearch('')}
              >
                <X size={14} />
              </Button>
            )}
          </InputGroup>
        </div>
      </div>

      <Row className="g-3 mb-4">
        <Col sm={6} md={3}>
          <div className="admin-kpi-card">
            <div className="d-flex align-items-center gap-2 mb-2">
              <div className="rounded-3 p-2 bg-maroon-soft">
                <Users size={18} className="text-maroon" />
              </div>
            </div>
            <div className="fs-3 fw-bold">{users.length}</div>
            <div className="small text-muted-umber">Registered Users</div>
          </div>
        </Col>
        <Col sm={6} md={3}>
          <div className="admin-kpi-card">
            <div className="d-flex align-items-center gap-2 mb-2">
              <div className="rounded-3 p-2" style={{ background: 'rgba(20, 78, 82, 0.1)' }}>
                <ShoppingBag size={18} className="text-teal" />
              </div>
            </div>
            <div className="fs-3 fw-bold">{totalOrdersFromUsers}</div>
            <div className="small text-muted-umber">Orders by Members</div>
          </div>
        </Col>
        <Col sm={6} md={3}>
          <div className="admin-kpi-card">
            <div className="d-flex align-items-center gap-2 mb-2">
              <div className="rounded-3 p-2" style={{ background: 'rgba(196, 154, 69, 0.14)' }}>
                <IndianRupee size={18} className="text-gold" />
              </div>
            </div>
            <div className="fs-3 fw-bold">{formatINR(totalRevenueFromUsers)}</div>
            <div className="small text-muted-umber">Member Order Value</div>
          </div>
        </Col>
        <Col sm={6} md={3}>
          <div className="admin-kpi-card">
            <div className="d-flex align-items-center gap-2 mb-2">
              <div className="rounded-3 p-2 bg-success-subtle">
                <Mail size={18} className="text-success" />
              </div>
            </div>
            <div className="fs-3 fw-bold">
              {
                users.filter((u) => {
                  const d = new Date(u.createdAt);
                  const now = new Date();
                  return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
                }).length
              }
            </div>
            <div className="small text-muted-umber">New This Month</div>
          </div>
        </Col>
      </Row>

      <Card className="admin-panel-card overflow-hidden">
        {filteredUsers.length === 0 ? (
          <div className="text-center py-5 text-muted-umber small">
            {users.length === 0
              ? 'No registered customers yet. When customers register on the storefront, they will appear here.'
              : 'No registered users match your search.'}
          </div>
        ) : (
          <div className="table-responsive">
            <Table hover className="admin-table align-middle mb-0">
              <thead>
                <tr>
                  <th className="text-nowrap">Customer</th>
                  <th className="text-nowrap">Email</th>
                  <th className="text-nowrap">Phone</th>
                  <th className="text-nowrap">City</th>
                  <th className="text-nowrap">Orders</th>
                  <th className="text-nowrap">Total Spent</th>
                  <th className="text-nowrap">Registered</th>
                  <th className="text-nowrap">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map((u) => (
                  <tr key={u.id || u._id}>
                    <td>
                      <div className="d-flex align-items-center gap-2">
                        <div
                          className="rounded-circle d-flex align-items-center justify-content-center flex-shrink-0"
                          style={{
                            width: 36,
                            height: 36,
                            background: 'linear-gradient(135deg, #7a1f2b, #c49a45)',
                            color: '#fff',
                            fontWeight: 700,
                            fontSize: '0.9rem'
                          }}
                        >
                          {u.name?.charAt(0).toUpperCase() || '?'}
                        </div>
                        <span className="fw-semibold small text-nowrap">{u.name}</span>
                      </div>
                    </td>
                    <td className="small">{u.email}</td>
                    <td className="small text-nowrap">{u.phone || '—'}</td>
                    <td className="small">
                      {u.city ? (
                        <span className="d-inline-flex align-items-center gap-1">
                          <MapPin size={12} className="text-muted" />
                          {u.city}
                        </span>
                      ) : (
                        '—'
                      )}
                    </td>
                    <td>
                      <Badge
                        bg={u.ordersCount > 0 ? 'dark' : 'light'}
                        text={u.ordersCount > 0 ? undefined : 'dark'}
                        className="rounded-pill border"
                      >
                        {u.ordersCount || 0} {u.ordersCount === 1 ? 'order' : 'orders'}
                      </Badge>
                    </td>
                    <td className="fw-bold text-maroon small text-nowrap">
                      {formatINR(u.totalSpent || 0)}
                    </td>
                    <td className="small text-nowrap">
                      {new Date(u.createdAt).toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric'
                      })}
                    </td>
                    <td>
                      <Button
                        size="sm"
                        variant="outline-dark"
                        className="rounded-pill px-3 d-inline-flex align-items-center gap-1 text-nowrap"
                        onClick={() => viewUserOrders(u)}
                      >
                        <Eye size={13} /> View Orders
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </div>
        )}
      </Card>

      <Modal show={!!selectedUser} onHide={() => setSelectedUser(null)} size="lg" centered scrollable>
        <Modal.Header closeButton className="bg-ivory border-bottom px-4 py-3">
          <Modal.Title className="font-serif fw-bold fs-4">
            {selectedUser?.name}&apos;s Orders &amp; Details
          </Modal.Title>
        </Modal.Header>
        <Modal.Body className="p-4">
          {selectedUser && (
            <div className="p-3 bg-sand rounded-3 border mb-4 small d-flex flex-wrap justify-content-between gap-2">
              <div>
                <strong>Email:</strong> {selectedUser.email}
                {selectedUser.phone && (
                  <>
                    {' '}• <strong>Phone:</strong> {selectedUser.phone}
                  </>
                )}
              </div>
              <div>
                <strong>Address:</strong>{' '}
                {selectedUser.address || selectedUser.city || 'Not saved yet'}
              </div>
            </div>
          )}

          {ordersLoading ? (
            <div className="text-center py-4">
              <Spinner variant="danger" />
            </div>
          ) : userOrders.length === 0 ? (
            <div className="text-center py-4">
              <ShoppingBag size={40} className="text-muted mb-3" />
              <h6 className="fw-bold">No orders from this user yet</h6>
            </div>
          ) : (
            <div className="table-responsive">
              <Table className="admin-table align-middle mb-0">
                <thead>
                  <tr>
                    <th className="text-nowrap">Order #</th>
                    <th className="text-nowrap">Date</th>
                    <th className="text-nowrap">Items</th>
                    <th className="text-nowrap">Payment</th>
                    <th className="text-nowrap">Total</th>
                    <th className="text-nowrap">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {userOrders.map((o) => (
                    <tr key={o.id || o._id}>
                      <td className="fw-semibold small text-nowrap">{o.orderNumber || o.id}</td>
                      <td className="small text-nowrap">
                        {o.date ||
                          new Date(o.createdAt).toLocaleDateString('en-IN', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric'
                          })}
                      </td>
                      <td className="small">
                        {(o.items || []).map((item, i) => (
                          <div key={`${item.name}-${i}`} className="text-truncate" style={{ maxWidth: 220 }}>
                            {item.name} ({item.size}) × {item.qty}
                          </div>
                        ))}
                      </td>
                      <td className="small text-nowrap">{o.paymentMethod}</td>
                      <td className="fw-bold text-maroon small text-nowrap">{formatINR(o.total)}</td>
                      <td>
                        <span className={`status-chip ${STATUS_CLASSES[o.status] || ''}`}>
                          {o.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </div>
          )}
        </Modal.Body>
      </Modal>
    </>
  );
}
