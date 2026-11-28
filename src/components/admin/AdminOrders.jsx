import { useMemo, useState } from 'react';
import { Button, Col, Form, InputGroup, Modal, Row, Spinner, Table } from 'react-bootstrap';
import { Eye, Search, Trash2 } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { formatINR, getStatusBadgeClass } from '../../utils/formatters';

const ORDER_STATUSES = ['All', 'Pending', 'Crafting', 'Packed', 'Shipped', 'Delivered', 'Cancelled'];

export default function AdminOrders() {
  const { orders, updateOrderStatus, deleteOrder } = useStore();
  const [statusFilter, setStatusFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [inspectingId, setInspectingId] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [busyId, setBusyId] = useState(null);

  const inspecting = useMemo(
    () => orders.find((o) => o.id === inspectingId) || null,
    [orders, inspectingId]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((o) => {
      const statusOk = statusFilter === 'All' || o.status === statusFilter;
      const qOk =
        !q ||
        o.id.toLowerCase().includes(q) ||
        o.customerName.toLowerCase().includes(q) ||
        o.city.toLowerCase().includes(q);
      return statusOk && qOk;
    });
  }, [orders, statusFilter, search]);

  const handleStatusChange = async (orderId, status) => {
    try {
      setBusyId(orderId);
      await updateOrderStatus(orderId, status);
    } finally {
      setBusyId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!confirmDelete) return;
    try {
      setBusyId(confirmDelete.id);
      await deleteOrder(confirmDelete.id);
      if (inspectingId === confirmDelete.id) setInspectingId(null);
      setConfirmDelete(null);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="admin-panel-card p-3 p-md-4">
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 mb-4">
        <div>
          <h5 className="fw-bold mb-1">Customer Orders ({orders.length})</h5>
          <div className="text-muted-umber small">
            Live orders from MongoDB — update fulfillment status or remove test orders
          </div>
        </div>
        <InputGroup size="sm" style={{ maxWidth: 280 }}>
          <InputGroup.Text className="bg-white">
            <Search size={14} className="text-muted" />
          </InputGroup.Text>
          <Form.Control
            placeholder="Search order ID, devotee, city..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </InputGroup>
      </div>

      <div className="d-flex flex-wrap gap-2 mb-3">
        {ORDER_STATUSES.map((st) => {
          const count = st === 'All' ? orders.length : orders.filter((o) => o.status === st).length;
          return (
            <button
              key={st}
              type="button"
              className={`filter-pill ${statusFilter === st ? 'active' : ''}`}
              onClick={() => setStatusFilter(st)}
            >
              {st} ({count})
            </button>
          );
        })}
      </div>

      {orders.length === 0 ? (
        <div className="text-center py-5 bg-light rounded-4 border text-muted-umber small">
          No customer orders in MongoDB yet. Place an order on the Storefront to see it appear here.
        </div>
      ) : (
        <div className="table-responsive">
          <Table hover className="admin-table mb-0 small">
            <thead>
              <tr>
                <th className="text-nowrap">Order ID</th>
                <th className="text-nowrap">Date</th>
                <th>Customer</th>
                <th>Items</th>
                <th className="text-nowrap">Total</th>
                <th className="text-nowrap">Fulfillment Status</th>
                <th className="text-end text-nowrap">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-4 text-muted-umber">
                    No orders found for this filter.
                  </td>
                </tr>
              ) : (
                filtered.map((ord) => (
                  <tr key={ord.id}>
                    <td className="fw-bold text-nowrap">{ord.id}</td>
                    <td className="text-muted-umber text-nowrap">{ord.date}</td>
                    <td>
                      <div className="fw-semibold">{ord.customerName}</div>
                      <div className="text-muted-umber" style={{ fontSize: '0.74rem' }}>
                        {ord.city} • {ord.phone}
                      </div>
                    </td>
                    <td>
                      <div>{ord.items.reduce((s, i) => s + i.qty, 0)} pieces</div>
                      <div
                        className="text-muted-umber text-truncate"
                        style={{ maxWidth: 160, fontSize: '0.74rem' }}
                      >
                        {ord.items.map((i) => i.name).join(', ')}
                      </div>
                    </td>
                    <td className="fw-bold text-maroon text-nowrap">{formatINR(ord.total)}</td>
                    <td style={{ minWidth: 145 }}>
                      <Form.Select
                        size="sm"
                        disabled={busyId === ord.id}
                        value={ord.status}
                        onChange={(e) => handleStatusChange(ord.id, e.target.value)}
                        className="select-pill fw-semibold"
                      >
                        {ORDER_STATUSES.filter((s) => s !== 'All').map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </Form.Select>
                    </td>
                    <td className="text-end text-nowrap">
                      <div className="d-inline-flex gap-1">
                        <Button
                          size="sm"
                          variant="light"
                          className="border rounded-pill px-3 d-inline-flex align-items-center gap-1"
                          onClick={() => setInspectingId(ord.id)}
                        >
                          <Eye size={14} />
                          <span>View</span>
                        </Button>
                        <Button
                          size="sm"
                          variant="light"
                          disabled={busyId === ord.id}
                          className="border rounded-pill px-3 text-danger"
                          onClick={() => setConfirmDelete(ord)}
                          title="Delete order"
                          aria-label={`Delete order ${ord.id}`}
                        >
                          <Trash2 size={14} />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </Table>
        </div>
      )}

      {/* Inspect Order Modal */}
      <Modal show={Boolean(inspecting)} onHide={() => setInspectingId(null)} size="lg" centered>
        {inspecting && (
          <>
            <Modal.Header closeButton className="bg-ivory border-bottom">
              <Modal.Title className="font-serif fw-bold fs-3 d-flex align-items-center gap-3">
                <span>Order {inspecting.id}</span>
                <span className={getStatusBadgeClass(inspecting.status)}>{inspecting.status}</span>
              </Modal.Title>
            </Modal.Header>
            <Modal.Body className="p-4">
              <Row className="g-4 mb-4">
                <Col sm={6}>
                  <div className="p-3 rounded-3 bg-light border h-100 small">
                    <div
                      className="text-uppercase fw-bold text-muted-umber mb-2"
                      style={{ fontSize: '0.72rem' }}
                    >
                      Devotee &amp; Shipping Address
                    </div>
                    <div className="fw-bold fs-6">{inspecting.customerName}</div>
                    <div>{inspecting.phone}</div>
                    {inspecting.email && <div>{inspecting.email}</div>}
                    <div className="mt-2 text-muted-umber">{inspecting.address}</div>
                  </div>
                </Col>
                <Col sm={6}>
                  <div className="p-3 rounded-3 bg-light border h-100 small">
                    <div
                      className="text-uppercase fw-bold text-muted-umber mb-2"
                      style={{ fontSize: '0.72rem' }}
                    >
                      Order Metadata &amp; Status
                    </div>
                    <div>
                      <strong>Order Date:</strong> {inspecting.date}
                    </div>
                    <div>
                      <strong>Payment:</strong> {inspecting.paymentMethod}
                    </div>
                    <div className="mb-2">
                      <strong>Total Paid:</strong> {formatINR(inspecting.total)}
                    </div>
                    <Form.Select
                      size="sm"
                      disabled={busyId === inspecting.id}
                      value={inspecting.status}
                      onChange={(e) => handleStatusChange(inspecting.id, e.target.value)}
                      className="select-pill fw-semibold mt-1"
                    >
                      {ORDER_STATUSES.filter((s) => s !== 'All').map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </Form.Select>
                    {inspecting.notes && (
                      <div className="mt-2 p-2 rounded bg-warning-subtle text-dark">
                        <strong>Seva Note:</strong> {inspecting.notes}
                      </div>
                    )}
                  </div>
                </Col>
              </Row>

              <h6 className="fw-bold mb-2">Ordered Shringar Pieces</h6>
              <div className="d-flex flex-column gap-2">
                {inspecting.items.map((item, idx) => (
                  <div
                    key={`${item.productId}-${idx}`}
                    className="d-flex align-items-center justify-content-between p-2 border rounded-3"
                  >
                    <div className="d-flex align-items-center gap-3">
                      <img src={item.image} alt={item.name} className="product-thumb-sm" />
                      <div>
                        <div className="fw-semibold small">{item.name}</div>
                        <div className="text-muted-umber" style={{ fontSize: '0.76rem' }}>
                          Swaroop Size: <strong>{item.size}</strong> • Qty: {item.qty}
                        </div>
                      </div>
                    </div>
                    <div className="fw-bold text-maroon small">
                      {formatINR(item.price * item.qty)}
                    </div>
                  </div>
                ))}
              </div>
            </Modal.Body>
            <Modal.Footer className="bg-light justify-content-between">
              <Button
                variant="outline-danger"
                size="sm"
                className="rounded-pill px-3"
                onClick={() => setConfirmDelete(inspecting)}
              >
                Delete Order
              </Button>
              <Button variant="dark" className="rounded-pill px-4" onClick={() => setInspectingId(null)}>
                Close
              </Button>
            </Modal.Footer>
          </>
        )}
      </Modal>

      {/* Confirm Order Delete Modal */}
      <Modal show={Boolean(confirmDelete)} onHide={() => setConfirmDelete(null)} centered size="sm">
        <Modal.Header closeButton className="bg-ivory border-bottom">
          <Modal.Title className="font-serif fw-bold fs-4">Delete Order?</Modal.Title>
        </Modal.Header>
        <Modal.Body className="small text-muted-umber">
          Remove order <strong>{confirmDelete?.id}</strong> ({confirmDelete?.customerName})
          permanently from MongoDB?
        </Modal.Body>
        <Modal.Footer className="bg-light">
          <Button
            variant="light"
            size="sm"
            className="rounded-pill px-3"
            onClick={() => setConfirmDelete(null)}
          >
            Cancel
          </Button>
          <Button
            variant="danger"
            size="sm"
            disabled={busyId === confirmDelete?.id}
            className="rounded-pill px-3"
            onClick={handleConfirmDelete}
          >
            {busyId === confirmDelete?.id ? <Spinner size="sm" /> : 'Delete Order'}
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
}
