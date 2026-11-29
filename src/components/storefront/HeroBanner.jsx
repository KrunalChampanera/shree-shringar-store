import { Button, Col, Container, Row } from 'react-bootstrap';
import { ArrowRight, Award, Ruler, ShieldCheck, Sparkles } from 'lucide-react';

export default function HeroBanner({ onShopNow, onOpenCustomSeva }) {
  return (
    <section className="hero-section py-4 py-lg-5">
      <Container className="py-lg-3">
        <Row className="align-items-center g-4 g-lg-5">
          <Col lg={6}>
            <div className="hero-eyebrow mb-3">
              <Sparkles size={13} />
              <span>Handcrafted in Nathdwara &amp; Vrindavan</span>
            </div>

            <h1 className="hero-title mb-3">
              Sacred <span className="text-maroon fst-italic">Shringar</span> Crafted with Devotion
            </h1>

            <p className="lead text-muted-umber mb-4" style={{ fontSize: 'clamp(0.95rem, 1.8vw, 1.05rem)', lineHeight: 1.65 }}>
              Explore heirloom-grade Thakorji Vagas, Kundan &amp; Morpankh Mungats, Meenakari
              Sterling Bansis, and Freshwater Moti Malas — tailored across Swaroop sizes 0 to 12 for
              Nitya Seva and grand Utsavs.
            </p>

            <div className="d-flex flex-column flex-sm-row flex-wrap gap-2 gap-sm-3 mb-4">
              <Button onClick={onShopNow} className="btn-shringar d-inline-flex align-items-center justify-content-center gap-2">
                <span>Explore Shringar</span>
                <ArrowRight size={17} />
              </Button>
              <Button onClick={onOpenCustomSeva} className="btn-shringar-outline">
                Custom Mandir Sizing
              </Button>
            </div>

            <Row className="g-2 g-sm-3 pt-3 border-top" style={{ borderColor: 'var(--ss-border)' }}>
              <Col xs={4} sm={4}>
                <div className="d-flex flex-column flex-sm-row align-items-center text-center text-sm-start gap-2">
                  <div className="utsav-icon-circle flex-shrink-0" style={{ width: 36, height: 36 }}>
                    <Award size={17} />
                  </div>
                  <div>
                    <div className="fw-bold" style={{ fontSize: '0.8rem' }}>Artisan Karigari</div>
                    <div className="text-muted-umber d-none d-sm-block" style={{ fontSize: '0.73rem' }}>
                      Zardosi &amp; Meenakari
                    </div>
                  </div>
                </div>
              </Col>
              <Col xs={4} sm={4}>
                <div className="d-flex flex-column flex-sm-row align-items-center text-center text-sm-start gap-2">
                  <div className="utsav-icon-circle flex-shrink-0" style={{ width: 36, height: 36 }}>
                    <Ruler size={17} />
                  </div>
                  <div>
                    <div className="fw-bold" style={{ fontSize: '0.8rem' }}>Swaroop 0 to 12</div>
                    <div className="text-muted-umber d-none d-sm-block" style={{ fontSize: '0.73rem' }}>
                      Exact inch tailoring
                    </div>
                  </div>
                </div>
              </Col>
              <Col xs={4} sm={4}>
                <div className="d-flex flex-column flex-sm-row align-items-center text-center text-sm-start gap-2">
                  <div className="utsav-icon-circle flex-shrink-0" style={{ width: 36, height: 36 }}>
                    <ShieldCheck size={17} />
                  </div>
                  <div>
                    <div className="fw-bold" style={{ fontSize: '0.8rem' }}>Insured Packing</div>
                    <div className="text-muted-umber d-none d-sm-block" style={{ fontSize: '0.73rem' }}>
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
                <div className="min-w-0">
                  <div
                    className="text-uppercase fw-bold text-maroon"
                    style={{ fontSize: '0.68rem', letterSpacing: '0.1em' }}
                  >
                    Annakut &amp; Utsav Edit
                  </div>
                  <div className="fw-bold text-truncate" style={{ fontSize: '0.96rem' }}>
                    Complete Vaga, Mungat, Bansi &amp; Mala Sets
                  </div>
                  <div className="text-muted-umber small d-none d-sm-block">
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
