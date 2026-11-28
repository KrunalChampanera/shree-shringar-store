import { useState } from 'react';
import { Alert, Badge, Button, Card, Col, Form, Modal, Row, Spinner, Table } from 'react-bootstrap';
import { Edit3, Plus, Trash2 } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { IMAGE_PRESETS } from '../../data/constants';
import { getStatusBadgeClass } from '../../utils/formatters';

export function AdminCategories() {
  const { categories, products, addCategory, updateCategory, toggleCategoryActive, deleteCategory } =
    useStore();

  const [name, setName] = useState('');
  const [tagline, setTagline] = useState('');
  const [image, setImage] = useState(IMAGE_PRESETS[0].path);
  const [creating, setCreating] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const [editingCat, setEditingCat] = useState(null);
  const [editForm, setEditForm] = useState({ name: '', tagline: '', image: IMAGE_PRESETS[0].path });
  const [savingEdit, setSavingEdit] = useState(false);

  const [confirmDelete, setConfirmDelete] = useState(null);
  const [busyId, setBusyId] = useState(null);

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    setErrorMsg('');
    try {
      setCreating(true);
      await addCategory({
        name: name.trim(),
        tagline: tagline.trim() || 'Artisanal Thakorji Shringar',
        image
      });
      setName('');
      setTagline('');
    } catch (err) {
      setErrorMsg(err.message || 'Could not create category');
    } finally {
      setCreating(false);
    }
  };

  const openEdit = (cat) => {
    setEditingCat(cat);
    setEditForm({
      name: cat.name,
      tagline: cat.tagline || '',
      image: cat.image || IMAGE_PRESETS[0].path
    });
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (!editingCat) return;
    try {
      setSavingEdit(true);
      await updateCategory(editingCat.id, {
        name: editForm.name.trim(),
        tagline: editForm.tagline.trim(),
        image: editForm.image
      });
      setEditingCat(null);
    } catch (err) {
      setErrorMsg(err.message || 'Could not update category');
    } finally {
      setSavingEdit(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!confirmDelete) return;
    try {
      setBusyId(confirmDelete.id);
      await deleteCategory(confirmDelete.id);
      setConfirmDelete(null);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <>
      <Row className="g-4">
        <Col lg={8}>
          <div className="admin-panel-card p-3 p-md-4">
            <h5 className="fw-bold mb-1">Storefront Categories ({categories.length})</h5>
            <p className="text-muted-umber small mb-3">
              Stored in MongoDB — edit, delete, or toggle visibility on the live storefront
            </p>
            {categories.length === 0 ? (
              <div className="text-center py-4 bg-light rounded-4 border text-muted-umber small">
                No categories found. Create one using the form on the right.
              </div>
            ) : (
              <Row className="g-3">
                {categories.map((cat) => {
                  const count = products.filter((p) => p.category === cat.name).length;
                  return (
                    <Col sm={6} key={cat.id}>
                      <Card className="border rounded-4 h-100 overflow-hidden">
                        <div className="d-flex flex-column justify-content-between h-100 p-3 gap-2">
                          <div className="d-flex align-items-center gap-3">
                            <img
                              src={cat.image}
                              alt={cat.name}
                              className="product-thumb-sm flex-shrink-0"
                            />
                            <div className="flex-grow-1 min-w-0">
                              <div className="fw-bold small">{cat.name}</div>
                              <div className="text-muted-umber" style={{ fontSize: '0.75rem' }}>
                                {count} {count === 1 ? 'product' : 'products'}
                              </div>
                            </div>
                          </div>
                          <div className="d-flex align-items-center justify-content-between pt-2 border-top">
                            <Form.Check
                              type="switch"
                              label={cat.active ? 'Visible' : 'Hidden'}
                              className="small mb-0"
                              checked={cat.active}
                              aria-label={`Toggle ${cat.name} visibility`}
                              onChange={(e) => toggleCategoryActive(cat.id, e.target.checked)}
                            />
                            <div className="d-flex gap-1">
                              <Button
                                size="sm"
                                variant="light"
                                className="border rounded-circle p-2"
                                onClick={() => openEdit(cat)}
                                title="Edit category"
                                aria-label={`Edit ${cat.name}`}
                              >
                                <Edit3 size={14} />
                              </Button>
                              <Button
                                size="sm"
                                variant="light"
                                disabled={busyId === cat.id}
                                className="border rounded-circle p-2 text-danger"
                                onClick={() => setConfirmDelete(cat)}
                                title="Delete category"
                                aria-label={`Delete ${cat.name}`}
                              >
                                <Trash2 size={14} />
                              </Button>
                            </div>
                          </div>
                        </div>
                      </Card>
                    </Col>
                  );
                })}
              </Row>
            )}
          </div>
        </Col>

        <Col lg={4}>
          <div className="admin-panel-card p-3 p-md-4">
            <h6 className="fw-bold mb-3">Create New Category</h6>
            {errorMsg && <Alert variant="danger" className="small py-2">{errorMsg}</Alert>}
            <Form onSubmit={handleAdd} className="d-flex flex-column gap-3">
              <div>
                <Form.Label className="small fw-semibold">Category Name *</Form.Label>
                <Form.Control
                  required
                  placeholder="e.g. Hindola & Jhula"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
              <div>
                <Form.Label className="small fw-semibold">Short Tagline</Form.Label>
                <Form.Control
                  placeholder="Handcrafted seasonal shringar"
                  value={tagline}
                  onChange={(e) => setTagline(e.target.value)}
                />
              </div>
              <div>
                <Form.Label className="small fw-semibold">Cover Visual</Form.Label>
                <Form.Select value={image} onChange={(e) => setImage(e.target.value)}>
                  {IMAGE_PRESETS.map((p) => (
                    <option key={p.path} value={p.path}>
                      {p.label}
                    </option>
                  ))}
                </Form.Select>
              </div>
              <Button
                type="submit"
                disabled={creating}
                className="btn-shringar d-flex align-items-center justify-content-center gap-2"
              >
                {creating ? (
                  <Spinner size="sm" />
                ) : (
                  <>
                    <Plus size={16} />
                    <span>Save Category</span>
                  </>
                )}
              </Button>
            </Form>
          </div>
        </Col>
      </Row>

      {/* Edit Category Modal */}
      <Modal show={Boolean(editingCat)} onHide={() => setEditingCat(null)} centered scrollable>
        <Modal.Header closeButton className="bg-ivory border-bottom">
          <Modal.Title className="font-serif fw-bold fs-3">Edit Category</Modal.Title>
        </Modal.Header>
        <Modal.Body className="p-4">
          <Form id="edit-category-form" onSubmit={handleSaveEdit} className="d-flex flex-column gap-3">
            <div>
              <Form.Label className="small fw-semibold">Category Name *</Form.Label>
              <Form.Control
                required
                value={editForm.name}
                onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
              />
            </div>
            <div>
              <Form.Label className="small fw-semibold">Tagline</Form.Label>
              <Form.Control
                value={editForm.tagline}
                onChange={(e) => setEditForm({ ...editForm, tagline: e.target.value })}
              />
            </div>
            <div>
              <Form.Label className="small fw-semibold">Cover Visual</Form.Label>
              <Form.Select
                value={editForm.image}
                onChange={(e) => setEditForm({ ...editForm, image: e.target.value })}
              >
                {IMAGE_PRESETS.map((p) => (
                  <option key={p.path} value={p.path}>
                    {p.label}
                  </option>
                ))}
              </Form.Select>
            </div>
          </Form>
        </Modal.Body>
        <Modal.Footer className="bg-light">
          <Button variant="light" className="rounded-pill px-3" onClick={() => setEditingCat(null)}>
            Cancel
          </Button>
          <Button
            type="submit"
            form="edit-category-form"
            disabled={savingEdit}
            className="btn-shringar"
          >
            {savingEdit ? <Spinner size="sm" /> : 'Update Category'}
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Confirm Delete Category Modal */}
      <Modal show={Boolean(confirmDelete)} onHide={() => setConfirmDelete(null)} centered size="sm">
        <Modal.Header closeButton className="bg-ivory border-bottom">
          <Modal.Title className="font-serif fw-bold fs-4">Delete Category?</Modal.Title>
        </Modal.Header>
        <Modal.Body className="small text-muted-umber">
          Delete <strong>{confirmDelete?.name}</strong> permanently from MongoDB?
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
            {busyId === confirmDelete?.id ? <Spinner size="sm" /> : 'Delete'}
          </Button>
        </Modal.Footer>
      </Modal>
    </>
  );
}

export function AdminInquiries() {
  const { inquiries, updateInquiryStatus, deleteInquiry } = useStore();
  const [busyId, setBusyId] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);

  const handleStatusChange = async (id, status) => {
    try {
      setBusyId(id);
      await updateInquiryStatus(id, status);
    } finally {
      setBusyId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!confirmDelete) return;
    try {
      setBusyId(confirmDelete.id);
      await deleteInquiry(confirmDelete.id);
      setConfirmDelete(null);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="admin-panel-card p-3 p-md-4">
      <div className="mb-4">
        <h5 className="fw-bold mb-1">Custom Mandir &amp; Swaroop Inquiries ({inquiries.length})</h5>
        <div className="text-muted-umber small">
          Direct tailoring &amp; bulk Haveli requests saved in MongoDB
        </div>
      </div>

      {inquiries.length === 0 ? (
        <div className="text-center py-5 bg-light rounded-4 border text-muted-umber small">
          No custom Seva inquiries yet. Requests submitted from the Storefront &ldquo;Custom
          Seva&rdquo; form will appear here.
        </div>
      ) : (
        <div className="table-responsive">
          <Table hover className="admin-table mb-0 small">
            <thead>
              <tr>
                <th>ID</th>
                <th>Date</th>
                <th>Devotee / Mandir</th>
                <th>Swaroop Size</th>
                <th>Requested Shringar</th>
                <th>Status</th>
                <th className="text-end">Action</th>
              </tr>
            </thead>
            <tbody>
              {inquiries.map((inq) => (
                <tr key={inq.id}>
                  <td className="fw-bold">{inq.id}</td>
                  <td className="text-muted-umber">{inq.date}</td>
                  <td>
                    <div className="fw-semibold">{inq.name}</div>
                    <div className="text-muted-umber" style={{ fontSize: '0.74rem' }}>
                      {inq.phone}
                    </div>
                  </td>
                  <td>
                    <Badge bg="light" text="dark" className="border rounded-pill">
                      {inq.swaroopSize}
                    </Badge>
                  </td>
                  <td style={{ maxWidth: 300 }}>{inq.itemsRequested}</td>
                  <td style={{ minWidth: 185 }}>
                    <div className="d-flex align-items-center gap-2">
                      <span className={getStatusBadgeClass(inq.status)}>{inq.status}</span>
                      <Form.Select
                        size="sm"
                        disabled={busyId === inq.id}
                        value={inq.status}
                        onChange={(e) => handleStatusChange(inq.id, e.target.value)}
                        className="select-pill"
                      >
                        <option value="New">New</option>
                        <option value="Quoted">Quoted</option>
                        <option value="Completed">Completed</option>
                      </Form.Select>
                    </div>
                  </td>
                  <td className="text-end">
                    <Button
                      size="sm"
                      variant="light"
                      disabled={busyId === inq.id}
                      className="border rounded-pill px-3 text-danger"
                      onClick={() => setConfirmDelete(inq)}
                      title="Delete inquiry"
                      aria-label={`Delete inquiry ${inq.id}`}
                    >
                      <Trash2 size={14} />
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        </div>
      )}

      <Modal show={Boolean(confirmDelete)} onHide={() => setConfirmDelete(null)} centered size="sm">
        <Modal.Header closeButton className="bg-ivory border-bottom">
          <Modal.Title className="font-serif fw-bold fs-4">Delete Inquiry?</Modal.Title>
        </Modal.Header>
        <Modal.Body className="small text-muted-umber">
          Remove inquiry <strong>{confirmDelete?.id}</strong> from MongoDB?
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
            {busyId === confirmDelete?.id ? <Spinner size="sm" /> : 'Delete'}
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
}
