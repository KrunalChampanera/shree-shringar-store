import { Col, Container, Row } from 'react-bootstrap';
import { Mail, MapPin, Phone, ShieldCheck } from 'lucide-react';
import { useStore } from '../../context/StoreContext';

const CURRENT_YEAR = new Date().getFullYear();

export default function StoreFooter({ onSelectCategory, onOpenCustomSeva }) {
  const { settings } = useStore();

  return (
    <footer className="text-light pt-5 pb-4 mt-5" style={{ backgroundColor: '#1b1411' }}>
      <Container>
        <Row className="g-4 pb-4 border-bottom border-secondary border-opacity-25">
          <Col lg={5}>
            <div className="d-flex align-items-center gap-2 mb-3">
              <div className="brand-crest">श्री</div>
              <div>
                <div className="font-serif fw-bold fs-4 lh-1">{settings.storeName}</div>
                <div className="text-secondary small">{settings.storeSubtitle}</div>
              </div>
            </div>
            <p className="text-secondary small mb-3" style={{ lineHeight: 1.7 }}>
              Artisanal Thakorji Vagas, Kundan Mungats, Meenakari Bansis, Freshwater Moti Malas,
              and Singhasan Vastra crafted with devotion for Pushtimarg Havelis and home mandirs.
            </p>
            <div className="d-flex flex-column gap-2 small text-secondary">
              <div className="d-flex align-items-center gap-2">
                <MapPin size={15} className="text-warning" />
                <span>{settings.atelierCity}</span>
              </div>
              <div className="d-flex align-items-center gap-2">
                <Phone size={15} className="text-warning" />
                <span>WhatsApp Seva Desk: {settings.whatsappNumber}</span>
              </div>
              <div className="d-flex align-items-center gap-2">
                <Mail size={15} className="text-warning" />
                <span>{settings.supportEmail}</span>
              </div>
            </div>
          </Col>

          <Col xs={12} sm={6} lg={3}>
            <h6 className="fw-bold text-uppercase small tracking-wide-xs text-warning mb-3">
              Shringar Categories
            </h6>
            <ul className="list-unstyled d-flex flex-column gap-2 small">
              {[
                'Vagas & Vastra',
                'Mungat & Pagh',
                'Bansi',
                'Malas & Kantha',
                'Complete Shringar',
                'Singhasan & Pichwai',
                'Toys & Khel'
              ].map((cat) => (
                <li key={cat}>
                  <button
                    type="button"
                    className="btn btn-link p-0 text-decoration-none text-secondary small"
                    onClick={() => {
                      onSelectCategory(cat);
                      document.getElementById('catalog-section')?.scrollIntoView({ behavior: 'smooth' });
                    }}
                  >
                    {cat}
                  </button>
                </li>
              ))}
            </ul>
          </Col>

          <Col xs={12} sm={6} lg={4}>
            <h6 className="fw-bold text-uppercase small tracking-wide-xs text-warning mb-3">
              Seva &amp; Sizing Assurance
            </h6>
            <ul className="list-unstyled d-flex flex-column gap-2 small text-secondary mb-3">
              <li>
                <button
                  type="button"
                  className="btn btn-link p-0 text-decoration-none text-light small"
                  onClick={onOpenCustomSeva}
                >
                  Request Custom Mandir &amp; Swaroop Sizing →
                </button>
              </li>
              <li>Bal Gopal Size 0 to Size 12 Tailoring</li>
              <li>Mota Swaroop &amp; Haveli Utsav Orders</li>
              <li>Promo Code: <strong className="text-light">SHRINGAR10</strong> (10% Off)</li>
            </ul>
            <div className="p-3 rounded-3 border border-secondary border-opacity-25 bg-black bg-opacity-25 d-flex align-items-center gap-2 small text-secondary">
              <ShieldCheck size={18} className="text-warning flex-shrink-0" />
              <span>Velvet-box insured packaging across India &amp; worldwide.</span>
            </div>
          </Col>
        </Row>

        <div className="pt-3 d-flex flex-column flex-sm-row justify-content-between align-items-center gap-2 small text-secondary">
          <div>
            © {CURRENT_YEAR} {settings.storeName}. Handcrafted with Devotion.
          </div>
          <div>Authentic Thakorji Vagas • Mungats • Bansis • Malas</div>
        </div>
      </Container>
    </footer>
  );
}
