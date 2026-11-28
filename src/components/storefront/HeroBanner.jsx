import { Button, Col, Container, Row } from 'react-bootstrap';
import { ArrowRight, Award, Ruler, ShieldCheck, Sparkles } from 'lucide-react';

export default function HeroBanner({ onShopNow, onOpenCustomSeva }) {
  return (
    <section className="hero-section py-5">
      <Container className="py-lg-3">
        <Row className="align-items-center g-4 g-lg-5">
          <Col lg={6}>
            <div className="hero-eyebrow mb-3">
              <Sparkles size={14} />
              <span>Handcrafted in Nathdwara &amp; Vrindavan</span>
            </div>

            <h1 className="hero-title mb-3">
              Sacred <span className="text-maroon fst-italic">Shringar</span> Crafted with Devotion
            </h1>

            <p className="lead text-muted-umber mb-4" style={{ fontSize: '1.05rem', lineHeight: 1.65 }}>
              Explore heirloom-grade Thakorji Vagas, Kundan &amp; Morpankh Mungats, Meenakari
              Sterling Bansis, and Freshwater Moti Malas — tailored across Swaroop sizes 0 to 12 for
              Nitya Seva and grand Utsavs.
            </p>

            <div className="d-flex flex-wrap gap-3 mb-4">
              <Button onClick={onShopNow} className="btn-shringar d-inline-flex align-items-center gap-2">
                <span>Explore Shringar</span>
                <ArrowRight size={17} />
              </Button>
              <Button onClick={onOpenCustomSeva} className="btn-shringar-outline">
                Custom Mandir Sizing
              </Button>
            </div>

            <Row className="g-3 pt-2 border-top" style={{ borderColor: 'var(--ss-border)' }}>
              <Col sm={4}>
                <div className="d-flex align-items-center gap-2">
                  <div className="utsav-icon-circle flex-shrink-0" style={{ width: 38, height: 38 }}>
                    <Award size={18} />
                  </div>
                  <div>
                    <div className="fw-bold small">Artisan Karigari</div>
                    <div className="text-muted-umber" style={{ fontSize: '0.75rem' }}>
                      Zardosi &amp; Meenakari
                    </div>
                  </div>
                </div>
              </Col>
              <Col sm={4}>
                <div className="d-flex align-items-center gap-2">
                  <div className="utsav-icon-circle flex-shrink-0" style={{ width: 38, height: 38 }}>
                    <Ruler size={18} />
                  </div>
                  <div>
                    <div className="fw-bold small">Swaroop 0 to 12</div>
                    <div className="text-muted-umber" style={{ fontSize: '0.75rem' }}>
                      Exact inch tailoring
                    </div>
                  </div>
                </div>
              </Col>
              <Col sm={4}>
                <div className="d-flex align-items-center gap-2">
                  <div className="utsav-icon-circle flex-shrink-0" style={{ width: 38, height: 38 }}>
                    <ShieldCheck size={18} />
                  </div>
                  <div>
                    <div className="fw-bold small">Insured Packing</div>
                    <div className="text-muted-umber" style={{ fontSize: '0.75rem' }}>
                      Velvet gift-box safe
                    </div>
                  </div>
                </div>
              </Col>
            </Row>
          </Col>

          <Col lg={6}>
            <div className="hero-image-frame">
              <img
                src="/images/hero-shringar.jpg"
                alt="Handcrafted crimson silk Thakorji Vaga, Moti Mala, and Kundan Mungat"
              />
              <div className="hero-floating-card d-flex align-items-center justify-content-between gap-3">
                <div>
                  <div
                    className="text-uppercase fw-bold text-maroon"
                    style={{ fontSize: '0.7rem', letterSpacing: '0.1em' }}
                  >
                    Annakut &amp; Utsav Edit
                  </div>
                  <div className="fw-bold" style={{ fontSize: '1rem' }}>
                    Complete Vaga, Mungat, Bansi &amp; Mala Sets
                  </div>
                  <div className="text-muted-umber small">
                    Ready-to-dispatch &amp; custom Swaroop proportions
                  </div>
                </div>
                <Button
                  size="sm"
                  onClick={onShopNow}
                  className="btn-shringar flex-shrink-0 px-3 py-2"
                >
                  Shop Sets
                </Button>
              </div>
            </div>
          </Col>
        </Row>
      </Container>
    </section>
  );
}
