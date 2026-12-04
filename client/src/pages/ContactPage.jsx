import React, { useState } from 'react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import {
  MapPin,
  Phone,
  Mail,
  Clock,
  Send,
  CheckCircle2,
  MessageSquare,
  Building2,
  UtensilsCrossed
} from 'lucide-react';

export default function ContactPage() {
  const { user } = useAuth();
  const toast = useToast();

  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    enquiryType: 'general',
    subject: '',
    message: ''
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.phone || !formData.subject || !formData.message) {
      toast.error('Please fill in all required fields');
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.submitEnquiry(formData);
      if (res.success) {
        toast.success('Enquiry submitted! We will contact you shortly.');
        setSubmitted(true);
        setFormData({
          name: user?.name || '',
          email: user?.email || '',
          phone: user?.phone || '',
          enquiryType: 'general',
          subject: '',
          message: ''
        });
      }
    } catch (err) {
      toast.error(err.message || 'Failed to submit enquiry');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="font-sans py-5">

      {/* Header */}
      <section className="text-center py-5 bg-white border-bottom mb-5">
        <div className="container">
          <span className="badge rounded-pill bg-cream text-roast border px-3 py-1 fw-bold text-uppercase small mb-2">
            We're Here to Help
          </span>
          <h1 className="font-serif display-5 text-roast mb-2">
            Contact Us &amp; General Enquiries
          </h1>
          <p className="text-muted fs-6 col-lg-7 mx-auto mb-0">
            Questions about daily tiffin subscriptions, corporate bulk orders, event catering, or delivery areas in Mohali? Reach out to our kitchen team directly.
          </p>
        </div>
      </section>

      <section className="container mb-5">
        <div className="row g-4">

          {/* Left Contact Cards */}
          <div className="col-12 col-lg-5 d-flex flex-column gap-3">
            <div className="card dr-card p-4">
              <div className="d-flex align-items-start gap-3">
                <div className="rounded-3 bg-cream text-roast p-3 flex-shrink-0">
                  <MapPin size={22} className="text-terracotta" />
                </div>
                <div>
                  <h6 className="font-serif fw-bold text-roast mb-1">Central Kitchen Address</h6>
                  <p className="small text-muted mb-0">
                    Phase-8, Industrial Area, Sector 73,<br />
                    Sahibzada Ajit Singh Nagar, Punjab 160071
                  </p>
                </div>
              </div>
            </div>

            <div className="card dr-card p-4">
              <div className="d-flex align-items-start gap-3">
                <div className="rounded-3 bg-cream text-roast p-3 flex-shrink-0">
                  <Phone size={22} className="text-terracotta" />
                </div>
                <div>
                  <h6 className="font-serif fw-bold text-roast mb-1">Phone &amp; WhatsApp Support</h6>
                  <a href="tel:+917055711006" className="fw-bold text-secondary text-decoration-none d-block mb-1">
                    +91 70557 11006
                  </a>
                  <span className="small text-muted">Available 7:00 AM – 9:30 PM (All Days)</span>
                </div>
              </div>
            </div>

            <div className="card dr-card p-4">
              <div className="d-flex align-items-start gap-3">
                <div className="rounded-3 bg-cream text-roast p-3 flex-shrink-0">
                  <Mail size={22} className="text-terracotta" />
                </div>
                <div>
                  <h6 className="font-serif fw-bold text-roast mb-1">Email Our Team</h6>
                  <a href="mailto:dabbaroti0@gmail.com" className="fw-bold text-secondary text-decoration-none d-block mb-1">
                    dabbaroti0@gmail.com
                  </a>
                  <span className="small text-muted">Average response time: under 2 hours</span>
                </div>
              </div>
            </div>

            <div className="card dr-card bg-roast text-white p-4 border-0">
              <div className="d-flex align-items-center gap-2 mb-2">
                <Building2 size={20} className="text-warning" />
                <h6 className="font-serif fw-bold text-white mb-0">Corporate &amp; Bulk Tiffins</h6>
              </div>
              <p className="small text-white text-opacity-75 mb-2">
                Looking for daily office lunches for 10+ team members or PG/hostel meal tie-ups in Mohali?
              </p>
              <div className="d-flex align-items-center gap-2 small text-warning fw-bold">
                <Clock size={14} />
                <span>Custom corporate pricing available</span>
              </div>
            </div>
          </div>

          {/* Right Enquiry Form */}
          <div className="col-12 col-lg-7">
            <div className="card dr-card p-4 p-md-5 h-100">
              {submitted ? (
                <div className="text-center py-5">
                  <div className="rounded-circle bg-success bg-opacity-10 text-success d-flex align-items-center justify-content-center mx-auto mb-3" style={{ width: '72px', height: '72px' }}>
                    <CheckCircle2 size={38} />
                  </div>
                  <h3 className="font-serif fw-bold text-roast mb-2">Enquiry Received!</h3>
                  <p className="text-muted small col-md-8 mx-auto mb-4">
                    Thank you for reaching out to Dabba Roti. Our kitchen coordinator will call or email you shortly.
                  </p>
                  <button
                    onClick={() => setSubmitted(false)}
                    className="btn btn-roast px-4 py-2 rounded-3 fw-bold small"
                  >
                    Send Another Enquiry
                  </button>
                </div>
              ) : (
                <>
                  <div className="d-flex align-items-center gap-2 mb-1">
                    <MessageSquare size={20} className="text-terracotta" />
                    <h4 className="font-serif fw-bold text-roast mb-0">Send Us an Enquiry</h4>
                  </div>
                  <p className="small text-muted mb-4">
                    Fill out the form below and our team will respond promptly.
                  </p>

                  <form onSubmit={handleSubmit} className="d-flex flex-column gap-3 small">
                    <div className="row g-3">
                      <div className="col-12 col-sm-6">
                        <label className="form-label fw-bold text-dark mb-1">Full Name *</label>
                        <input
                          type="text"
                          required
                          name="name"
                          value={formData.name}
                          onChange={handleChange}
                          placeholder="Your full name"
                          className="form-control rounded-3 bg-light"
                        />
                      </div>
                      <div className="col-12 col-sm-6">
                        <label className="form-label fw-bold text-dark mb-1">Phone Number *</label>
                        <input
                          type="tel"
                          required
                          name="phone"
                          value={formData.phone}
                          onChange={handleChange}
                          placeholder="+91 70557 11006"
                          className="form-control rounded-3 bg-light"
                        />
                      </div>
                    </div>

                    <div className="row g-3">
                      <div className="col-12 col-sm-6">
                        <label className="form-label fw-bold text-dark mb-1">Email Address *</label>
                        <input
                          type="email"
                          required
                          name="email"
                          value={formData.email}
                          onChange={handleChange}
                          placeholder="you@example.com"
                          className="form-control rounded-3 bg-light"
                        />
                      </div>
                      <div className="col-12 col-sm-6">
                        <label className="form-label fw-bold text-dark mb-1">Enquiry Type</label>
                        <select
                          name="enquiryType"
                          value={formData.enquiryType}
                          onChange={handleChange}
                          className="form-select rounded-3 bg-light fw-semibold"
                        >
                          <option value="general">General Question</option>
                          <option value="corporate">Corporate / Office Bulk Tiffins</option>
                          <option value="catering">Event / Party Catering</option>
                          <option value="feedback">Feedback / Support</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="form-label fw-bold text-dark mb-1">Subject *</label>
                      <input
                        type="text"
                        required
                        name="subject"
                        value={formData.subject}
                        onChange={handleChange}
                        placeholder="e.g. Monthly tiffin delivery in Sector 70, Mohali"
                        className="form-control rounded-3 bg-light"
                      />
                    </div>

                    <div>
                      <label className="form-label fw-bold text-dark mb-1">Message *</label>
                      <textarea
                        rows={4}
                        required
                        name="message"
                        value={formData.message}
                        onChange={handleChange}
                        placeholder="Share your requirements, meal count, preferred start date, or question..."
                        className="form-control rounded-3 bg-light"
                      ></textarea>
                    </div>

                    <button
                      type="submit"
                      disabled={submitting}
                      className="btn btn-terracotta py-2 rounded-3 fw-bold d-inline-flex align-items-center justify-content-center gap-2 mt-2"
                    >
                      <Send size={16} />
                      <span>{submitting ? 'Submitting...' : 'Submit Enquiry'}</span>
                    </button>
                  </form>
                </>
              )}
            </div>
          </div>

        </div>
      </section>

    </div>
  );
}

