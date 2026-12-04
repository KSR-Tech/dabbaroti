import React, { useEffect, useState } from 'react';
import { Flame, ExternalLink, X, Users } from 'lucide-react';

const CHULA_ROTI_URL = 'https://chularoti.com';

export default function BulkOrderPromoPopup() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setVisible(true);
    }, 1500);

    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!visible) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        handleDismiss();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [visible]);

  const handleDismiss = () => {
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <div
      className="bulk-promo-popup"
      role="dialog"
      aria-label="Bulk Orders on Chula Roti"
    >
      <div className="card dr-card shadow-lg border-2 border-terracotta p-3 p-sm-4 position-relative">
        <button
          type="button"
          onClick={handleDismiss}
          className="btn btn-sm btn-light rounded-circle position-absolute top-0 end-0 m-2 p-1"
          aria-label="Close bulk order promotion"
        >
          <X size={16} />
        </button>

        <div className="d-flex align-items-start gap-3 pe-4">
          <div
            className="rounded-4 bg-terracotta text-white d-flex align-items-center justify-content-center flex-shrink-0 shadow-sm"
            style={{ width: '46px', height: '46px' }}
          >
            <Flame size={22} aria-hidden="true" />
          </div>

          <div>
            <span className="badge rounded-pill bg-cream text-terracotta border fw-bold text-uppercase mb-1" style={{ fontSize: '0.65rem' }}>
              Bulk &amp; Catering Orders
            </span>
            <h6 className="font-serif fw-bold text-roast mb-1">
              Need Meals for a Group or Event?
            </h6>
            <p className="text-muted small mb-3 leading-relaxed" style={{ fontSize: '0.82rem' }}>
              Visit our sister brand <strong className="text-roast">Chula Roti</strong> for bulk roti orders, corporate lunches, parties &amp; catering.
            </p>

            <div className="d-flex flex-wrap align-items-center gap-2">
              <a
                href={CHULA_ROTI_URL}
                target="_blank"
                rel="noopener noreferrer"
                onClick={handleDismiss}
                className="btn btn-terracotta btn-sm rounded-3 px-3 py-2 fw-bold d-inline-flex align-items-center gap-1"
              >
                <Users size={14} aria-hidden="true" />
                <span>Order Bulk on Chula Roti</span>
                <ExternalLink size={13} aria-hidden="true" />
              </a>
              <button
                type="button"
                onClick={handleDismiss}
                className="btn btn-link btn-sm text-muted text-decoration-none px-2"
              >
                Maybe later
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
