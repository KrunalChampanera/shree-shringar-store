import { useState } from 'react';
import { Alert, Button, Col, Form, Row, Spinner } from 'react-bootstrap';
import { Database, Save } from 'lucide-react';
import { useStore } from '../../context/StoreContext';

export default function AdminSettings() {
  const { settings, updateSettings, seedSampleCatalog, products } = useStore();
  const [form, setForm] = useState(settings);
  const [saving, setSaving] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [statusMsg, setStatusMsg] = useState(null);

  const handleSave = async (e) => {
    e.preventDefault();
    setStatusMsg(null);
    try {
      setSaving(true);
      await updateSettings({
        storeName: form.storeName,
        storeSubtitle: form.storeSubtitle,
        announcementText: form.announcementText,
        freeShippingThreshold: Number(form.freeShippingThreshold) || 0,
        whatsappNumber: form.whatsappNumber,
        supportEmail: form.supportEmail,
        atelierCity: form.atelierCity
      });
      setStatusMsg({ type: 'success', text: 'Settings saved to MongoDB!' });
    } catch (err) {
      setStatusMsg({ type: 'danger', text: err.message || 'Failed to save settings' });
    } finally {
      setSaving(false);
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
    <Row className="g-4">
      <Col lg={8}>
        <div className="admin-panel-card p-3 p-md-4">
          <h5 className="fw-bold mb-1">Storefront Branding &amp; Preferences</h5>
          <p className="text-muted-umber small mb-4">
            Saved in MongoDB — updates your Storefront navbar, announcement bar, and footer live.
          </p>

          {statusMsg && (
            <Alert variant={statusMsg.type} className="small py-2">
              {statusMsg.text}
            </Alert>
          )}

          <Form onSubmit={handleSave}>
            <Row className="g-3">
              <Col md={6}>
                <Form.Label className="small fw-semibold">Store Brand Name</Form.Label>
                <Form.Control
                  required
                  value={form.storeName}
                  onChange={(e) => setForm({ ...form, storeName: e.target.value })}
                />
              </Col>
              <Col md={6}>
                <Form.Label className="small fw-semibold">Atelier Subtitle</Form.Label>
                <Form.Control
                  value={form.storeSubtitle}
                  onChange={(e) => setForm({ ...form, storeSubtitle: e.target.value })}
                />
              </Col>
              <Col xs={12}>
                <Form.Label className="small fw-semibold">Top Announcement Banner Text</Form.Label>
                <Form.Control
                  value={form.announcementText}
                  onChange={(e) => setForm({ ...form, announcementText: e.target.value })}
                />
              </Col>
              <Col md={4}>
                <Form.Label className="small fw-semibold">Free Shipping Threshold (₹)</Form.Label>
                <Form.Control
                  type="number"
                  min={0}
                  value={form.freeShippingThreshold}
                  onChange={(e) => setForm({ ...form, freeShippingThreshold: e.target.value })}
                />
              </Col>
              <Col md={4}>
                <Form.Label className="small fw-semibold">WhatsApp Seva Desk</Form.Label>
                <Form.Control
                  value={form.whatsappNumber}
                  onChange={(e) => setForm({ ...form, whatsappNumber: e.target.value })}
                />
              </Col>
              <Col md={4}>
                <Form.Label className="small fw-semibold">Support Email</Form.Label>
                <Form.Control
                  type="email"
                  value={form.supportEmail}
                  onChange={(e) => setForm({ ...form, supportEmail: e.target.value })}
                />
              </Col>
              <Col xs={12}>
                <Form.Label className="small fw-semibold">Atelier / Dispatch Cities</Form.Label>
                <Form.Control
                  value={form.atelierCity}
                  onChange={(e) => setForm({ ...form, atelierCity: e.target.value })}
                />
              </Col>
            </Row>

            <div className="d-flex justify-content-end mt-4">
              <Button
                type="submit"
                disabled={saving}
                className="btn-shringar d-inline-flex align-items-center gap-2"
              >
                {saving ? (
                  <Spinner size="sm" />
                ) : (
                  <>
                    <Save size={16} />
                    <span>Save Settings to MongoDB</span>
                  </>
                )}
              </Button>
            </div>
          </Form>
        </div>
      </Col>

      <Col lg={4}>
        <div className="admin-panel-card p-3 p-md-4">
          <div className="d-flex align-items-center gap-2 mb-2">
            <Database size={18} className="text-success" />
            <h6 className="fw-bold mb-0">MongoDB Database Status</h6>
          </div>
          <p className="text-muted-umber small mb-3">
            Connected to <code>mongodb://127.0.0.1:27017/shree_shringar</code>. All products,
            categories, customer orders, custom inquiries, and store settings persist in MongoDB.
          </p>
          {products.length === 0 && (
            <Button
              variant="outline-dark"
              disabled={seeding}
              className="rounded-pill w-100"
              onClick={handleSeed}
            >
              {seeding ? <Spinner size="sm" /> : 'Import Starter Shringar Catalog'}
            </Button>
          )}
        </div>
      </Col>
    </Row>
  );
}
