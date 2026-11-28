import { useRef, useState } from 'react';
import { Alert, Button, Col, Form, Modal, Row, Spinner } from 'react-bootstrap';
import { ChevronLeft, ChevronRight, Plus, X } from 'lucide-react';
import {
  BANSI_SIZES,
  IMAGE_PRESETS,
  SWAROOP_SIZES,
  TOY_SIZES,
  UTSAV_COLLECTIONS
} from '../../data/constants';
import { useStore } from '../../context/StoreContext';

export default function ProductFormModal({ show, onHide, editingProduct }) {
  const { categories, addProduct, updateProduct, uploadImageFile } = useStore();
  const defaultCategory = categories[0]?.name || 'Vagas & Vastra';
  const sliderRef = useRef(null);

  const [form, setForm] = useState(() =>
    editingProduct
      ? {
          ...editingProduct,
          gallery: editingProduct.gallery || [],
          colorsText: (editingProduct.colors || []).join(', ')
        }
      : {
          name: '',
          sku: '',
          category: defaultCategory,
          price: 1490,
          compareAtPrice: 1790,
          stock: 10,
          utsav: 'Nitya Seva',
          craftOrigin: 'Nathdwara Atelier',
          material: 'Pure Silk & Zardosi',
          sizes:
            defaultCategory === 'Bansi'
              ? ['3.5 Inch', '5 Inch']
              : defaultCategory === 'Toys & Khel'
              ? ['Standard (4–5 Inch)', 'Medium (6–8 Inch)']
              : ['Size 2-3', 'Size 4-5', 'Size 6-7'],
          colorsText: 'Temple Maroon, Antique Gold',
          image: '/images/vaga-maroon.jpg',
          gallery: [],
          description: '',
          careNote: 'Store inside dry butter paper away from moisture.',
          active: true,
          featured: false
        }
  );
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadingSlide, setUploadingSlide] = useState(false);
  const [slideUrlInput, setSlideUrlInput] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const sizeOptions =
    form.category === 'Bansi'
      ? BANSI_SIZES
      : form.category === 'Toys & Khel'
      ? TOY_SIZES
      : SWAROOP_SIZES;

  const toggleSize = (sz) => {
    setForm((prev) => {
      const exists = prev.sizes.includes(sz);
      const next = exists ? prev.sizes.filter((s) => s !== sz) : [...prev.sizes, sz];
      return { ...prev, sizes: next.length ? next : [sz] };
    });
  };

  const scrollSlider = (dir) => {
    if (!sliderRef.current) return;
    sliderRef.current.scrollBy({ left: dir * 220, behavior: 'smooth' });
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setUploading(true);
      setErrorMsg('');
      const url = await uploadImageFile(file);
      setForm((prev) => ({ ...prev, image: url }));
    } catch (err) {
      setErrorMsg(err.message || 'Image upload failed');
    } finally {
      setUploading(false);
    }
  };

  const handleSlideUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setUploadingSlide(true);
      setErrorMsg('');
      const url = await uploadImageFile(file);
      setForm((prev) => ({
        ...prev,
        gallery: prev.gallery.includes(url) ? prev.gallery : [...prev.gallery, url]
      }));
    } catch (err) {
      setErrorMsg(err.message || 'Slide image upload failed');
    } finally {
      setUploadingSlide(false);
    }
  };

  const addSlideUrl = () => {
    const clean = slideUrlInput.trim();
    if (!clean) return;
    setForm((prev) => ({
      ...prev,
      gallery: prev.gallery.includes(clean) ? prev.gallery : [...prev.gallery, clean]
    }));
    setSlideUrlInput('');
  };

  const removeSlide = (url) => {
    setForm((prev) => ({
      ...prev,
      gallery: prev.gallery.filter((g) => g !== url)
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    const payload = {
      name: form.name.trim(),
      sku: form.sku.trim(),
      category: form.category,
      price: Number(form.price) || 0,
      compareAtPrice: Number(form.compareAtPrice) || 0,
      stock: Math.max(0, Number(form.stock) || 0),
      utsav: form.utsav,
      craftOrigin: form.craftOrigin.trim(),
      material: form.material.trim(),
      sizes: form.sizes,
      colors: form.colorsText
        .split(',')
        .map((c) => c.trim())
        .filter(Boolean),
      image: form.image || '/images/vaga-maroon.jpg',
      gallery: form.gallery || [],
      description: form.description.trim(),
      careNote: form.careNote.trim(),
      active: Boolean(form.active),
      featured: Boolean(form.featured)
    };

    try {
      setSaving(true);
      if (editingProduct) {
        await updateProduct(editingProduct.id, payload);
      } else {
        await addProduct(payload);
      }
      onHide();
    } catch (err) {
      setErrorMsg(err.message || 'Failed to save product to MongoDB');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal show={show} onHide={onHide} size="lg" centered scrollable>
      <Modal.Header closeButton className="bg-ivory border-bottom px-4 py-3">
        <Modal.Title className="font-serif fw-bold fs-3">
          {editingProduct ? `Edit: ${editingProduct.name}` : 'Add New Shringar Product'}
        </Modal.Title>
      </Modal.Header>

      <Modal.Body className="p-4">
        <Form id="product-form" onSubmit={handleSubmit}>
          {errorMsg && <Alert variant="danger">{errorMsg}</Alert>}
          <Row className="g-3">
            <Col md={8}>
              <Form.Label className="small fw-semibold">Product Title *</Form.Label>
              <Form.Control
                required
                placeholder="e.g. Peacock Velvet Zardosi Vaga"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
            </Col>
            <Col md={4}>
              <Form.Label className="small fw-semibold">SKU Code</Form.Label>
              <Form.Control
                placeholder="SS-VG-099"
                value={form.sku}
                onChange={(e) => setForm({ ...form, sku: e.target.value })}
              />
            </Col>

            <Col md={6}>
              <Form.Label className="small fw-semibold">Category *</Form.Label>
              <Form.Select
                value={form.category}
                onChange={(e) => {
                  const nextCat = e.target.value;
                  setForm({
                    ...form,
                    category: nextCat,
                    sizes:
                      nextCat === 'Bansi'
                        ? ['3.5 Inch', '5 Inch']
                        : nextCat === 'Toys & Khel'
                        ? ['Standard (4–5 Inch)', 'Medium (6–8 Inch)']
                        : ['Size 2-3', 'Size 4-5', 'Size 6-7']
                  });
                }}
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.name}>
                    {c.name}
                  </option>
                ))}
                {!categories.some((c) => c.name === form.category) && (
                  <option value={form.category}>{form.category}</option>
                )}
              </Form.Select>
            </Col>

            <Col md={6}>
              <Form.Label className="small fw-semibold">Utsav / Collection Tag</Form.Label>
              <Form.Select
                value={form.utsav}
                onChange={(e) => setForm({ ...form, utsav: e.target.value })}
              >
                {UTSAV_COLLECTIONS.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.id}
                  </option>
                ))}
                <option value="Sharad Purnima">Sharad Purnima</option>
              </Form.Select>
            </Col>

            <Col md={4}>
              <Form.Label className="small fw-semibold">Selling Price (₹) *</Form.Label>
              <Form.Control
                type="number"
                min={1}
                required
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
              />
            </Col>
            <Col md={4}>
              <Form.Label className="small fw-semibold">MRP / Compare Price (₹)</Form.Label>
              <Form.Control
                type="number"
                min={0}
                value={form.compareAtPrice}
                onChange={(e) => setForm({ ...form, compareAtPrice: e.target.value })}
              />
            </Col>
            <Col md={4}>
              <Form.Label className="small fw-semibold">Stock Quantity *</Form.Label>
              <Form.Control
                type="number"
                min={0}
                required
                value={form.stock}
                onChange={(e) => setForm({ ...form, stock: e.target.value })}
              />
            </Col>

            <Col md={6}>
              <Form.Label className="small fw-semibold">Craft Origin</Form.Label>
              <Form.Control
                placeholder="Nathdwara Atelier / Vrindavan"
                value={form.craftOrigin}
                onChange={(e) => setForm({ ...form, craftOrigin: e.target.value })}
              />
            </Col>
            <Col md={6}>
              <Form.Label className="small fw-semibold">Materials</Form.Label>
              <Form.Control
                placeholder="Pure Velvet, Kundan, Pearls"
                value={form.material}
                onChange={(e) => setForm({ ...form, material: e.target.value })}
              />
            </Col>

            <Col xs={12}>
              <Form.Label className="small fw-semibold d-block">
                Available Swaroop / Flute Sizes
              </Form.Label>
              <div className="d-flex flex-wrap gap-2">
                {sizeOptions.map((sz) => (
                  <button
                    key={sz}
                    type="button"
                    className={`size-pill ${form.sizes.includes(sz) ? 'selected' : ''}`}
                    onClick={() => toggleSize(sz)}
                  >
                    {sz}
                  </button>
                ))}
              </div>
            </Col>

            <Col xs={12}>
              <Form.Label className="small fw-semibold">
                Shades / Finishes (comma separated)
              </Form.Label>
              <Form.Control
                value={form.colorsText}
                onChange={(e) => setForm({ ...form, colorsText: e.target.value })}
              />
            </Col>

            {/* Cover Photo Slider */}
            <Col xs={12}>
              <div className="d-flex justify-content-between align-items-center mb-1">
                <Form.Label className="small fw-semibold mb-0">
                  Primary Photo Slider (Pick Studio Photo or Upload File)
                </Form.Label>
                <div className="d-flex gap-1">
                  <Button
                    type="button"
                    size="sm"
                    variant="light"
                    className="border rounded-circle p-1"
                    onClick={() => scrollSlider(-1)}
                    aria-label="Slide photos left"
                  >
                    <ChevronLeft size={15} />
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="light"
                    className="border rounded-circle p-1"
                    onClick={() => scrollSlider(1)}
                    aria-label="Slide photos right"
                  >
                    <ChevronRight size={15} />
                  </Button>
                </div>
              </div>

              <div ref={sliderRef} className="photo-slider-track mb-2">
                {IMAGE_PRESETS.map((preset) => (
                  <img
                    key={preset.path}
                    src={preset.path}
                    alt={preset.label}
                    title={preset.label}
                    className={`image-preset-thumb flex-shrink-0 ${
                      form.image === preset.path ? 'selected' : ''
                    }`}
                    onClick={() => setForm({ ...form, image: preset.path })}
                  />
                ))}
              </div>

              <Row className="g-2 align-items-center">
                <Col sm={7}>
                  <Form.Control
                    size="sm"
                    placeholder="Or paste primary image URL..."
                    value={form.image}
                    onChange={(e) => setForm({ ...form, image: e.target.value })}
                  />
                </Col>
                <Col sm={5}>
                  <Form.Control
                    size="sm"
                    type="file"
                    accept="image/*"
                    disabled={uploading}
                    onChange={handleFileUpload}
                  />
                </Col>
              </Row>
              {uploading && <div className="small text-muted-umber mt-1">Uploading image...</div>}
            </Col>

            {/* Optional Extra Carousel Slides */}
            <Col xs={12}>
              <Form.Label className="small fw-semibold d-block">
                Extra Carousel Slides ({form.gallery.length} added)
              </Form.Label>
              {form.gallery.length > 0 && (
                <div className="d-flex flex-wrap gap-2 mb-2">
                  {form.gallery.map((gUrl) => (
                    <div key={gUrl} className="position-relative">
                      <img src={gUrl} alt="Slide" className="image-preset-thumb" />
                      <button
                        type="button"
                        onClick={() => removeSlide(gUrl)}
                        className="btn btn-danger btn-sm rounded-circle p-0 position-absolute top-0 end-0 translate-middle"
                        style={{ width: 20, height: 20, lineHeight: 1 }}
                        aria-label="Remove slide"
                      >
                        <X size={12} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
              <Row className="g-2 align-items-center">
                <Col sm={7}>
                  <div className="d-flex gap-2">
                    <Form.Control
                      size="sm"
                      placeholder="Paste slide URL or pick preset..."
                      value={slideUrlInput}
                      onChange={(e) => setSlideUrlInput(e.target.value)}
                    />
                    <Button
                      type="button"
                      size="sm"
                      variant="outline-dark"
                      className="rounded-pill px-3 flex-shrink-0 d-inline-flex align-items-center gap-1"
                      onClick={addSlideUrl}
                    >
                      <Plus size={14} />
                      <span>Add Slide</span>
                    </Button>
                  </div>
                </Col>
                <Col sm={5}>
                  <Form.Control
                    size="sm"
                    type="file"
                    accept="image/*"
                    disabled={uploadingSlide}
                    onChange={handleSlideUpload}
                  />
                </Col>
              </Row>
            </Col>

            <Col xs={12}>
              <Form.Label className="small fw-semibold">Description *</Form.Label>
              <Form.Control
                as="textarea"
                rows={2}
                required
                placeholder="Describe embroidery, fit, patka/choli details..."
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
              />
            </Col>

            <Col xs={12}>
              <Form.Label className="small fw-semibold">Care Instructions</Form.Label>
              <Form.Control
                placeholder="Store wrapped in butter paper away from moisture."
                value={form.careNote}
                onChange={(e) => setForm({ ...form, careNote: e.target.value })}
              />
            </Col>

            <Col xs={12} className="d-flex gap-4 pt-1">
              <Form.Check
                type="switch"
                id="prod-active-switch"
                label="Published on Storefront"
                checked={form.active}
                onChange={(e) => setForm({ ...form, active: e.target.checked })}
              />
              <Form.Check
                type="switch"
                id="prod-featured-switch"
                label="Mark as Featured Bestseller"
                checked={form.featured}
                onChange={(e) => setForm({ ...form, featured: e.target.checked })}
              />
            </Col>
          </Row>
        </Form>
      </Modal.Body>

      <Modal.Footer className="border-top bg-light px-4 py-3">
        <Button variant="light" className="rounded-pill px-4" onClick={onHide}>
          Cancel
        </Button>
        <Button
          type="submit"
          form="product-form"
          disabled={saving || uploading || uploadingSlide}
          className="btn-shringar"
        >
          {saving ? <Spinner size="sm" /> : editingProduct ? 'Save to MongoDB' : 'Publish to MongoDB'}
        </Button>
      </Modal.Footer>
    </Modal>
  );
}
