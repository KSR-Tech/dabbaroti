import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../services/api';
import PlanCard from '../components/PlanCard';
import {
  Sparkles,
  ArrowRight,
  CheckCircle2,
  Clock,
  ShieldCheck,
  Star,
  Quote,
  ChevronRight,
  UtensilsCrossed,
  Flame,
  ExternalLink
} from 'lucide-react';

export default function HomePage() {
  const [plans, setPlans] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [plansRes, reviewsRes] = await Promise.all([
          api.getPlans(),
          api.getReviews()
        ]);
        if (plansRes.success) setPlans(plansRes.data || []);
        if (reviewsRes.success) setReviews(reviewsRes.data || []);
      } catch (err) {
        console.error('Home data load error:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  return (
    <div className="font-sans">

      {/* 1. HERO SECTION */}
      <section className="py-5 position-relative hero-section">
        <div className="container py-lg-2">
          <div className="row align-items-center g-5">

            {/* Left Hero Content */}
            <div className="col-12 col-lg-7 text-center text-lg-start">

              {/* Location Pill */}
              <div className="d-flex align-items-center justify-content-center justify-content-lg-start mb-3">
                <div className="badge rounded-pill bg-cream text-roast border px-3 py-2 fw-bold d-inline-flex align-items-center gap-2">
                  <Sparkles size={14} className="text-secondary" />
                  <span>Mohali's Premier Daily Home Tiffin Service</span>
                </div>
              </div>

              <h1 className="font-serif display-5 text-roast lh-sm mb-2">
                Bringing Back the Nostalgia of <span className="text-terracotta">Maa Ke Haath Ka Khana</span>
              </h1>
              <p className="font-serif fst-italic text-secondary fw-bold fs-5 mb-3">
                "A Taste You'll Keep Coming Back For!"
              </p>

              <p className="text-muted fs-6 mb-4 col-lg-11 mx-auto mx-lg-0 leading-relaxed">
                Living away from home shouldn't mean compromising on healthy, delicious food. Dabba Roti was born from a simple thought: bringing the warmth, purity, and taste of Maa Ke Haath Ka Khana to every meal.
              </p>
              <p className="text-muted fs-6 mb-4 col-lg-11 mx-auto mx-lg-0 leading-relaxed">  We prepare fresh meals using farm-fresh vegetables, pure desi cow ghee, and cold-pressed oils, with no artificial colours, preservatives, or soda. Honest, wholesome food that feels just like home.</p>

              {/* USP Pill Chips */}
              <div className="d-flex flex-wrap gap-2 mb-4 justify-content-center justify-content-lg-start">
                <span className="hero-usp-pill">
                  <CheckCircle2 size={15} className="text-success" />
                  100% Whole Wheat Rotis
                </span>
                <span className="hero-usp-pill">
                  <CheckCircle2 size={15} className="text-success" />
                  Pure Cow Desi Ghee
                </span>
                <span className="hero-usp-pill">
                  <CheckCircle2 size={15} className="text-success" />
                  Zero Preservatives
                </span>
              </div>

              {/* Hero Action Buttons */}
              <div className="d-flex flex-column flex-sm-row align-items-center justify-content-center justify-content-lg-start gap-3 mb-4">
                <Link to="/plans" className="btn btn-roast btn-lg rounded-4 px-4 py-3 fw-bold d-flex align-items-center justify-content-center gap-2 cta-btn-responsive shadow-sm">
                  <span>Explore Tiffin Plans</span>
                  <ArrowRight size={18} />
                </Link>

                <Link to="/custom-plan" className="btn btn-outline-roast btn-lg rounded-4 px-4 py-3 fw-bold d-flex align-items-center justify-content-center gap-2 cta-btn-responsive">
                  <Sparkles size={18} className="text-secondary" />
                  <span>Build Custom Plan</span>
                </Link>
              </div>

              {/* Social Proof Stat Bar */}
              <div className="hero-stat-bar">
                <div>
                  <div className="fs-4 text-roast font-serif lh-1">4,500+</div>
                  <span className="small text-muted">Daily Patrons</span>
                </div>
                <div className="vr opacity-25"></div>
                <div>
                  <div className="fs-4 text-roast font-serif lh-1">4.9 ★</div>
                  <span className="small text-muted">Customer Rating</span>
                </div>
                <div className="vr opacity-25"></div>
                <div>
                  <div className="fs-4 text-roast font-serif lh-1">100%</div>
                  <span className="small text-muted">Freshly Cooked Daily</span>
                </div>
              </div>

            </div>

            {/* Right Hero Visual Cards */}
            <div className="col-12 col-lg-5">
              <div className="mx-auto" style={{ maxWidth: '440px' }}>

                {/* Main Food Photo */}
                <div className="card dr-card hero-card-media overflow-hidden shadow-lg border-4 border-white position-relative">
                  {/* Floating Circular Seal */}
                  <div className="position-absolute top-0 end-0 m-3 z-2 logo-badge shadow-lg" style={{ width: '56px', height: '56px', borderWidth: '3px' }}>
                    <img src="/logo.jpg" alt="Dabba Roti Seal" />
                  </div>

                  <img
                    src="https://images.unsplash.com/photo-1589778655375-3e622a9fc91c?q=80&w=2031&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D"
                    alt="Authentic Dabba Roti Home Style Thali Tiffin"
                    className="w-100 h-100 object-fit-cover"
                  />

                  <div className="position-absolute bottom-0 start-0 w-100 p-4 text-white" style={{ background: 'linear-gradient(to top, rgba(0,0,0,0.9) 0%, rgba(0,0,0,0.4) 65%, transparent 100%)' }}>
                    <span className="badge bg-terracotta text-white fw-bold mb-2 text-uppercase px-3 py-1">
                      Today's Kitchen Special
                    </span>
                    <h4 className="font-serif fw-bold text-white mb-1 fs-5">
                      Desi Ghee Phulkas &amp; Shahi Paneer Thali
                    </h4>
                    <p className="small text-white text-opacity-75 mb-0">
                      4 Soft Rotis • Yellow Dal Tadka • Seasonal Sabzi • Jeera Rice
                    </p>
                  </div>
                </div>

                {/* Companion Monthly Plan Highlight Card */}
                <Link
                  to="/plans"
                  className="mt-3 bg-white p-3 rounded-4 shadow-sm border d-flex align-items-center justify-content-between gap-3 text-decoration-none dr-card"
                >
                  <div className="d-flex align-items-center gap-3">
                    <div className="rounded-4 bg-cream text-roast fs-6 font-serif d-flex align-items-center justify-content-center flex-shrink-0" style={{ width: '60px', height: '60px' }}>
                      ₹4.5k
                    </div>
                    <div>
                      <div className="d-flex align-items-center gap-2 mb-1">
                        <h6 className="fw-bold text-dark mb-0 small">Monthly 2-Meal Plan</h6>
                        <span className="badge rounded-pill bg-leaf-light text-leaf fw-bold" style={{ fontSize: '0.65rem' }}>
                          Bestseller
                        </span>
                      </div>
                      <span className="text-muted small d-block">
                        Lunch + Dinner • <strong className="text-secondary">Just ₹80/meal</strong>
                      </span>
                    </div>
                  </div>
                  <span className="btn btn-sm btn-cream rounded-3 text-roast fw-bold px-2 py-1 d-inline-flex align-items-center gap-1 flex-shrink-0">
                    <ArrowRight size={16} className="text-terracotta" />
                  </span>
                </Link>

              </div>
            </div>

          </div>
        </div>
      </section>

      {/* 2. HOW IT WORKS */}
      <section className="py-5 bg-white border-top border-bottom">
        <div className="container py-4">
          <div className="text-center section-intro mx-auto mb-5">
            <span className="badge rounded-pill bg-cream text-roast border px-3 py-1 fw-bold text-uppercase small mb-2">
              Seamless Daily Experience
            </span>
            <h2 className="font-serif fw-bold text-roast fs-2">
              How Dabba Roti Works
            </h2>
            <p className="text-muted small mb-0">
              Enjoying pure home-cooked meals every day is as simple as 1, 2, 3.
            </p>
          </div>

          <div className="row g-4">
            <div className="col-12 col-md-4">
              <div className="card dr-card h-100 p-4 text-center bg-cream-card border-0">
                <div className="rounded-4 bg-roast text-white fs-3 fw-bold font-serif d-flex align-items-center justify-content-center mx-auto mb-3 shadow-sm" style={{ width: '64px', height: '64px' }}>
                  1
                </div>
                <h5 className="font-serif fw-bold text-roast mb-2">Choose Your Plan</h5>
                <p className="text-muted small mb-0">
                  Pick from flexible Weekly or Monthly subscriptions (2 or 3 meals/day), or craft your personalized custom diet.
                </p>
              </div>
            </div>

            <div className="col-12 col-md-4">
              <div className="card dr-card h-100 p-4 text-center bg-cream-card border-0">
                <div className="rounded-4 bg-terracotta text-white fs-3 fw-bold font-serif d-flex align-items-center justify-content-center mx-auto mb-3 shadow-sm" style={{ width: '64px', height: '64px' }}>
                  2
                </div>
                <h5 className="font-serif fw-bold text-roast mb-2">Select Dates &amp; Slots</h5>
                <p className="text-muted small mb-0">
                  Choose your start date, meal delivery windows (breakfast, lunch, dinner), and special spice or dietary preferences.
                </p>
              </div>
            </div>

            <div className="col-12 col-md-4">
              <div className="card dr-card h-100 p-4 text-center bg-cream-card border-0">
                <div className="rounded-4 bg-leaf text-white fs-3 fw-bold font-serif d-flex align-items-center justify-content-center mx-auto mb-3 shadow-sm" style={{ width: '64px', height: '64px' }}>
                  3
                </div>
                <h5 className="font-serif fw-bold text-roast mb-2">Hot Doorstep Delivery</h5>
                <p className="text-muted small mb-0">
                  Our courteous delivery fleet brings piping hot, untouched food boxes directly to your home or desk right on time.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. POPULAR TIFFIN PLANS SHOWCASE */}
      <section className="py-5">
        <div className="container py-4">
          <div className="d-flex flex-column flex-md-row align-items-md-end justify-content-between mb-5 gap-3">
            <div>
              <span className="badge rounded-pill bg-cream text-roast border px-3 py-1 fw-bold text-uppercase small mb-2">
                Affordable Daily Dining
              </span>
              <h2 className="font-serif fw-bold text-roast fs-2 mb-1">
                Popular Subscription Plans
              </h2>
              <p className="text-muted small mb-0">
                Choose a weekly or monthly subscription with free pause and resume flexibility.
              </p>
            </div>
            <Link to="/plans" className="btn btn-outline-roast fw-bold small rounded-3 d-inline-flex align-items-center gap-2">
              <span>View All Plans &amp; Pricing</span>
              <ChevronRight size={16} />
            </Link>
          </div>

          <div className="row g-4">
            {loading ? (
              [1, 2, 3, 4].map((i) => (
                <div key={i} className="col-12 col-md-6 col-xl-3">
                  <div className="card dr-card placeholder-glow" style={{ height: '480px' }}></div>
                </div>
              ))
            ) : (
              plans.slice(0, 4).map((plan) => (
                <div key={plan._id} className="col-12 col-md-6 col-xl-3">
                  <PlanCard plan={plan} isFeatured={plan.isPopular} />
                </div>
              ))
            )}
          </div>

          {/* Custom Plan Callout Banner */}
          <div className="card dr-card bg-roast text-white rounded-4 p-4 p-md-5 mt-5 border-0 shadow-lg">
            <div className="row align-items-center g-4">
              <div className="col-12 col-lg-8 text-center text-lg-start">
                <span className="badge rounded-pill bg-terracotta text-white px-3 py-1 fw-bold text-uppercase small mb-2">
                  Tailored Daily Schedule
                </span>
                <h3 className="font-serif fw-bold text-white fs-2 mb-2">
                  Need a Custom Meal Schedule or Special Diet?
                </h3>
                <p className="text-white text-opacity-75 small mb-0" style={{ maxWidth: '620px' }}>
                  Choose specific days (e.g. Mon–Fri only), Jain meals (no onion-garlic), high protein diets, or custom breakfast/dinner pairings with live dynamic pricing!
                </p>
              </div>
              <div className="col-12 col-lg-4 text-center text-lg-end">
                <Link to="/custom-plan" className="btn btn-terracotta rounded-4 px-4 py-3 fw-bold d-inline-flex align-items-center gap-2">
                  <span>Build Custom Plan</span>
                  <ArrowRight size={18} />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. TODAY'S ROTATIONAL MENU PREVIEW */}
      <section className="py-5 bg-white border-top border-bottom">
        <div className="container py-4">
          <div className="text-center section-intro mx-auto mb-5">
            <span className="badge rounded-pill bg-cream text-roast border px-3 py-1 fw-bold text-uppercase small mb-2">
              Rotational Daily Menu
            </span>
            <h2 className="font-serif fw-bold text-roast fs-2">
              What's Cooking Today?
            </h2>
            <p className="text-muted small mb-0">
              Every day brings a fresh variety of North Indian dishes prepared with love.
            </p>
          </div>

          <div className="row g-4">

            {/* Breakfast */}
            <div className="col-12 col-md-4">
              <div className="card dr-card h-100 overflow-hidden">
                <div style={{ height: '180px', overflow: 'hidden' }}>
                  <img
                    src="https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=600&q=80"
                    alt="Breakfast"
                    className="w-100 h-100 object-fit-cover"
                  />
                </div>
                <div className="card-body p-4 d-flex flex-column justify-content-between">
                  <div>
                    <span className="badge rounded-pill bg-cream text-roast border small fw-bold mb-2">
                      Breakfast (7:30 - 8:30 AM)
                    </span>
                    <h5 className="font-serif fw-bold text-roast mb-1">Indori Poha with Sev &amp; Jalebi</h5>
                    <p className="small text-muted mb-0">Steamed flattened rice cooked with fennel, mustard seeds and crunchy sev.</p>
                  </div>
                  <div className="d-flex align-items-center justify-content-between pt-3 border-top mt-3 small">
                    <span className="fw-bold text-dark">280 kcal</span>
                    <Link to="/menu" className="fw-bold text-secondary text-decoration-none">View Menu →</Link>
                  </div>
                </div>
              </div>
            </div>

            {/* Lunch */}
            <div className="col-12 col-md-4">
              <div className="card dr-card h-100 overflow-hidden">
                <div style={{ height: '180px', overflow: 'hidden' }}>
                  <img
                    src="https://images.unsplash.com/photo-1626777552726-4a6b54c97e46?auto=format&fit=crop&w=600&q=80"
                    alt="Lunch"
                    className="w-100 h-100 object-fit-cover"
                  />
                </div>
                <div className="card-body p-4 d-flex flex-column justify-content-between">
                  <div>
                    <span className="badge rounded-pill bg-cream text-roast border small fw-bold mb-2">
                      Lunch (12:00 - 1:30 PM)
                    </span>
                    <h5 className="font-serif fw-bold text-roast mb-1">Shahi Paneer &amp; Dal Tadka Thali</h5>
                    <p className="small text-muted mb-0">4 Phulkas with pure ghee, cottage cheese curry, yellow dal tadka &amp; jeera rice.</p>
                  </div>
                  <div className="d-flex align-items-center justify-content-between pt-3 border-top mt-3 small">
                    <span className="fw-bold text-dark">580 kcal</span>
                    <Link to="/menu" className="fw-bold text-secondary text-decoration-none">View Menu →</Link>
                  </div>
                </div>
              </div>
            </div>

            {/* Dinner */}
            <div className="col-12 col-md-4">
              <div className="card dr-card h-100 overflow-hidden">
                <div style={{ height: '180px', overflow: 'hidden' }}>
                  <img
                    src="https://images.unsplash.com/photo-1610057099443-fde8c4d50f91?auto=format&fit=crop&w=600&q=80"
                    alt="Dinner"
                    className="w-100 h-100 object-fit-cover"
                  />
                </div>
                <div className="card-body p-4 d-flex flex-column justify-content-between">
                  <div>
                    <span className="badge rounded-pill bg-cream text-roast border small fw-bold mb-2">
                      Dinner (7:30 - 9:00 PM)
                    </span>
                    <h5 className="font-serif fw-bold text-roast mb-1">Palak Corn &amp; Panchmel Dal Box</h5>
                    <p className="small text-muted mb-0">Creamy spinach corn gravy, five-lentil light dal, 4 rotis and vegetable pulao.</p>
                  </div>
                  <div className="d-flex align-items-center justify-content-between pt-3 border-top mt-3 small">
                    <span className="fw-bold text-dark">460 kcal</span>
                    <Link to="/menu" className="fw-bold text-secondary text-decoration-none">View Menu →</Link>
                  </div>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* 5. CUSTOMER TESTIMONIALS */}
      <section className="py-5" id="testimonials">
        <div className="container py-4">
          <div className="text-center section-intro mx-auto mb-5">
            <span className="badge rounded-pill bg-cream text-roast border px-3 py-1 fw-bold text-uppercase small mb-2">
              Real Customer Stories
            </span>
            <h2 className="font-serif fw-bold text-roast fs-2">
              Why Customers Love Dabba Roti
            </h2>
            <p className="text-muted small mb-0">
              Read reviews from professionals, students, and families across Mohali.
            </p>
          </div>

          <div className="row g-4">
            {reviews.map((rev) => (
              <div key={rev._id} className="col-12 col-md-4">
                <div className="card dr-card h-100 p-4 d-flex flex-column justify-content-between">
                  <div>
                    <div className="d-flex align-items-center gap-1 text-warning mb-3">
                      {[...Array(rev.rating || 5)].map((_, i) => (
                        <Star key={i} size={16} fill="#D97706" />
                      ))}
                    </div>
                    <Quote size={28} className="text-muted text-opacity-25 mb-2" />
                    <p className="small text-dark fst-italic leading-relaxed mb-4">
                      "{rev.comment}"
                    </p>
                  </div>

                  <div className="d-flex align-items-center gap-3 pt-3 border-top mt-auto">
                    <img
                      src={rev.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=120&q=80'}
                      alt={rev.name}
                      className="rounded-circle border"
                      style={{ width: '40px', height: '40px', objectFit: 'cover' }}
                    />
                    <div>
                      <h6 className="fw-bold text-roast mb-0 small">{rev.name}</h6>
                      <span className="text-secondary small fw-semibold" style={{ fontSize: '0.75rem' }}>{rev.planName}</span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* BULK ORDER SISTER BRAND HIGHLIGHT (CHULA ROTI) */}
      <section className="py-4">
        <div className="container">
          <div className="card dr-card bg-cream-card border border-terracotta border-opacity-25 p-4 p-md-5 shadow-sm">
            <div className="row align-items-center g-4">
              <div className="col-12 col-lg-8 text-center text-lg-start">
                <div className="d-inline-flex align-items-center gap-2 badge rounded-pill bg-cream text-terracotta border px-3 py-2 fw-bold text-uppercase mb-2" style={{ fontSize: '0.7rem' }}>
                  <Flame size={14} aria-hidden="true" />
                  <span>Sister Kitchen • Bulk &amp; Event Catering</span>
                </div>
                <h3 className="font-serif fw-bold text-roast mb-2">
                  Ordering for a Party, Office, or Bulk Event?
                </h3>
                <p className="text-muted small mb-0 col-lg-10 mx-auto mx-lg-0 leading-relaxed">
                  For large group orders, corporate lunches, family gatherings, and fresh bulk chula rotis, visit our dedicated bulk-order platform <strong className="text-roast">Chula Roti</strong>.
                </p>
              </div>
              <div className="col-12 col-lg-4 text-center text-lg-end">
                <a
                  href="https://chularoti.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-terracotta btn-lg rounded-4 px-4 py-3 fw-bold d-inline-flex align-items-center justify-content-center gap-2 cta-btn-responsive shadow-sm"
                >
                  <span>Visit Chula Roti</span>
                  <ExternalLink size={18} aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. BOTTOM CTA */}
      <section className="py-5">
        <div className="container">
          <div className="card dr-card bg-terracotta text-white rounded-4 p-3 p-lg-5 p-md-4
           text-center shadow-lg border-0">
            <div className="col-lg-8 mx-auto">
              <h2 className="font-serif display-5 text-white mb-3">
                Ready for Wholesome Home Meals Every Day?
              </h2>
              <p className="lead text-white text-opacity-75 fs-6 mb-4">
                Join thousands of happy eaters who never worry about what to cook or eat. Select your plan now and get your first hot dabba delivered tomorrow!
              </p>
              <div className="d-flex flex-column flex-sm-row align-items-center justify-content-center gap-3">
                <Link to="/plans" className="btn btn-roast rounded-4 px-4 py-3 fw-bold cta-btn-responsive">
                  Explore Tiffin Plans
                </Link>
                <Link to="/custom-plan" className="btn btn-outline-light rounded-4 px-4 py-3 fw-bold cta-btn-responsive">
                  Customize Your Own Meal
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

    </div>
  );
}
