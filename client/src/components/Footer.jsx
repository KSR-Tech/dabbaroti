import React from 'react';
import { Link } from 'react-router-dom';
import { Phone, Mail, MapPin, ShieldCheck, Clock, Award, UtensilsCrossed } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="dr-footer pt-5 pb-4 mt-auto border-top footer-border font-sans">
      <div className="container">

        {/* Top 4 Trust Highlights */}
        <div className="row g-3 pb-4 mb-5 border-bottom footer-border">
          <div className="col-12 col-sm-6 col-lg-3">
            <div className="footer-trust-card d-flex align-items-center gap-3">
              <div className="footer-icon-box">
                <Award size={20} />
              </div>
              <div>
                <h6 className="fw-bold text-white mb-0 small">100% Home-Style</h6>
                <p className="footer-text-muted mb-0" style={{ fontSize: '0.8rem' }}>Pure desi ghee &amp; zero preservatives</p>
              </div>
            </div>
          </div>

          <div className="col-12 col-sm-6 col-lg-3">
            <div className="footer-trust-card d-flex align-items-center gap-3">
              <div className="footer-icon-box" style={{ color: '#6EE7B7', backgroundColor: 'rgba(110, 231, 183, 0.12)' }}>
                <ShieldCheck size={20} />
              </div>
              <div>
                <h6 className="fw-bold text-white mb-0 small">FSSAI Compliant</h6>
                <p className="footer-text-muted mb-0" style={{ fontSize: '0.8rem' }}>Sanitized kitchen &amp; RO water</p>
              </div>
            </div>
          </div>

          <div className="col-12 col-sm-6 col-lg-3">
            <div className="footer-trust-card d-flex align-items-center gap-3">
              <div className="footer-icon-box">
                <Clock size={20} />
              </div>
              <div>
                <h6 className="fw-bold text-white mb-0 small">Punctual Delivery</h6>
                <p className="footer-text-muted mb-0" style={{ fontSize: '0.8rem' }}>Hot meals in your chosen slot</p>
              </div>
            </div>
          </div>

          <div className="col-12 col-sm-6 col-lg-3">
            <div className="footer-trust-card d-flex align-items-center gap-3">
              <div className="footer-icon-box">
                <UtensilsCrossed size={20} />
              </div>
              <div>
                <h6 className="fw-bold text-white mb-0 small">Steel Dabbas</h6>
                <p className="footer-text-muted mb-0" style={{ fontSize: '0.8rem' }}>Food-grade stainless steel tiffins</p>
              </div>
            </div>
          </div>
        </div>

        {/* Main Footer Columns */}
        <div className="row g-4 pb-5">

          {/* Brand Column */}
          <div className="col-12 col-lg-4">
            <div className="d-flex align-items-center gap-3 mb-3">
              <div className="logo-badge" style={{ width: '46px', height: '46px' }}>
                <img src="/logo.jpg" alt="Dabba Roti" />
              </div>
              <div>
                <h4 className="font-serif fw-bold text-white mb-0">Dabba Roti</h4>
                <p className="small fw-bold text-uppercase mb-0" style={{ fontSize: '0.7rem', letterSpacing: '0.08em', color: '#FFB37C' }}>
                  Desi Food • Freshly Packed
                </p>
              </div>
            </div>

            <p className="footer-tagline mb-2">
              "A Taste You'll Keep Coming Back For!"
            </p>
            <p className="footer-text-muted mb-3">
              Mohali’s trusted homestyle daily meal service—delivering fresh, hygienic, and balanced tiffins straight from our family-run kitchen to your home or desk.
            </p>

            <div className="footer-hours-pill d-inline-flex align-items-center gap-2">
              <Clock size={14} style={{ color: '#FFB37C' }} />
              <span>
                Kitchen Hours: <strong className="text-white">7:00 AM – 9:30 PM</strong> (All Days)
              </span>
            </div>
          </div>

          {/* Tiffin Plans */}
          <div className="col-6 col-md-4 col-lg-2 offset-lg-1">
            <h6 className="footer-heading">Tiffin Plans</h6>
            <ul className="list-unstyled d-flex flex-column gap-2 mb-0">
              <li><Link to="/plans" className="footer-link">Weekly 2-Meal Plan</Link></li>
              <li><Link to="/plans" className="footer-link">Weekly 3-Meal Plan</Link></li>
              <li>
                <Link to="/plans" className="footer-link gap-2">
                  <span>Monthly 2-Meal</span>
                  <span className="badge rounded-pill bg-terracotta text-white" style={{ fontSize: '0.65rem' }}>₹4,499</span>
                </Link>
              </li>
              <li>
                <Link to="/plans" className="footer-link gap-2">
                  <span>Monthly 3-Meal</span>
                  <span className="badge rounded-pill bg-terracotta text-white" style={{ fontSize: '0.65rem' }}>₹5,999</span>
                </Link>
              </li>
              <li><Link to="/custom-plan" className="footer-link">Build Custom Plan →</Link></li>
            </ul>
          </div>

          {/* Navigation */}
          <div className="col-6 col-md-4 col-lg-2">
            <h6 className="footer-heading">Explore</h6>
            <ul className="list-unstyled d-flex flex-column gap-2 mb-0">
              <li><Link to="/about" className="footer-link">Our Story &amp; Hygiene</Link></li>
              <li><Link to="/menu" className="footer-link">Daily Rotational Menu</Link></li>
              <li><Link to="/dashboard" className="footer-link">Customer Portal</Link></li>
              <li><Link to="/contact" className="footer-link">Contact &amp; Enquiry</Link></li>
              <li><Link to="/cart" className="footer-link">Your Cart</Link></li>
              <li><a href="/#testimonials" className="footer-link">Customer Reviews</a></li>
            </ul>
          </div>

          {/* Contact */}
          <div className="col-12 col-md-4 col-lg-3">
            <h6 className="footer-heading">Kitchen &amp; Contact</h6>
            <div className="d-flex flex-column gap-3">
              <div className="d-flex align-items-start gap-2">
                <MapPin size={16} className="flex-shrink-0 mt-1" style={{ color: '#FFB37C' }} />
                <span className="footer-contact-item">
                  Phase-8, Industrial Area, Sector 73, Sahibzada Ajit Singh Nagar, Punjab 160071
                </span>
              </div>
              <div className="d-flex align-items-center gap-2">
                <Phone size={16} className="flex-shrink-0" style={{ color: '#FFB37C' }} />
                <a href="tel:+917055711006" className="footer-contact-item fw-semibold">
                  +91 70557 11006
                </a>
              </div>
              <div className="d-flex align-items-center gap-2">
                <Mail size={16} className="flex-shrink-0" style={{ color: '#FFB37C' }} />
                <a href="mailto:dabbaroti0@gmail.com" className="footer-contact-item">
                  dabbaroti0@gmail.com
                </a>
              </div>
            </div>
          </div>

        </div>

        {/* Bottom Copyright Bar */}
        <div className="pt-4 border-top footer-border d-flex flex-column flex-sm-row align-items-center justify-content-between footer-text-muted gap-2" style={{ fontSize: '0.8rem' }}>
          <p className="mb-0">
            © {new Date().getFullYear()} Dabba Roti. All rights reserved.
          </p>
          <p className="mb-0">
            100% Pure Veg Kitchen • Mohali, Punjab
          </p>
        </div>

      </div>
    </footer>
  );
}
