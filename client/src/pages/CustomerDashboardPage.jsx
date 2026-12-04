import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import {
  Calendar,
  ShoppingBag,
  Sliders,
  User,
  RefreshCw,
  PauseCircle,
  PlayCircle,
  Plus,
  MapPin,
  Truck,
  CreditCard,
  Bell,
  CheckCircle2,
  CheckCheck
} from 'lucide-react';

export default function CustomerDashboardPage() {
  const { user, refreshProfile } = useAuth();
  const toast = useToast();
  const [searchParams, setSearchParams] = useSearchParams();

  const [activeTab, setActiveTab] = useState(searchParams.get('tab') || 'subscriptions');
  const [subscriptions, setSubscriptions] = useState([]);
  const [orders, setOrders] = useState([]);
  const [customRequests, setCustomRequests] = useState([]);
  const [deliveries, setDeliveries] = useState([]);
  const [payments, setPayments] = useState([]);
  const [paymentSummary, setPaymentSummary] = useState({ totalBilled: 0, totalPaid: 0, pendingBalance: 0 });
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  const [showAddressModal, setShowAddressModal] = useState(false);
  const [newAddress, setNewAddress] = useState({ street: '', area: '', pincode: '', landmark: '' });

  useEffect(() => {
    const tabParam = searchParams.get('tab');
    if (tabParam) setActiveTab(tabParam);
  }, [searchParams]);

  const handleTabChange = (tabId) => {
    setActiveTab(tabId);
    setSearchParams(tabId === 'subscriptions' ? {} : { tab: tabId });
  };

  const loadDashboardData = async () => {
    setLoading(true);
    try {
      const results = await Promise.allSettled([
        api.getMySubscriptions(),
        api.getMyOrders(),
        api.getMyCustomRequests(),
        api.getMyDeliveries(),
        api.getMyPayments(),
        api.getNotifications()
      ]);

      const val = (idx) => (results[idx]?.status === 'fulfilled' && results[idx].value?.success ? results[idx].value : null);

      if (val(0)) setSubscriptions(val(0).data || []);
      if (val(1)) setOrders(val(1).data || []);
      if (val(2)) setCustomRequests(val(2).data || []);
      if (val(3)) setDeliveries(val(3).data || []);
      if (val(4)) {
        setPayments(val(4).data || []);
        if (val(4).summary) setPaymentSummary(val(4).summary);
      }
      if (val(5)) setNotifications(val(5).data || []);
    } catch (err) {
      console.error('Failed to load customer dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboardData();
  }, []);

  const handlePause = async (subId) => {
    const reason = prompt('Please mention the reason for pausing (e.g. Out of station for 3 days):');
    if (reason === null) return;

    try {
      const res = await api.pauseSubscription(subId, { reason });
      if (res.success) {
        toast.success('Subscription paused. Days will be automatically preserved.');
        loadDashboardData();
      }
    } catch (err) {
      toast.error(err.message || 'Could not pause subscription');
    }
  };

  const handleResume = async (subId) => {
    try {
      const res = await api.resumeSubscription(subId);
      if (res.success) {
        toast.success('Subscription resumed! Your hot tiffins will resume tomorrow.');
        loadDashboardData();
      }
    } catch (err) {
      toast.error(err.message || 'Could not resume subscription');
    }
  };

  const handleCancel = async (subId) => {
    if (!window.confirm('Are you sure you want to cancel this subscription?')) return;
    try {
      const res = await api.cancelSubscription(subId);
      if (res.success) {
        toast.info('Subscription has been cancelled.');
        loadDashboardData();
      }
    } catch (err) {
      toast.error(err.message || 'Could not cancel subscription');
    }
  };

  const handleAddAddress = async (e) => {
    e.preventDefault();
    if (!newAddress.street || !newAddress.pincode) {
      toast.error('Street and pincode are required');
      return;
    }
    try {
      const res = await api.addAddress(newAddress);
      if (res.success) {
        toast.success('Address added successfully');
        setShowAddressModal(false);
        setNewAddress({ street: '', area: '', pincode: '', landmark: '' });
        refreshProfile();
      }
    } catch (err) {
      toast.error(err.message || 'Could not add address');
    }
  };

  return (
    <div className="container py-5 font-sans">

      {/* Banner */}
      <div className="card dr-card bg-roast text-white p-4 p-md-5 mb-4 shadow-lg border-0">
        <div className="d-flex flex-column flex-md-row justify-content-between align-items-start align-items-md-center gap-3">
          <div className="d-flex align-items-center gap-3">
            <div className="rounded-circle bg-secondary text-white fs-3 fw-bold d-flex align-items-center justify-content-center shadow" style={{ width: '64px', height: '64px' }}>
              {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
            </div>
            <div>
              <span className="badge rounded-pill bg-terracotta text-white px-3 py-1 fw-bold text-uppercase small mb-1">
                Customer Portal
              </span>
              <h3 className="font-serif fw-bold text-white mb-0">Namaste, {user?.name}!</h3>
              <span className="text-white text-opacity-75 small">{user?.email} • {user?.phone}</span>
            </div>
          </div>

          <button
            onClick={loadDashboardData}
            className="btn btn-outline-light btn-sm rounded-pill px-3 py-1 fw-bold d-flex align-items-center gap-2"
          >
            <RefreshCw size={14} className={loading ? 'spinner-border spinner-border-sm' : ''} />
            <span>Sync Live Data</span>
          </button>
        </div>
      </div>

      {/* Navigation Pills */}
      <div className="d-flex flex-wrap gap-2 mb-4">
        {[
          { id: 'subscriptions', label: `Active Plans (${subscriptions.length})`, icon: Calendar },
          { id: 'deliveries', label: `Deliveries (${deliveries.length})`, icon: Truck },
          { id: 'payments', label: `Payments & Balance`, icon: CreditCard },
          { id: 'orders', label: `Orders (${orders.length})`, icon: ShoppingBag },
          { id: 'custom_requests', label: `Custom Requests (${customRequests.length})`, icon: Sliders },
          { id: 'notifications', label: `Notifications (${notifications.filter(n => !n.isRead).length})`, icon: Bell },
          { id: 'profile', label: 'Addresses & Profile', icon: User }
        ].map((tab) => {
          const Icon = tab.icon;
          const isCurrent = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => handleTabChange(tab.id)}
              className={`btn btn-sm rounded-pill px-3 py-2 fw-bold d-flex align-items-center gap-2 ${isCurrent ? 'btn-roast' : 'btn-light border text-dark'
                }`}
            >
              <Icon size={16} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab 1: Subscriptions */}
      {activeTab === 'subscriptions' && (
        <div className="row g-4">
          {subscriptions.length === 0 ? (
            <div className="col-12">
              <div className="card dr-card p-5 text-center my-3">
                <Calendar size={48} className="text-muted mx-auto mb-3" />
                <h4 className="font-serif fw-bold text-roast">No Active Subscriptions</h4>
                <p className="text-muted small mb-0">You don't have any ongoing meal plans yet. Explore our weekly and monthly plans to begin.</p>
              </div>
            </div>
          ) : (
            subscriptions.map((sub) => (
              <div key={sub._id} className="col-12 col-md-6">
                <div className="card dr-card p-4 h-100 d-flex flex-column justify-content-between">
                  <div>
                    <div className="d-flex justify-content-between align-items-start mb-2">
                      <div>
                        <span className="badge rounded-pill bg-cream text-roast border small fw-bold text-uppercase mb-1">
                          {sub.planType} Subscription
                        </span>
                        <h5 className="font-serif fw-bold text-roast mb-0">{sub.planTitle}</h5>
                        <span className="font-monospace text-muted small" style={{ fontSize: '0.7rem' }}>{sub.subscriptionNumber}</span>
                      </div>
                      <span className={`badge rounded-pill text-uppercase px-2 py-1 fw-bold ${sub.status === 'active' ? 'bg-success bg-opacity-10 text-success' : 'bg-warning bg-opacity-10 text-warning'
                        }`}>
                        ● {sub.status}
                      </span>
                    </div>

                    <div className="row g-2 p-3 rounded-3 bg-light border my-3 small">
                      <div className="col-6">
                        <span className="text-muted d-block" style={{ fontSize: '0.7rem' }}>Start Date:</span>
                        <strong className="text-dark">{new Date(sub.startDate).toLocaleDateString()}</strong>
                      </div>
                      <div className="col-6">
                        <span className="text-muted d-block" style={{ fontSize: '0.7rem' }}>Valid Until:</span>
                        <strong className="text-dark">{new Date(sub.endDate).toLocaleDateString()}</strong>
                      </div>
                    </div>

                    <div className="small text-muted d-flex flex-column gap-1 mb-3">
                      <div><strong>Meals:</strong> {sub.mealsPerDay} Meals/Day ({sub.selectedMeals?.join(' + ')})</div>
                      <div><strong>Address:</strong> {sub.deliveryAddress?.street || 'Mohali'}</div>
                    </div>

                    {(() => {
                      const totalDays = sub.totalDays || 30;
                      const remaining = sub.remainingDays ?? totalDays;
                      const delivered = Math.max(0, totalDays - remaining);
                      const pct = Math.min(100, Math.round((delivered / totalDays) * 100));
                      return (
                        <div className="p-3 rounded-3 bg-cream border mb-3">
                          <div className="d-flex justify-content-between align-items-center small fw-bold mb-1">
                            <span className="text-roast">Tiffin Progress: {delivered}/{totalDays} Days Delivered</span>
                            <span className="text-secondary">{remaining} Left</span>
                          </div>
                          <div className="progress" style={{ height: '8px' }}>
                            <div
                              className="progress-bar bg-success"
                              role="progressbar"
                              style={{ width: `${pct}%` }}
                              aria-valuenow={pct}
                              aria-valuemin="0"
                              aria-valuemax="100"
                            ></div>
                          </div>
                        </div>
                      );
                    })()}

                    {sub.pauseHistory?.length > 0 && (
                      <div className="p-2 bg-warning bg-opacity-10 text-dark rounded-2 small mb-3" style={{ fontSize: '0.75rem' }}>
                        <strong>Last Pause:</strong> {sub.pauseHistory[sub.pauseHistory.length - 1].reason}
                      </div>
                    )}
                  </div>

                  <div className="d-flex gap-2 pt-3 border-top mt-auto">
                    {sub.status === 'active' ? (
                      <button
                        onClick={() => handlePause(sub._id)}
                        className="btn btn-sm btn-outline-warning text-dark flex-grow-1 fw-bold rounded-3 d-flex align-items-center justify-content-center gap-1"
                      >
                        <PauseCircle size={14} />
                        <span>Pause Plan</span>
                      </button>
                    ) : sub.status === 'paused' ? (
                      <button
                        onClick={() => handleResume(sub._id)}
                        className="btn btn-sm btn-success flex-grow-1 fw-bold rounded-3 d-flex align-items-center justify-content-center gap-1"
                      >
                        <PlayCircle size={14} />
                        <span>Resume Plan</span>
                      </button>
                    ) : null}

                    {sub.status !== 'cancelled' && (
                      <button
                        onClick={() => handleCancel(sub._id)}
                        className="btn btn-sm btn-outline-danger rounded-3"
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Tab 1b: Delivery History */}
      {activeTab === 'deliveries' && (
        <div className="card dr-card overflow-hidden">
          <div className="card-header bg-white p-3 border-bottom d-flex justify-content-between align-items-center">
            <h5 className="font-serif fw-bold text-roast mb-0 fs-6">Daily Tiffin Delivery History</h5>
            <span className="badge bg-light text-dark border small">{deliveries.length} Records</span>
          </div>
          {deliveries.length === 0 ? (
            <div className="p-5 text-center text-muted small">
              <Truck size={40} className="text-muted mx-auto mb-2" />
              <p className="mb-0">No delivery records logged yet. Your daily tiffin deliveries will appear here once dispatched.</p>
            </div>
          ) : (
            <div className="table-responsive">
              <table className="table table-hover align-middle small mb-0">
                <thead className="table-light">
                  <tr className="text-roast fw-bold">
                    <th className="py-3 px-3">Date</th>
                    <th className="py-3 px-3">Meal</th>
                    <th className="py-3 px-3">Status</th>
                    <th className="py-3 px-3">Notes</th>
                  </tr>
                </thead>
                <tbody>
                  {deliveries.map((del) => (
                    <tr key={del._id || del.id}>
                      <td className="py-3 px-3 fw-bold text-dark">{new Date(del.deliveryDate).toLocaleDateString()}</td>
                      <td className="py-3 px-3 text-capitalize fw-semibold">{del.mealType}</td>
                      <td className="py-3 px-3">
                        <span className={`badge rounded-pill text-uppercase px-2 py-1 fw-bold ${
                          del.status === 'delivered'
                            ? 'bg-success bg-opacity-10 text-success'
                            : del.status === 'skipped'
                              ? 'bg-warning bg-opacity-10 text-warning'
                              : del.status === 'missed'
                                ? 'bg-danger bg-opacity-10 text-danger'
                                : 'bg-secondary bg-opacity-10 text-secondary'
                        }`}>
                          {del.status}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-muted">{del.adminNotes || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Tab 1c: Payments & Monthly Pending Balance */}
      {activeTab === 'payments' && (
        <div className="d-flex flex-column gap-4">
          <div className="row g-3">
            <div className="col-12 col-md-4">
              <div className="card dr-card p-4">
                <span className="small text-muted fw-bold text-uppercase mb-1" style={{ fontSize: '0.7rem' }}>Total Billed</span>
                <div className="fs-2 text-roast font-serif">₹{paymentSummary.totalBilled.toLocaleString()}</div>
              </div>
            </div>
            <div className="col-12 col-md-4">
              <div className="card dr-card p-4">
                <span className="small text-muted fw-bold text-uppercase mb-1" style={{ fontSize: '0.7rem' }}>Total Paid</span>
                <div className="fs-2 text-success font-serif">₹{paymentSummary.totalPaid.toLocaleString()}</div>
              </div>
            </div>
            <div className="col-12 col-md-4">
              <div className="card dr-card p-4">
                <span className="small text-muted fw-bold text-uppercase mb-1" style={{ fontSize: '0.7rem' }}>Monthly Pending Balance</span>
                <div className={`fs-2 font-serif ${paymentSummary.pendingBalance > 0 ? 'text-danger' : 'text-success'}`}>
                  ₹{paymentSummary.pendingBalance.toLocaleString()}
                </div>
              </div>
            </div>
          </div>

          <div className="card dr-card overflow-hidden">
            <div className="card-header bg-white p-3 border-bottom d-flex justify-content-between align-items-center">
              <h5 className="font-serif fw-bold text-roast mb-0 fs-6">Payment Transactions</h5>
              <span className="badge bg-light text-dark border small">{payments.length} Payments</span>
            </div>
            {payments.length === 0 ? (
              <div className="p-5 text-center text-muted small">No captured payment transactions yet.</div>
            ) : (
              <div className="table-responsive">
                <table className="table table-hover align-middle small mb-0">
                  <thead className="table-light">
                    <tr className="text-roast fw-bold">
                      <th className="py-3 px-3">Date</th>
                      <th className="py-3 px-3">Order ID</th>
                      <th className="py-3 px-3">Method</th>
                      <th className="py-3 px-3">Amount</th>
                      <th className="py-3 px-3">Reference</th>
                      <th className="py-3 px-3">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {payments.map((pay) => (
                      <tr key={pay._id || pay.id}>
                        <td className="py-3 px-3 text-muted">{new Date(pay.createdAt).toLocaleDateString()}</td>
                        <td className="py-3 px-3 font-monospace fw-bold">#{pay.orderId}</td>
                        <td className="py-3 px-3 text-uppercase">{pay.method}</td>
                        <td className="py-3 px-3 fw-bold text-dark">₹{Number(pay.amount).toLocaleString()}</td>
                        <td className="py-3 px-3 font-monospace text-muted small">{pay.razorpayPaymentId || '—'}</td>
                        <td className="py-3 px-3">
                          <span className="badge rounded-pill bg-success bg-opacity-10 text-success text-uppercase">{pay.status}</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Tab 1d: Notifications */}
      {activeTab === 'notifications' && (
        <div className="card dr-card p-4">
          <div className="d-flex justify-content-between align-items-center pb-3 border-bottom mb-3">
            <h5 className="font-serif fw-bold text-roast mb-0">Notifications</h5>
            {notifications.some(n => !n.isRead) && (
              <button
                onClick={async () => {
                  try {
                    await api.markAllNotificationsRead();
                    toast.success('All notifications marked as read');
                    loadDashboardData();
                  } catch (err) { toast.error(err.message); }
                }}
                className="btn btn-sm btn-outline-roast rounded-pill px-3 fw-bold d-flex align-items-center gap-1"
              >
                <CheckCheck size={14} />
                <span>Mark All Read</span>
              </button>
            )}
          </div>
          {notifications.length === 0 ? (
            <div className="text-center py-5 text-muted small">
              <Bell size={40} className="text-muted mx-auto mb-2" />
              <p className="mb-0">No notifications yet.</p>
            </div>
          ) : (
            <div className="d-flex flex-column gap-2">
              {notifications.map((n) => (
                <div
                  key={n._id || n.id}
                  className={`p-3 rounded-3 border d-flex justify-content-between align-items-start gap-3 ${n.isRead ? 'bg-white' : 'bg-cream border-secondary'}`}
                >
                  <div>
                    <div className="d-flex align-items-center gap-2 mb-1">
                      <span className="badge rounded-pill bg-roast text-white text-uppercase" style={{ fontSize: '0.65rem' }}>{n.type}</span>
                      <strong className="text-roast small">{n.title}</strong>
                      {!n.isRead && <span className="badge bg-terracotta text-white" style={{ fontSize: '0.6rem' }}>NEW</span>}
                    </div>
                    <p className="small text-dark mb-1">{n.message}</p>
                    <span className="text-muted" style={{ fontSize: '0.7rem' }}>{new Date(n.createdAt).toLocaleString()}</span>
                  </div>
                  {!n.isRead && (
                    <button
                      onClick={async () => {
                        try {
                          await api.markNotificationRead(n._id || n.id);
                          loadDashboardData();
                        } catch (err) { toast.error(err.message); }
                      }}
                      className="btn btn-sm btn-light border rounded-pill px-2 py-1 small flex-shrink-0"
                    >
                      <CheckCircle2 size={14} />
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab 2: Orders */}
      {activeTab === 'orders' && (
        <div className="card dr-card overflow-hidden">
          <div className="card-header bg-white p-3 border-bottom">
            <h5 className="font-serif fw-bold text-roast mb-0 fs-6">Orders &amp; Payment Records</h5>
          </div>

          {orders.length === 0 ? (
            <div className="p-5 text-center text-muted small">No orders recorded yet.</div>
          ) : (
            <div className="table-responsive">
              <table className="table table-hover align-middle small mb-0">
                <thead className="table-light">
                  <tr className="text-roast fw-bold">
                    <th scope="col" className="py-3 px-3">Order #</th>
                    <th scope="col" className="py-3 px-3">Date</th>
                    <th scope="col" className="py-3 px-3">Items</th>
                    <th scope="col" className="py-3 px-3">Total</th>
                    <th scope="col" className="py-3 px-3">Payment</th>
                    <th scope="col" className="py-3 px-3">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((ord) => (
                    <tr key={ord._id}>
                      <td className="py-3 px-3 font-monospace fw-bold text-dark">{ord.orderNumber}</td>
                      <td className="py-3 px-3 text-muted">{new Date(ord.createdAt).toLocaleDateString()}</td>
                      <td className="py-3 px-3 text-dark">
                        {ord.items?.map((it) => `${it.name} (x${it.quantity || 1})`).join(', ')}
                      </td>
                      <td className="py-3 px-3 fw-bold text-dark">₹{ord.totalAmount?.toLocaleString()}</td>
                      <td className="py-3 px-3">
                        <span className={`badge rounded-pill text-uppercase ${ord.paymentStatus === 'paid' ? 'bg-success bg-opacity-10 text-success' : 'bg-warning bg-opacity-10 text-warning'
                          }`}>
                          {ord.paymentStatus} ({ord.paymentMethod})
                        </span>
                      </td>
                      <td className="py-3 px-3 text-capitalize fw-bold text-roast">
                        {ord.orderStatus?.replace('_', ' ')}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Tab 3: Custom Requests */}
      {activeTab === 'custom_requests' && (
        <div className="d-flex flex-column gap-3">
          {customRequests.length === 0 ? (
            <div className="card dr-card p-5 text-center my-3">
              <Sliders size={48} className="text-muted mx-auto mb-3" />
              <h4 className="font-serif fw-bold text-roast">No Custom Inquiries</h4>
              <p className="text-muted small mb-0">You have not submitted any custom meal inquiries yet.</p>
            </div>
          ) : (
            customRequests.map((req) => (
              <div key={req._id} className="card dr-card p-4">
                <div className="d-flex justify-content-between align-items-start pb-2 border-bottom mb-3">
                  <div>
                    <span className="small text-muted font-monospace d-block" style={{ fontSize: '0.7rem' }}>Request: {req._id}</span>
                    <h5 className="font-serif fw-bold text-roast mb-0">{req.totalDays} Days Custom Schedule ({req.dietaryType})</h5>
                  </div>
                  <span className={`badge rounded-pill text-uppercase px-3 py-1 fw-bold ${req.status === 'approved' ? 'bg-success bg-opacity-10 text-success' : req.status === 'rejected' ? 'bg-danger bg-opacity-10 text-danger' : 'bg-warning bg-opacity-10 text-warning'
                    }`}>
                    {req.status === 'approved' ? '✓ Approved' : req.status === 'rejected' ? 'Declined' : 'Pending Review'}
                  </span>
                </div>

                <div className="row g-2 p-3 bg-light rounded-3 small mb-2">
                  <div className="col-12 col-sm-4">
                    <span className="text-muted d-block" style={{ fontSize: '0.7rem' }}>Dates:</span>
                    <strong>{new Date(req.startDate).toLocaleDateString()} to {new Date(req.endDate).toLocaleDateString()}</strong>
                  </div>
                  <div className="col-12 col-sm-4">
                    <span className="text-muted d-block" style={{ fontSize: '0.7rem' }}>Meals:</span>
                    <strong className="text-capitalize">{req.selectedMeals?.join(' + ')}</strong>
                  </div>
                  <div className="col-12 col-sm-4">
                    <span className="text-muted d-block" style={{ fontSize: '0.7rem' }}>Quote:</span>
                    <strong className="text-secondary fs-6">₹{(req.approvedPrice || req.estimatedPrice)?.toLocaleString()}</strong>
                  </div>
                </div>

                {req.specialInstructions && (
                  <p className="small text-muted fst-italic mb-2">"{req.specialInstructions}"</p>
                )}
                {req.adminNotes && (
                  <div className="p-2 rounded-2 bg-success bg-opacity-10 text-success small">
                    <strong>Kitchen Note:</strong> {req.adminNotes}
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {/* Tab 4: Addresses & Profile */}
      {activeTab === 'profile' && (
        <div className="row g-4">
          <div className="col-12 col-md-6">
            <div className="card dr-card p-4">
              <h5 className="font-serif fw-bold text-roast pb-2 border-bottom mb-3">Profile Information</h5>
              <div className="d-flex flex-column gap-2 small">
                <div><span className="text-muted d-block" style={{ fontSize: '0.7rem' }}>Name:</span><strong className="fs-6 text-dark">{user?.name}</strong></div>
                <div><span className="text-muted d-block" style={{ fontSize: '0.7rem' }}>Email:</span><strong className="text-dark">{user?.email}</strong></div>
                <div><span className="text-muted d-block" style={{ fontSize: '0.7rem' }}>Phone:</span><strong className="text-dark">{user?.phone}</strong></div>
                <div><span className="text-muted d-block" style={{ fontSize: '0.7rem' }}>Role:</span><span className="badge rounded-pill bg-cream text-roast border fw-bold text-uppercase">{user?.role}</span></div>
              </div>
            </div>
          </div>

          <div className="col-12 col-md-6">
            <div className="card dr-card p-4">
              <div className="d-flex justify-content-between align-items-center pb-2 border-bottom mb-3">
                <h5 className="font-serif fw-bold text-roast mb-0">Delivery Addresses</h5>
                <button onClick={() => setShowAddressModal(true)} className="btn btn-sm btn-outline-roast rounded-pill px-3 fw-bold d-flex align-items-center gap-1">
                  <Plus size={14} />
                  <span>Add Address</span>
                </button>
              </div>

              <div className="d-flex flex-column gap-2">
                {user?.addresses?.length === 0 ? (
                  <p className="text-muted small py-3 mb-0 text-center">No addresses saved yet.</p>
                ) : (
                  user?.addresses?.map((addr, idx) => (
                    <div key={idx} className="p-3 rounded-3 bg-light border small">
                      <div className="d-flex justify-content-between mb-1">
                        <span className="fw-bold text-dark d-flex align-items-center gap-1">
                          <MapPin size={14} className="text-secondary" />
                          <span>Address {idx + 1}</span>
                        </span>
                        {addr.isDefault && <span className="badge bg-success bg-opacity-10 text-success">Default</span>}
                      </div>
                      <p className="text-muted mb-0">{addr.street}, {addr.area}</p>
                      <span className="text-muted small" style={{ fontSize: '0.75rem' }}>{addr.city || 'Mohali'} - {addr.pincode}</span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Address Modal */}
      {showAddressModal && (
        <div className="modal-backdrop-responsive z-3" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="card dr-card modal-card-responsive p-4" style={{ maxWidth: '440px' }}>
            <h5 className="font-serif fw-bold text-roast mb-3">Add Delivery Address</h5>
            <form onSubmit={handleAddAddress} className="d-flex flex-column gap-2 small">
              <div>
                <label className="form-label fw-bold text-dark mb-1">Street Address *</label>
                <input
                  type="text"
                  required
                  placeholder="Flat No, Building, Street"
                  value={newAddress.street}
                  onChange={(e) => setNewAddress({ ...newAddress, street: e.target.value })}
                  className="form-control form-control-sm rounded-3 bg-light"
                />
              </div>
              <div>
                <label className="form-label fw-bold text-dark mb-1">Area *</label>
                <input
                  type="text"
                  required
                  placeholder="Vijay Nagar, Geeta Bhawan..."
                  value={newAddress.area}
                  onChange={(e) => setNewAddress({ ...newAddress, area: e.target.value })}
                  className="form-control form-control-sm rounded-3 bg-light"
                />
              </div>
              <div>
                <label className="form-label fw-bold text-dark mb-1">Pincode *</label>
                <input
                  type="text"
                  required
                  placeholder="160071"
                  value={newAddress.pincode}
                  onChange={(e) => setNewAddress({ ...newAddress, pincode: e.target.value })}
                  className="form-control form-control-sm rounded-3 bg-light"
                />
              </div>
              <div>
                <label className="form-label fw-bold text-dark mb-1">Landmark</label>
                <input
                  type="text"
                  placeholder="Near Mall / Bank"
                  value={newAddress.landmark}
                  onChange={(e) => setNewAddress({ ...newAddress, landmark: e.target.value })}
                  className="form-control form-control-sm rounded-3 bg-light"
                />
              </div>
              <div className="d-flex justify-content-end gap-2 pt-3">
                <button type="button" onClick={() => setShowAddressModal(false)} className="btn btn-sm btn-light border px-3 rounded-3">Cancel</button>
                <button type="submit" className="btn btn-sm btn-roast px-3 rounded-3 fw-bold">Save</button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
