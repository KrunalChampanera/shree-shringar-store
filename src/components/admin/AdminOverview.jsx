import { useState } from 'react';
import { Badge, Button, Col, ProgressBar, Row, Spinner, Table } from 'react-bootstrap';
import {
  AlertTriangle,
  IndianRupee,
  MessageSquareHeart,
  Package,
  Plus,
  ShoppingCart
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { formatINR, getStatusBadgeClass } from '../../utils/formatters';

export default function AdminOverview({ onNavigate }) {
  const { products, orders, inquiries, updateProduct } = useStore();
  const [restockingId, setRestockingId] = useState(null);

  const totalRevenue = orders
    .filter((o) => o.status !== 'Cancelled')
    .reduce((sum, o) => sum + o.total, 0);

  const activeOrdersCount = orders.filter((o) =>
    ['Pending', 'Crafting', 'Packed'].includes(o.status)
  ).length;

  const lowStockProducts = products.filter((p) => p.stock <= 5);
  const openInquiries = inquiries.filter((i) => i.status !== 'Completed').length;

  const categoryStats = products.reduce((acc, p) => {
    acc[p.category] = (acc[p.category] || 0) + 1;
    return acc;
  }, {});
  const totalProducts = Math.max(1, products.length);

  const handleRestock = async (prod) => {
    try {
      setRestockingId(prod.id);
      await updateProduct(prod.id, { stock: prod.stock + 5 });
    } finally {
      setRestockingId(null);
    }
  };

  return (
    <div className="d-flex flex-column gap-4">
      <Row className="g-3">
        <Col sm={6} xl={3}>
          <div className="admin-kpi-card cursor-pointer" onClick={() => onNavigate('orders')}>
            <div className="d-flex justify-content-between align-items-start mb-2">
              <span className="text-muted-umber small fw-semibold">Total Revenue</span>
              <div className="utsav-icon-circle" style={{ width: 36, height: 36 }}>
                <IndianRupee size={17} />
              </div>
            </div>
            <div className="fs-3 fw-bold text-ink">{formatINR(totalRevenue)}</div>
            <div className="small text-muted-umber mt-1">
              {orders.length === 0 ? 'Awaiting first customer order' : `Across ${orders.length} orders`}
            </div>
          </div>
        </Col>

        <Col sm={6} xl={3}>
          <div className="admin-kpi-card cursor-pointer" onClick={() => onNavigate('orders')}>
            <div className="d-flex justify-content-between align-items-start mb-2">
              <span className="text-muted-umber small fw-semibold">Active Fulfillment Queue</span>
              <div
                className="utsav-icon-circle"
                style={{ width: 36, height: 36, background: '#efe8ff', color: '#5b21b6' }}
              >
                <ShoppingCart size={17} />
              </div>
            </div>
            <div className="fs-3 fw-bold">{activeOrdersCount}</div>
            <div className="small text-muted-umber mt-1">Pending, crafting, or ready to pack</div>
          </div>
        </Col>

        <Col sm={6} xl={3}>
          <div className="admin-kpi-card cursor-pointer" onClick={() => onNavigate('products')}>
            <div className="d-flex justify-content-between align-items-start mb-2">
              <span className="text-muted-umber small fw-semibold">Catalog Designs</span>
              <div
                className="utsav-icon-circle"
                style={{ width: 36, height: 36, background: '#e6f4f1', color: '#144e52' }}
              >
                <Package size={17} />
              </div>
            </div>
            <div className="fs-3 fw-bold">{products.length}</div>
            <div className="small mt-1">
              {lowStockProducts.length > 0 ? (
                <span className="text-warning-emphasis fw-semibold">
                  {lowStockProducts.length} items low in stock
                </span>
              ) : (
                <span className="text-success">All items well stocked</span>
              )}
            </div>
          </div>
        </Col>

        <Col sm={6} xl={3}>
          <div className="admin-kpi-card cursor-pointer" onClick={() => onNavigate('inquiries')}>
            <div className="d-flex justify-content-between align-items-start mb-2">
              <span className="text-muted-umber small fw-semibold">Custom Mandir Inquiries</span>
              <div
                className="utsav-icon-circle"
                style={{ width: 36, height: 36, background: '#fff4e0', color: '#9b5a00' }}
              >
                <MessageSquareHeart size={17} />
              </div>
            </div>
            <div className="fs-3 fw-bold">{openInquiries}</div>
            <div className="small text-muted-umber mt-1">Live requests from MongoDB</div>
          </div>
        </Col>
      </Row>

      <Row className="g-4">
        <Col lg={7}>
          <div className="admin-panel-card p-3 p-md-4 h-100">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <div>
                <h5 className="fw-bold mb-0">Recent Orders</h5>
                <div className="text-muted-umber small">Real-time customer orders stored in MongoDB</div>
              </div>
              <Button
                size="sm"
                variant="outline-dark"
                className="rounded-pill px-3 text-nowrap"
                onClick={() => onNavigate('orders')}
              >
                Manage Orders
              </Button>
            </div>

            {orders.length === 0 ? (
              <div className="text-center py-5 text-muted-umber small bg-light rounded-4 border">
                No customer orders recorded yet. Orders placed from the Storefront checkout will
                appear here immediately.
              </div>
            ) : (
              <div className="table-responsive">
                <Table hover className="admin-table mb-0 small">
                  <thead>
                    <tr>
                      <th className="text-nowrap">Order</th>
                      <th>Customer</th>
                      <th className="text-nowrap">Amount</th>
                      <th className="text-nowrap">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {orders.slice(0, 5).map((ord) => (
                      <tr
                        key={ord.id}
                        className="cursor-pointer"
                        onClick={() => onNavigate('orders')}
                      >
                        <td className="fw-bold text-nowrap">{ord.id}</td>
                        <td>
                          <div className="fw-semibold">{ord.customerName}</div>
                          <div className="text-muted-umber" style={{ fontSize: '0.74rem' }}>
                            {ord.city}
                          </div>
                        </td>
                        <td className="fw-bold text-maroon">{formatINR(ord.total)}</td>
                        <td>
                          <span className={getStatusBadgeClass(ord.status)}>{ord.status}</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              </div>
            )}
          </div>
        </Col>

        <Col lg={5} className="d-flex flex-column gap-4">
          <div className="admin-panel-card p-3 p-md-4">
            <h5 className="fw-bold mb-3">Catalog Category Breakdown</h5>
            {products.length === 0 ? (
              <div className="small text-muted-umber">No products in MongoDB yet.</div>
            ) : (
              <div className="d-flex flex-column gap-3">
                {Object.entries(categoryStats).map(([cat, count]) => {
                  const pct = Math.round((count / totalProducts) * 100);
                  return (
                    <div key={cat}>
                      <div className="d-flex justify-content-between small mb-1">
                        <span className="fw-semibold">{cat}</span>
                        <span className="text-muted-umber">
                          {count} designs ({pct}%)
                        </span>
                      </div>
                      <ProgressBar
                        now={pct}
                        variant="danger"
                        style={{ height: 7, borderRadius: 999 }}
                      />
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="admin-panel-card p-3 p-md-4">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <div className="d-flex align-items-center gap-2">
                <AlertTriangle size={18} className="text-warning" />
                <h6 className="fw-bold mb-0">Low Stock Restock Alerts</h6>
              </div>
              <Badge bg="warning" text="dark" pill>
                {lowStockProducts.length}
              </Badge>
            </div>

            {lowStockProducts.length === 0 ? (
              <div className="small text-muted-umber">All Shringar items are stocked above 5 units.</div>
            ) : (
              <div className="d-flex flex-column gap-2">
                {lowStockProducts.slice(0, 4).map((prod) => (
                  <div
                    key={prod.id}
                    className="d-flex align-items-center justify-content-between gap-2 p-2 rounded-3 border bg-light"
                  >
                    <div className="d-flex align-items-center gap-2 min-w-0">
                      <img
                        src={prod.image}
                        alt={prod.name}
                        className="product-thumb-sm"
                        style={{ width: 38, height: 44 }}
                      />
                      <div className="min-w-0">
                        <div className="fw-semibold small text-truncate">{prod.name}</div>
                        <div className="text-danger" style={{ fontSize: '0.73rem' }}>
                          {prod.stock} left in inventory
                        </div>
                      </div>
                    </div>
                    <Button
                      size="sm"
                      variant="outline-success"
                      disabled={restockingId === prod.id}
                      className="rounded-pill px-3 py-1 flex-shrink-0 d-inline-flex align-items-center gap-1"
                      onClick={() => handleRestock(prod)}
                    >
                      {restockingId === prod.id ? (
                        <Spinner size="sm" />
                      ) : (
                        <>
                          <Plus size={13} />
                          <span>5</span>
                        </>
                      )}
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </Col>
      </Row>
    </div>
  );
}
