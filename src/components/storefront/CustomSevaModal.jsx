import { useState } from 'react';
import { Alert, Button, Col, Form, Modal, Row, Spinner } from 'react-bootstrap';
import { Sparkles } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { SWAROOP_SIZES } from '../../data/constants';

export default function CustomSevaModal({ show, onHide }) {
  const { submitInquiry } = useStore();
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [form, setForm] = useState({
    name: '',
    phone: '',
    swaroopSize: SWAROOP_SIZES[2],
    itemsRequested: ''
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    try {
      setSubmitting(true);
      await submitInquiry(form);
      setSubmitted(true);
    } catch (err) {
      setErrorMsg(err.message || 'Unable to submit inquiry.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleClose = () => {
    setSubmitted(false);
    setErrorMsg('');
    setForm({ name: '', phone: '', swaroopSize: SWAROOP_SIZES[2], itemsRequested: '' });
    onHide();
  };

  return (
    <Modal show={show} onHide={handleClose} centered>
      <Modal.Header closeButton className="bg-ivory border-bottom">
        <Modal.Title className="font-serif fw-bold fs-3 d-flex align-items-center gap-2">
          <Sparkles size={20} className="text-maroon" />
          <span>Custom Mandir &amp; Swaroop Seva</span>
        </Modal.Title>
      </Modal.Header>
      <Modal.Body className="p-4">
        {submitted ? (
          <div className="text-center py-3">
            <Alert variant="success">
              Thank you! Your custom tailoring inquiry has been saved and sent to our atelier.
            </Alert>
            <Button className="btn-shringar" onClick={handleClose}>
              Done
            </Button>
          </div>
        ) : (
          <Form onSubmit={handleSubmit}>
            {errorMsg && <Alert variant="danger">{errorMsg}</Alert>}
            <p className="text-muted-umber small mb-3">
              Need custom Haveli Swaroop dimensions, twin Bal Gopal sets, or bulk Utsav manorath
              Vagas? Send your measurement request directly to our atelier.
            </p>
            <Row className="g-3">
              <Col sm={6}>
                <Form.Label className="small fw-semibold">Devotee / Mandir Name *</Form.Label>
                <Form.Control
                  required
                  placeholder="e.g. Shri Vallabh Mandir"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
              </Col>
              <Col sm={6}>
                <Form.Label className="small fw-semibold">WhatsApp Number *</Form.Label>
                <Form.Control
                  required
                  placeholder="+91 98XXX XXXXX"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                />
              </Col>
              <Col xs={12}>
                <Form.Label className="small fw-semibold">Swaroop Size / Height</Form.Label>
                <Form.Select
                  value={form.swaroopSize}
                  onChange={(e) => setForm({ ...form, swaroopSize: e.target.value })}
                >
                  {SWAROOP_SIZES.map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                  <option>Mota Swaroop (18–24 inch Custom)</option>
                  <option>Multiple Swaroops / Haveli Set</option>
                </Form.Select>
              </Col>
              <Col xs={12}>
                <Form.Label className="small fw-semibold">Required Shringar Details *</Form.Label>
                <Form.Control
                  as="textarea"
                  rows={3}
                  required
                  placeholder="Specify colors, Utsav occasion, Vaga/Mungat/Bansi/Mala count..."
                  value={form.itemsRequested}
                  onChange={(e) => setForm({ ...form, itemsRequested: e.target.value })}
                />
              </Col>
            </Row>
            <div className="d-flex justify-content-end gap-2 mt-4">
              <Button variant="light" onClick={handleClose} className="rounded-pill px-4">
                Cancel
              </Button>
              <Button type="submit" disabled={submitting} className="btn-shringar">
                {submitting ? <Spinner size="sm" /> : 'Send Seva Inquiry'}
              </Button>
            </div>
          </Form>
        )}
      </Modal.Body>
    </Modal>
  );
}
