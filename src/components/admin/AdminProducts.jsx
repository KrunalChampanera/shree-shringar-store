import { useMemo, useState } from 'react';
import { Badge, Button, Col, Form, InputGroup, Modal, Row, Spinner, Table } from 'react-bootstrap';
import { Edit3, Minus, Plus, Search, Trash2 } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { formatINR } from '../../utils/formatters';
import ProductFormModal from './ProductFormModal';

export default function AdminProducts() {
  const { products, categories, updateProduct, deleteProduct, seedSampleCatalog } = useStore();
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('All');
  const [stockFilter, setStockFilter] = useState('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [busyId, setBusyId] = useState(null);
  const [seeding, setSeeding] = useState(false);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      const catOk = catFilter === 'All' || p.category === catFilter;
      const stockOk =
        stockFilter === 'All' ||
        (stockFilter === 'Low' && p.stock > 0 && p.stock <= 5) ||
        (stockFilter === 'Out' && p.stock <= 0) ||
        (stockFilter === 'In' && p.stock > 5);
      const qOk =
        !q ||
        p.name.toLowerCase().includes(q) ||
        (p.sku || '').toLowerCase().includes(q) ||
        (p.craftOrigin || '').toLowerCase().includes(q);
      return catOk && stockOk && qOk;
    });
  }, [products, search, catFilter, stockFilter]);

  const openAdd = () => {
    setEditingProduct(null);
    setModalOpen(true);
  };

  const openEdit = (product) => {
    setEditingProduct(product);
    setModalOpen(true);
  };

  const handleStockAdjust = async (p, delta) => {
    try {
      setBusyId(p.id);
      await updateProduct(p.id, { stock: Math.max(0, p.stock + delta) });
    } finally {
      setBusyId(null);
    }
  };

  const handleToggleActive = async (p, checked) => {
    try {
      setBusyId(p.id);
      await updateProduct(p.id, { active: checked });
    } finally {
      setBusyId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!confirmDelete) return;
    try {
      setBusyId(confirmDelete.id);
      await deleteProduct(confirmDelete.id);
      setConfirmDelete(null);
    } finally {
      setBusyId(null);
    }
  };

  const handleSeed = async () => {
    try {
      setSeeding(true);
      await seedSampleCatalog();
    } finally {
      setSeeding(false);
    }
  };

  return (
    <div className="admin-panel-card p-3 p-md-4">
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 mb-4">
        <div>
          <h5 className="fw-bold mb-1">Products &amp; Inventory ({products.length})</h5>
          <div className="text-muted-umber small">
            Live MongoDB catalog — changes update the Storefront immediately
          </div>
        </div>
        <div className="d-flex flex-wrap gap-2">
          {products.length === 0 && (
            <Button
              variant="outline-dark"
              disabled={seeding}
              className="rounded-pill px-3"
              onClick={handleSeed}
            >
              {seeding ? <Spinner size="sm" /> : 'Import Sample Shringar Items'}
            </Button>
          )}
          <Button className="btn-shringar d-inline-flex align-items-center gap-2" onClick={openAdd}>
            <Plus size={17} />
            <span>Add New Shringar</span>
          </Button>
        </div>
      </div>

      <Row className="g-2 mb-3">
        <Col md={5}>
          <InputGroup size="sm">
            <InputGroup.Text className="bg-white">
              <Search size={14} className="text-muted" />
            </InputGroup.Text>
            <Form.Control
              placeholder="Search by product name, SKU, or atelier..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </InputGroup>
        </Col>
        <Col sm={6} md={4}>
          <Form.Select size="sm" value={catFilter} onChange={(e) => setCatFilter(e.target.value)}>
            <option value="All">All Categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.name}>
                {c.name}
              </option>
            ))}
          </Form.Select>
        </Col>
        <Col sm={6} md={3}>
          <Form.Select size="sm" value={stockFilter} onChange={(e) => setStockFilter(e.target.value)}>
            <option value="All">All Stock Levels</option>
            <option value="In">Healthy Stock (&gt;5)</option>
            <option value="Low">Low Stock (1–5)</option>
            <option value="Out">Out of Stock (0)</option>
          </Form.Select>
        </Col>
      </Row>

      <div className="table-responsive">
        <Table hover className="admin-table mb-0 small">
          <thead>
            <tr>
              <th className="text-nowrap">Product</th>
              <th className="text-nowrap">Category</th>
              <th className="text-nowrap">Price</th>
              <th className="text-nowrap">Inventory</th>
              <th className="text-nowrap">Live</th>
              <th className="text-end text-nowrap">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={6} className="text-center py-4 text-muted-umber">
                  No products found in MongoDB. Click &ldquo;Add New Shringar&rdquo; to publish one.
                </td>
              </tr>
            ) : (
              filtered.map((p) => (
                <tr key={p.id}>
                  <td>
                    <div className="d-flex align-items-center gap-3">
                      <img src={p.image} alt={p.name} className="product-thumb-sm flex-shrink-0" />
                      <div>
                        <div className="fw-semibold">{p.name}</div>
                        <div className="text-muted-umber" style={{ fontSize: '0.74rem' }}>
                          {p.sku} • {p.craftOrigin} • {p.sizes?.length || 1} sizes
                        </div>
                      </div>
                    </div>
                  </td>
                  <td>
                    <Badge bg="light" text="dark" className="border rounded-pill">
                      {p.category}
                    </Badge>
                    <div className="text-muted-umber mt-1" style={{ fontSize: '0.72rem' }}>
                      {p.utsav}
                    </div>
                  </td>
                  <td>
                    <div className="fw-bold text-maroon">{formatINR(p.price)}</div>
                    {p.compareAtPrice > p.price && (
                      <div
                        className="text-muted text-decoration-line-through"
                        style={{ fontSize: '0.72rem' }}
                      >
                        {formatINR(p.compareAtPrice)}
                      </div>
                    )}
                  </td>
                  <td>
                    <div className="d-inline-flex align-items-center border rounded-pill bg-light px-1">
                      <Button
                        variant="link"
                        size="sm"
                        disabled={busyId === p.id}
                        className="text-dark p-1"
                        onClick={() => handleStockAdjust(p, -1)}
                        aria-label={`Decrease stock for ${p.name}`}
                      >
                        <Minus size={12} />
                      </Button>
                      <span
                        className={`px-2 fw-bold ${
                          p.stock === 0 ? 'text-danger' : p.stock <= 5 ? 'text-warning-emphasis' : ''
                        }`}
                      >
                        {p.stock}
                      </span>
                      <Button
                        variant="link"
                        size="sm"
                        disabled={busyId === p.id}
                        className="text-dark p-1"
                        onClick={() => handleStockAdjust(p, 1)}
                        aria-label={`Increase stock for ${p.name}`}
                      >
                        <Plus size={12} />
                      </Button>
                    </div>
                  </td>
                  <td>
                    <Form.Check
                      type="switch"
                      disabled={busyId === p.id}
                      checked={p.active}
                      aria-label={`Toggle visibility for ${p.name}`}
                      onChange={(e) => handleToggleActive(p, e.target.checked)}
                    />
                  </td>
                  <td className="text-end">
                    <div className="d-inline-flex gap-1">
                      <Button
                        size="sm"
                        variant="light"
                        className="border rounded-pill px-3"
                        onClick={() => openEdit(p)}
                        title="Edit product"
                        aria-label={`Edit ${p.name}`}
                      >
                        <Edit3 size={14} />
                      </Button>
                      <Button
                        size="sm"
                        variant="light"
                        disabled={busyId === p.id}
                        className="border rounded-pill px-3 text-danger"
                        onClick={() => setConfirmDelete(p)}
                        title="Delete product"
                        aria-label={`Delete ${p.name}`}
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

      <ProductFormModal
        key={editingProduct?.id || (modalOpen ? 'new' : 'closed')}
        show={modalOpen}
        onHide={() => setModalOpen(false)}
        editingProduct={editingProduct}
      />

      {/* Confirm Permanent Delete Modal */}
      <Modal show={Boolean(confirmDelete)} onHide={() => setConfirmDelete(null)} centered size="sm">
        <Modal.Header closeButton className="bg-ivory border-bottom">
          <Modal.Title className="font-serif fw-bold fs-4">Delete Product?</Modal.Title>
        </Modal.Header>
        <Modal.Body className="small text-muted-umber">
          Remove <strong>{confirmDelete?.name}</strong> permanently from MongoDB? This cannot be
          undone and will remain deleted after refresh.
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
            {busyId === confirmDelete?.id ? <Spinner size="sm" /> : 'Delete Permanently'}
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
}
