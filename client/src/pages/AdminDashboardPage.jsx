import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api } from '../services/api';
import { useToast } from '../context/ToastContext';
import {
  TrendingUp,
  ShoppingBag,
  Calendar,
  Plus,
  Trash2,
  RefreshCw,
  UtensilsCrossed,
  Tag,
  CheckCircle,
  ShieldCheck,
  MessageSquare,
  Users,
  Repeat,
  Truck,
  CreditCard,
  Bell,
  Edit2,
  Eye,
  CheckCheck,
  X,
  Leaf,
} from 'lucide-react';

export default function AdminDashboardPage() {
  const toast = useToast();
  const [searchParams, setSearchParams] = useSearchParams();
  const [activeTab, setActiveTab] = useState(searchParams.get('tab') || 'overview');
  const [stats, setStats] = useState(null);
  const [orders, setOrders] = useState([]);
  const [customRequests, setCustomRequests] = useState([]);
  const [plans, setPlans] = useState([]);
  const [menuItems, setMenuItems] = useState([]);
  const [coupons, setCoupons] = useState([]);
  const [enquiries, setEnquiries] = useState([]);
  const [subscriptions, setSubscriptions] = useState([]);
  const [users, setUsers] = useState([]);
  const [todaysDeliveries, setTodaysDeliveries] = useState([]);
  const [allDeliveries, setAllDeliveries] = useState([]);
  const [payments, setPayments] = useState([]);
  const [customerBalances, setCustomerBalances] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  const [showPlanModal, setShowPlanModal] = useState(false);
  const [editingPlan, setEditingPlan] = useState(null);
  const [newPlan, setNewPlan] = useState({
    title: '', type: 'weekly', mealsPerDay: 2, price: 1199, durationDays: 7,
    description: '', badge: '', isPopular: false, isActive: true,
    features: ['Fresh Hot Rotis', 'Dal + Sabzi + Rice']
  });

  const [showMenuModal, setShowMenuModal] = useState(false);
  const [editingMenuItem, setEditingMenuItem] = useState(null);
  const [newMenuItem, setNewMenuItem] = useState({
    name: '', category: 'lunch', description: '', price: 140, isVeg: true, calories: 500,
    portion: 'Standard 4-Compartment Dabba', isAvailable: true,
    image: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=800&q=80'
  });

  const [showCouponModal, setShowCouponModal] = useState(false);
  const [newCoupon, setNewCoupon] = useState({ code: '', discountPercent: 10, maxDiscount: 500, minOrderAmount: 1000 });

  const [editingSub, setEditingSub] = useState(null);
  const [subEditForm, setSubEditForm] = useState({ status: 'active', remainingDays: 30, totalDays: 30, endDate: '' });

  const [paymentModalOrder, setPaymentModalOrder] = useState(null);
  const [manualPaymentForm, setManualPaymentForm] = useState({ amount: '', method: 'cash', referenceId: '' });

  const [selectedCustomerDetails, setSelectedCustomerDetails] = useState(null);
  const [editingCustomerForm, setEditingCustomerForm] = useState(null);
  const [deliveryDateFilter, setDeliveryDateFilter] = useState(new Date().toISOString().split('T')[0]);

  useEffect(() => {
    const tabParam = searchParams.get('tab');
    if (tabParam) setActiveTab(tabParam);
  }, [searchParams]);

  const handleTabChange = (tabId) => {
    setActiveTab(tabId);
    setSearchParams(tabId === 'overview' ? {} : { tab: tabId });
  };

  const loadAllAdminData = async () => {
    setLoading(true);
    try {
      const results = await Promise.allSettled([
        api.getAdminStats(),
        api.getAllOrders(),
        api.getAllCustomRequests(),
        api.getAllPlansAdmin(),
        api.getAllMenuAdmin(),
        api.getCoupons(),
        api.getAllEnquiries(),
        api.getAllSubscriptions(),
        api.getAdminUsers(),
        api.getTodaysDeliveries(),
        api.getAllDeliveries(),
        api.getAdminPayments(),
        api.getNotifications()
      ]);

      const val = (idx) => (results[idx]?.status === 'fulfilled' && results[idx].value?.success ? results[idx].value : null);

      if (val(0)) setStats(val(0).data);
      if (val(1)) setOrders(val(1).data || []);
      if (val(2)) setCustomRequests(val(2).data || []);
      if (val(3)) setPlans(val(3).data || []);
      if (val(4)) setMenuItems(val(4).data || []);
      if (val(5)) setCoupons(val(5).data || []);
      if (val(6)) setEnquiries(val(6).data || []);
      if (val(7)) setSubscriptions(val(7).data || []);
      if (val(8)) setUsers(val(8).data || []);
      if (val(9)) setTodaysDeliveries(val(9).data || []);
      if (val(10)) setAllDeliveries(val(10).data || []);
      if (val(11)) {
        setPayments(val(11).data || []);
        setCustomerBalances(val(11).customerBalances || []);
      }
      if (val(12)) setNotifications(val(12).data || []);
    } catch (err) {
      console.error('Admin data load error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAllAdminData();
  }, []);

  const handleOrderStatusChange = async (orderId, newStatus) => {
    try {
      const res = await api.updateOrderStatus(orderId, { orderStatus: newStatus });
      if (res.success) {
        toast.success(`Order status updated to ${newStatus}`);
        loadAllAdminData();
      }
    } catch (err) {
      toast.error(err.message || 'Update failed');
    }
  };

  const handlePaymentStatusChange = async (orderId, newPaymentStatus) => {
    try {
      const res = await api.updateOrderStatus(orderId, { paymentStatus: newPaymentStatus });
      if (res.success) {
        toast.success(`Payment status updated to ${newPaymentStatus}`);
        loadAllAdminData();
      }
    } catch (err) {
      toast.error(err.message || 'Update failed');
    }
  };

  const handleSavePlan = async (e) => {
    e.preventDefault();
    try {
      const res = editingPlan
        ? await api.updatePlan(editingPlan._id || editingPlan.id, newPlan)
        : await api.createPlan(newPlan);
      if (res.success) {
        toast.success(editingPlan ? 'Plan updated successfully (live on site!)' : 'Plan created successfully');
        setShowPlanModal(false);
        setEditingPlan(null);
        loadAllAdminData();
      }
    } catch (err) {
      toast.error(err.message || 'Plan save failed');
    }
  };

  const handleTogglePlanActive = async (plan) => {
    try {
      const res = await api.updatePlan(plan._id || plan.id, { isActive: !plan.isActive });
      if (res.success) {
        toast.success(`Plan ${!plan.isActive ? 'activated' : 'deactivated'} on live website`);
        loadAllAdminData();
      }
    } catch (err) {
      toast.error(err.message || 'Failed to toggle plan');
    }
  };

  const openEditPlanModal = (plan) => {
    setEditingPlan(plan);
    setNewPlan({
      title: plan.title || '',
      type: plan.type || 'weekly',
      mealsPerDay: plan.mealsPerDay || 2,
      price: plan.price || 1199,
      durationDays: plan.durationDays || 7,
      description: plan.description || '',
      badge: plan.badge || '',
      isPopular: Boolean(plan.isPopular),
      isActive: plan.isActive !== false,
      features: plan.features || ['Fresh Hot Rotis', 'Dal + Sabzi + Rice']
    });
    setShowPlanModal(true);
  };

  const openAddPlanModal = () => {
    setEditingPlan(null);
    setNewPlan({
      title: '', type: 'weekly', mealsPerDay: 2, price: 1199, durationDays: 7,
      description: '', badge: '', isPopular: false, isActive: true,
      features: ['Fresh Hot Rotis', 'Dal + Sabzi + Rice']
    });
    setShowPlanModal(true);
  };

  const handleMarkDelivery = async (subscriptionId, mealType, status = 'delivered') => {
    try {
      const res = await api.markDelivery({
        subscriptionId,
        deliveryDate: deliveryDateFilter,
        mealType,
        status,
      });
      if (res.success) {
        toast.success(`Marked ${mealType} as ${status}`);
        loadAllAdminData();
      }
    } catch (err) {
      toast.error(err.message || 'Failed to mark delivery');
    }
  };

  const handleMarkAllDelivered = async (subscriptionId) => {
    try {
      const res = await api.markBulkDelivery({
        subscriptionId,
        deliveryDate: deliveryDateFilter,
      });
      if (res.success) {
        toast.success('All meals marked delivered for today!');
        loadAllAdminData();
      }
    } catch (err) {
      toast.error(err.message || 'Bulk delivery failed');
    }
  };

  const handleAdminSubUpdate = async (e) => {
    e.preventDefault();
    if (!editingSub) return;
    try {
      const res = await api.adminUpdateSubscription(editingSub._id || editingSub.id, subEditForm);
      if (res.success) {
        toast.success('Subscription updated');
        setEditingSub(null);
        loadAllAdminData();
      }
    } catch (err) {
      toast.error(err.message || 'Subscription update failed');
    }
  };

  const handleRecordManualPayment = async (e) => {
    e.preventDefault();
    if (!paymentModalOrder) return;
    try {
      const res = await api.recordManualPayment({
        orderId: paymentModalOrder._id || paymentModalOrder.id,
        amount: Number(manualPaymentForm.amount),
        method: manualPaymentForm.method,
        referenceId: manualPaymentForm.referenceId,
      });
      if (res.success) {
        toast.success('Payment recorded successfully');
        setPaymentModalOrder(null);
        setManualPaymentForm({ amount: '', method: 'cash', referenceId: '' });
        loadAllAdminData();
      }
    } catch (err) {
      toast.error(err.message || 'Failed to record payment');
    }
  };

  const handleViewCustomerDetails = async (userId) => {
    try {
      const res = await api.getCustomerDetails(userId);
      if (res.success) {
        setSelectedCustomerDetails(res.data);
        setEditingCustomerForm({
          id: res.data.user?.id,
          name: res.data.user?.name || '',
          phone: res.data.user?.phone || '',
          role: res.data.user?.role || 'customer',
        });
      }
    } catch (err) {
      toast.error(err.message || 'Could not load customer details');
    }
  };

  const handleUpdateCustomer = async (e) => {
    e.preventDefault();
    if (!editingCustomerForm?.id) return;
    try {
      const res = await api.updateAdminUser(editingCustomerForm.id, {
        name: editingCustomerForm.name,
        phone: editingCustomerForm.phone,
        role: editingCustomerForm.role,
      });
      if (res.success) {
        toast.success('Customer details updated');
        await handleViewCustomerDetails(editingCustomerForm.id);
        loadAllAdminData();
      }
    } catch (err) {
      toast.error(err.message || 'Failed to update customer');
    }
  };

  const handleCustomPlanReview = async (requestId, status) => {
    const customPrice = prompt('Enter approved price for this custom plan (or leave current):');
    const adminNotes = prompt('Enter note for the customer (optional):', 'Requirements confirmed by kitchen head.');

    try {
      const res = await api.updateCustomPlanStatus(requestId, {
        status,
        approvedPrice: customPrice ? Number(customPrice) : undefined,
        adminNotes: adminNotes || ''
      });
      if (res.success) {
        toast.success(`Custom plan request ${status}!`);
        loadAllAdminData();
      }
    } catch (err) {
      toast.error(err.message || 'Status update failed');
    }
  };

  const handleCreatePlan = async (e) => {
    e.preventDefault();
    try {
      const res = await api.createPlan(newPlan);
      if (res.success) {
        toast.success('Plan created successfully');
        setShowPlanModal(false);
        loadAllAdminData();
      }
    } catch (err) {
      toast.error(err.message || 'Plan creation failed');
    }
  };

  const handleDeletePlan = async (id) => {
    if (!window.confirm('Delete this plan?')) return;
    try {
      const res = await api.deletePlan(id);
      if (res.success) {
        toast.info('Plan removed');
        loadAllAdminData();
      }
    } catch (err) {
      toast.error(err.message);
    }
  };

  const openAddMenuModal = () => {
    setEditingMenuItem(null);
    setNewMenuItem({
      name: '', category: 'lunch', description: '', price: 140, isVeg: true, calories: 500,
      portion: 'Standard 4-Compartment Dabba', isAvailable: true,
      image: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=800&q=80'
    });
    setShowMenuModal(true);
  };

  const openEditMenuModal = (item) => {
    setEditingMenuItem(item);
    setNewMenuItem({
      name: item.name || '',
      category: item.category || 'lunch',
      description: item.description || '',
      price: item.price || 140,
      isVeg: item.isVeg !== false,
      calories: item.calories || 350,
      portion: item.portion || 'Standard 4-Compartment Dabba',
      isAvailable: item.isAvailable !== false,
      image: item.image || 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=800&q=80'
    });
    setShowMenuModal(true);
  };

  const handleSaveMenuItem = async (e) => {
    e.preventDefault();
    try {
      const res = editingMenuItem
        ? await api.updateMenuItem(editingMenuItem._id || editingMenuItem.id, newMenuItem)
        : await api.createMenuItem(newMenuItem);
      if (res.success) {
        toast.success(editingMenuItem ? 'Menu dish updated!' : 'Menu dish added');
        setShowMenuModal(false);
        setEditingMenuItem(null);
        loadAllAdminData();
      }
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleToggleMenuAvailability = async (item) => {
    try {
      const res = await api.updateMenuItem(item._id || item.id, { isAvailable: item.isAvailable === false });
      if (res.success) {
        toast.success(`Dish ${item.isAvailable === false ? 'enabled' : 'hidden'} on menu`);
        loadAllAdminData();
      }
    } catch (err) {
      toast.error(err.message || 'Failed to update dish');
    }
  };

  const handleDeleteMenuItem = async (id) => {
    if (!window.confirm('Delete this item?')) return;
    try {
      const res = await api.deleteMenuItem(id);
      if (res.success) {
        toast.info('Item removed');
        loadAllAdminData();
      }
    } catch (err) {
      toast.error(err.message);
    }
  };

  // Refresh menu list (re-fetch all admin data, which includes menu items)
  const handleRefreshMenu = () => {
    loadAllAdminData();
  };

  const handleCreateCoupon = async (e) => {
    e.preventDefault();
    try {
      const res = await api.createCoupon(newCoupon);
      if (res.success) {
        toast.success('Coupon code created');
        setShowCouponModal(false);
        setNewCoupon({ code: '', discountPercent: 10, maxDiscount: 500, minOrderAmount: 1000 });
        loadAllAdminData();
      }
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleDeleteCoupon = async (id) => {
    if (!window.confirm('Delete this coupon?')) return;
    try {
      const res = await api.deleteCoupon(id);
      if (res.success) {
        toast.info('Coupon removed');
        loadAllAdminData();
      }
    } catch (err) {
      toast.error(err.message || 'Delete failed');
    }
  };

  return (
    <div className="container py-5 font-sans">

      {/* Banner */}
      <div className="card dr-card bg-roast text-white p-4 p-md-5 mb-4 shadow-lg border-0">
        <div className="d-flex flex-column flex-md-row justify-content-between align-items-start align-items-md-center gap-3">
          <div>
            <span className="badge rounded-pill bg-terracotta text-white px-3 py-1 fw-bold text-uppercase small mb-2">
              Dabba Roti Administration
            </span>
            <h2 className="font-serif fw-bold text-white mb-1">
              Operations &amp; Subscription Control Center
            </h2>
            <p className="text-white text-opacity-75 small mb-0">
              Real-time management of customer subscriptions, custom plan quotes, kitchens, and deliveries.
            </p>
          </div>

          <button
            onClick={loadAllAdminData}
            className="btn btn-outline-light btn-sm rounded-pill px-3 py-1 fw-bold d-flex align-items-center gap-2"
          >
            <RefreshCw size={14} className={loading ? 'spinner-border spinner-border-sm' : ''} />
            <span>Sync Live Data</span>
          </button>
        </div>
      </div>

      {/* Dashboard Layout: Left Sidebar + Main Content */}
      <div className="row g-4 align-items-start">
        <aside className="col-12 col-lg-3">
          <div className="card dr-card p-3 sticky-lg-top" style={{ top: '96px', zIndex: 10 }}>
            <div className="small text-uppercase fw-bold text-muted px-2 mb-2" style={{ fontSize: '0.7rem', letterSpacing: '0.06em' }}>
              Admin Navigation
            </div>
            <div className="d-flex flex-row flex-lg-column flex-wrap gap-1">
              {[
                { id: 'overview', label: 'Stats Overview', icon: TrendingUp },
                { id: 'deliveries', label: `Deliveries (${todaysDeliveries.length})`, icon: Truck },
                { id: 'orders', label: `Orders (${orders.length})`, icon: ShoppingBag },
                { id: 'subscriptions', label: `Subscriptions (${subscriptions.length})`, icon: Repeat },
                { id: 'payments', label: 'Payments & Balances', icon: CreditCard },
                { id: 'custom_plans', label: `Custom Requests (${customRequests.length})`, icon: ShieldCheck },
                { id: 'plans', label: `Plans (${plans.length})`, icon: Calendar },
                { id: 'menu', label: `Menu Dishes (${menuItems.length})`, icon: UtensilsCrossed },
                { id: 'coupons', label: `Coupons (${coupons.length})`, icon: Tag },
                { id: 'enquiries', label: `Enquiries (${enquiries.length})`, icon: MessageSquare },
                { id: 'users', label: `Customers (${users.length})`, icon: Users },
                { id: 'notifications', label: `Notifications (${notifications.filter(n => !n.isRead).length})`, icon: Bell },
              ].map((tab) => {
                const Icon = tab.icon;
                const isCurrent = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => handleTabChange(tab.id)}
                    className={`btn btn-sm rounded-3 px-3 py-2 fw-bold d-flex align-items-center gap-2 text-start ${isCurrent ? 'btn-roast shadow-sm' : 'btn-light border-0 text-dark bg-transparent'
                      }`}
                  >
                    <Icon size={16} className="flex-shrink-0" />
                    <span className="text-truncate">{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </aside>

        <div className="col-12 col-lg-9">

      {/* 1. Overview & Reports */}
      {activeTab === 'overview' && (
        <div className="d-flex flex-column gap-4">
          <div className="row g-3">
            <div className="col-12 col-sm-6 col-lg-3">
              <div className="card dr-card p-4">
                <span className="small text-muted fw-bold text-uppercase mb-1" style={{ fontSize: '0.7rem' }}>Total Collected Revenue</span>
                <div className="fs-2 text-secondary font-serif mb-1">₹{(stats?.totalCollected ?? stats?.totalRevenue ?? 0).toLocaleString()}</div>
                <span className="text-success small fw-semibold" style={{ fontSize: '0.75rem' }}>✓ Verified online &amp; cash</span>
              </div>
            </div>

            <div className="col-12 col-sm-6 col-lg-3">
              <div className="card dr-card p-4">
                <span className="small text-muted fw-bold text-uppercase mb-1" style={{ fontSize: '0.7rem' }}>Pending Monthly Balances</span>
                <div className={`fs-2 font-serif mb-1 ${(stats?.totalPendingPayments ?? 0) > 0 ? 'text-danger' : 'text-success'}`}>
                  ₹{(stats?.totalPendingPayments ?? 0).toLocaleString()}
                </div>
                <span className="text-muted small" style={{ fontSize: '0.75rem' }}>Across unpaid/COD orders</span>
              </div>
            </div>

            <div className="col-12 col-sm-6 col-lg-3">
              <div className="card dr-card p-4">
                <span className="small text-muted fw-bold text-uppercase mb-1" style={{ fontSize: '0.7rem' }}>Active Subscriptions</span>
                <div className="fs-2 text-dark font-serif mb-1">{stats?.activeSubscriptions ?? 0}</div>
                <span className="text-muted small" style={{ fontSize: '0.75rem' }}>{stats?.renewalsDueThisWeek ?? 0} renewals due this week</span>
              </div>
            </div>

            <div className="col-12 col-sm-6 col-lg-3">
              <div className="card dr-card p-4">
                <span className="small text-muted fw-bold text-uppercase mb-1" style={{ fontSize: '0.7rem' }}>Tiffins Delivered</span>
                <div className="fs-2 text-dark font-serif mb-1">{stats?.todaysDeliveries ?? 0} <span className="fs-6 text-muted fw-normal">today</span></div>
                <span className="text-muted small" style={{ fontSize: '0.75rem' }}>{stats?.monthlyDeliveries ?? 0} delivered this month</span>
              </div>
            </div>
          </div>

          <div className="row g-3">
            <div className="col-12 col-sm-6 col-lg-3">
              <div className="card dr-card p-4">
                <span className="small text-muted fw-bold text-uppercase mb-1" style={{ fontSize: '0.7rem' }}>Registered Customers</span>
                <div className="fs-2 text-dark font-serif mb-1">{stats?.totalCustomers ?? 0}</div>
                <span className="text-muted small" style={{ fontSize: '0.75rem' }}>Mohali central hub</span>
              </div>
            </div>

            <div className="col-12 col-sm-6 col-lg-3">
              <div className="card dr-card p-4">
                <span className="small text-muted fw-bold text-uppercase mb-1" style={{ fontSize: '0.7rem' }}>Total Orders</span>
                <div className="fs-2 text-dark font-serif mb-1">{stats?.totalOrders ?? 0}</div>
                <span className="text-muted small" style={{ fontSize: '0.75rem' }}>Total Billed: ₹{(stats?.totalBilled ?? 0).toLocaleString()}</span>
              </div>
            </div>

            <div className="col-12 col-sm-6 col-lg-3">
              <div className="card dr-card p-4">
                <span className="small text-muted fw-bold text-uppercase mb-1" style={{ fontSize: '0.7rem' }}>Pending Custom Requests</span>
                <div className="fs-2 text-warning font-serif mb-1">{stats?.pendingCustomRequests ?? 0}</div>
                <span className="text-warning small fw-semibold" style={{ fontSize: '0.75rem' }}>Requires kitchen review</span>
              </div>
            </div>

            <div className="col-12 col-sm-6 col-lg-3">
              <div className="card dr-card p-4">
                <span className="small text-muted fw-bold text-uppercase mb-1" style={{ fontSize: '0.7rem' }}>Unread Notifications</span>
                <div className="fs-2 text-roast font-serif mb-1">{notifications.filter(n => !n.isRead).length}</div>
                <button onClick={() => handleTabChange('notifications')} className="btn btn-link p-0 text-start small fw-bold text-secondary">
                  View Inbox →
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 1b. Deliveries */}
      {activeTab === 'deliveries' && (
        <div className="d-flex flex-column gap-4">
          <div className="card dr-card overflow-hidden">
            <div className="card-header bg-white p-3 border-bottom d-flex flex-wrap justify-content-between align-items-center gap-2">
              <div>
                <h5 className="font-serif fw-bold text-roast mb-0 fs-6">Daily Tiffin Delivery Tracker</h5>
                <span className="text-muted small">Mark daily deliveries for active subscriptions to update delivered &amp; remaining counts.</span>
              </div>
              <div className="d-flex align-items-center gap-2">
                <label className="small fw-bold text-roast mb-0">Date:</label>
                <input
                  type="date"
                  value={deliveryDateFilter}
                  onChange={(e) => setDeliveryDateFilter(e.target.value)}
                  className="form-control form-control-sm rounded-3"
                  style={{ width: '160px' }}
                />
              </div>
            </div>

            <div className="table-responsive">
              <table className="table table-hover align-middle small mb-0">
                <thead className="table-light">
                  <tr className="text-roast fw-bold">
                    <th className="py-3 px-3">Subscription</th>
                    <th className="py-3 px-3">Customer</th>
                    <th className="py-3 px-3">Address</th>
                    <th className="py-3 px-3">Meals Status ({deliveryDateFilter})</th>
                    <th className="py-3 px-3">Quick Action</th>
                  </tr>
                </thead>
                <tbody>
                  {todaysDeliveries.length === 0 ? (
                    <tr><td colSpan={5} className="text-center text-muted py-4">No active subscriptions to deliver today.</td></tr>
                  ) : (
                    todaysDeliveries.map((item) => (
                      <tr key={item.subscriptionId}>
                        <td className="py-3 px-3">
                          <div className="font-monospace fw-bold text-dark">{item.subscriptionNumber}</div>
                          <span className="text-muted" style={{ fontSize: '0.72rem' }}>{item.planTitle}</span>
                        </td>
                        <td className="py-3 px-3">
                          <div className="fw-bold text-dark">{item.customer?.name}</div>
                          <span className="text-muted" style={{ fontSize: '0.7rem' }}>{item.customer?.phone}</span>
                        </td>
                        <td className="py-3 px-3 text-muted" style={{ maxWidth: '220px' }}>
                          {item.deliveryAddress?.street}, {item.deliveryAddress?.area}
                        </td>
                        <td className="py-3 px-3">
                          <div className="d-flex flex-wrap gap-2">
                            {item.meals.map((m) => (
                              <div key={m.meal} className="d-flex align-items-center gap-1 border rounded-3 px-2 py-1 bg-light">
                                <span className="text-capitalize fw-bold small">{m.meal}:</span>
                                <span className={`badge rounded-pill text-uppercase ${
                                  m.status === 'delivered' ? 'bg-success text-white' :
                                  m.status === 'missed' ? 'bg-danger text-white' :
                                  m.status === 'skipped' ? 'bg-warning text-dark' : 'bg-secondary bg-opacity-25 text-dark'
                                }`} style={{ fontSize: '0.65rem' }}>
                                  {m.status}
                                </span>
                                <button
                                  onClick={() => handleMarkDelivery(item.subscriptionId, m.meal, 'delivered')}
                                  className="btn btn-xs btn-outline-success py-0 px-1"
                                  title="Mark Delivered"
                                >✓</button>
                                <button
                                  onClick={() => handleMarkDelivery(item.subscriptionId, m.meal, 'skipped')}
                                  className="btn btn-xs btn-outline-warning py-0 px-1"
                                  title="Mark Skipped"
                                >⏭</button>
                                <button
                                  onClick={() => handleMarkDelivery(item.subscriptionId, m.meal, 'missed')}
                                  className="btn btn-xs btn-outline-danger py-0 px-1"
                                  title="Mark Missed"
                                >✕</button>
                              </div>
                            ))}
                          </div>
                        </td>
                        <td className="py-3 px-3">
                          <button
                            onClick={() => handleMarkAllDelivered(item.subscriptionId)}
                            className="btn btn-sm btn-success rounded-3 fw-bold"
                          >
                            Mark All Delivered
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div className="card dr-card overflow-hidden">
            <div className="card-header bg-white p-3 border-bottom d-flex justify-content-between align-items-center">
              <h5 className="font-serif fw-bold text-roast mb-0 fs-6">Recent Delivery Log</h5>
              <span className="badge bg-light text-dark border small">{allDeliveries.length} Records</span>
            </div>
            <div className="table-responsive">
              <table className="table table-hover align-middle small mb-0">
                <thead className="table-light">
                  <tr className="text-roast fw-bold">
                    <th className="py-3 px-3">Date</th>
                    <th className="py-3 px-3">Sub ID</th>
                    <th className="py-3 px-3">Meal</th>
                    <th className="py-3 px-3">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {allDeliveries.length === 0 ? (
                    <tr><td colSpan={4} className="text-center text-muted py-4">No deliveries logged yet.</td></tr>
                  ) : (
                    allDeliveries.slice(0, 30).map((d) => (
                      <tr key={d._id || d.id}>
                        <td className="py-3 px-3 fw-bold">{d.deliveryDate}</td>
                        <td className="py-3 px-3 font-monospace">#{d.subscriptionId}</td>
                        <td className="py-3 px-3 text-capitalize">{d.mealType}</td>
                        <td className="py-3 px-3">
                          <span className={`badge rounded-pill text-uppercase ${
                            d.status === 'delivered' ? 'bg-success bg-opacity-10 text-success' :
                            d.status === 'skipped' ? 'bg-warning bg-opacity-10 text-warning' :
                            'bg-danger bg-opacity-10 text-danger'
                          }`}>{d.status}</span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* 2. Orders */}
      {activeTab === 'orders' && (
        <div className="card dr-card overflow-hidden">
          <div className="card-header bg-white p-3 border-bottom d-flex justify-content-between align-items-center">
            <h5 className="font-serif fw-bold text-roast mb-0 fs-6">Customer Orders</h5>
            <span className="badge bg-light text-dark border small">{orders.length} Total</span>
          </div>

          <div className="table-responsive">
            <table className="table table-hover align-middle small mb-0">
              <thead className="table-light">
                <tr className="text-roast fw-bold">
                  <th scope="col" className="py-3 px-3">Order #</th>
                  <th scope="col" className="py-3 px-3">Customer</th>
                  <th scope="col" className="py-3 px-3">Delivery Location</th>
                  <th scope="col" className="py-3 px-3">Total</th>
                  <th scope="col" className="py-3 px-3">Payment</th>
                  <th scope="col" className="py-3 px-3">Status Action</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((ord) => (
                  <tr key={ord._id}>
                    <td className="py-3 px-3 font-monospace fw-bold text-dark">{ord.orderNumber}</td>
                    <td className="py-3 px-3">
                      <div className="fw-bold text-dark">{ord.deliveryAddress?.name || ord.user?.name || 'Customer'}</div>
                      <span className="text-muted small" style={{ fontSize: '0.7rem' }}>{ord.deliveryAddress?.phone || ord.user?.phone}</span>
                    </td>
                    <td className="py-3 px-3 text-muted" style={{ maxWidth: '240px' }}>
                      {ord.deliveryAddress?.street}, {ord.deliveryAddress?.area} ({ord.deliveryAddress?.pincode})
                    </td>
                    <td className="py-3 px-3 fw-bold text-dark">₹{ord.totalAmount?.toLocaleString()}</td>
                    <td className="py-3 px-3">
                      <div className="d-flex flex-column gap-1">
                        <select
                          value={ord.paymentStatus}
                          onChange={(e) => handlePaymentStatusChange(ord._id, e.target.value)}
                          className="form-select form-select-sm rounded-3 py-1 fw-semibold text-uppercase"
                          style={{ width: '120px' }}
                        >
                          <option value="pending">Pending</option>
                          <option value="paid">Paid</option>
                          <option value="failed">Failed</option>
                        </select>
                        {ord.paymentStatus !== 'paid' && (
                          <button
                            onClick={() => {
                              setPaymentModalOrder(ord);
                              setManualPaymentForm({ amount: ord.totalAmount, method: 'cash', referenceId: '' });
                            }}
                            className="btn btn-xs btn-outline-success py-0 px-2 small fw-bold"
                            style={{ fontSize: '0.7rem', width: '120px' }}
                          >
                            + Record Pay
                          </button>
                        )}
                      </div>
                    </td>
                    <td className="py-3 px-3">
                      <select
                        value={ord.orderStatus}
                        onChange={(e) => handleOrderStatusChange(ord._id, e.target.value)}
                        className="form-select form-select-sm rounded-3 py-1 fw-semibold text-capitalize"
                        style={{ width: '150px' }}
                      >
                        <option value="placed">Placed</option>
                        <option value="confirmed">Confirmed</option>
                        <option value="preparing">Preparing</option>
                        <option value="out_for_delivery">Out For Delivery</option>
                        <option value="delivered">Delivered</option>
                        <option value="cancelled">Cancelled</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 2b. Subscriptions */}
      {activeTab === 'subscriptions' && (
        <div className="card dr-card overflow-hidden">
          <div className="card-header bg-white p-3 border-bottom d-flex justify-content-between align-items-center">
            <h5 className="font-serif fw-bold text-roast mb-0 fs-6">Customer Subscriptions</h5>
            <span className="badge bg-light text-dark border small">{subscriptions.length} Total</span>
          </div>
          <div className="table-responsive">
            <table className="table table-hover align-middle small mb-0">
              <thead className="table-light">
                <tr className="text-roast fw-bold">
                  <th scope="col" className="py-3 px-3">Sub #</th>
                  <th scope="col" className="py-3 px-3">Plan</th>
                  <th scope="col" className="py-3 px-3">Schedule</th>
                  <th scope="col" className="py-3 px-3">Remaining</th>
                  <th scope="col" className="py-3 px-3">Status</th>
                  <th scope="col" className="py-3 px-3">Actions</th>
                </tr>
              </thead>
              <tbody>
                {subscriptions.length === 0 ? (
                  <tr><td colSpan={6} className="text-center text-muted py-4">No subscriptions found.</td></tr>
                ) : (
                  subscriptions.map((sub) => (
                    <tr key={sub._id || sub.id}>
                      <td className="py-3 px-3 font-monospace fw-bold text-dark">
                        <div>{sub.subscriptionNumber}</div>
                        <span className="text-muted small fw-normal" style={{ fontSize: '0.7rem' }}>{sub.user?.name}</span>
                      </td>
                      <td className="py-3 px-3">
                        <div className="fw-bold text-dark">{sub.planTitle}</div>
                        <span className="text-muted" style={{ fontSize: '0.72rem' }}>{sub.mealsPerDay} meals/day ({sub.selectedMeals?.join(', ')})</span>
                      </td>
                      <td className="py-3 px-3 text-muted">
                        {new Date(sub.startDate).toLocaleDateString()} – {new Date(sub.endDate).toLocaleDateString()}
                      </td>
                      <td className="py-3 px-3 fw-bold text-dark">{sub.remainingDays} / {sub.totalDays} days</td>
                      <td className="py-3 px-3">
                        <span className={`badge rounded-pill text-uppercase px-2 py-1 fw-bold ${sub.status === 'active'
                            ? 'bg-success bg-opacity-10 text-success'
                            : sub.status === 'paused'
                              ? 'bg-warning bg-opacity-10 text-warning'
                              : 'bg-danger bg-opacity-10 text-danger'
                          }`}>
                          {sub.status}
                        </span>
                      </td>
                      <td className="py-3 px-3">
                        <div className="d-flex gap-1">
                          <button
                            onClick={() => {
                              setEditingSub(sub);
                              setSubEditForm({
                                status: sub.status || 'active',
                                remainingDays: sub.remainingDays ?? sub.totalDays,
                                totalDays: sub.totalDays || 30,
                                endDate: sub.endDate ? new Date(sub.endDate).toISOString().split('T')[0] : ''
                              });
                            }}
                            className="btn btn-sm btn-outline-roast rounded-3 fw-bold d-flex align-items-center gap-1"
                          >
                            <Edit2 size={13} />
                            <span>Manage</span>
                          </button>
                          {sub.status === 'active' && (
                            <button
                              onClick={() => handleMarkAllDelivered(sub._id || sub.id)}
                              className="btn btn-sm btn-outline-success rounded-3 fw-bold"
                              title="Mark today's meals delivered"
                            >
                              ✓ Today
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 2c. Payments & Monthly Pending Balances */}
      {activeTab === 'payments' && (
        <div className="d-flex flex-column gap-4">
          <div className="card dr-card overflow-hidden">
            <div className="card-header bg-white p-3 border-bottom d-flex justify-content-between align-items-center">
              <h5 className="font-serif fw-bold text-roast mb-0 fs-6">Customer Monthly Pending Balances</h5>
              <span className="badge bg-light text-dark border small">{customerBalances.length} Customers</span>
            </div>
            <div className="table-responsive">
              <table className="table table-hover align-middle small mb-0">
                <thead className="table-light">
                  <tr className="text-roast fw-bold">
                    <th className="py-3 px-3">Customer</th>
                    <th className="py-3 px-3">Total Billed</th>
                    <th className="py-3 px-3">Total Paid</th>
                    <th className="py-3 px-3">Pending Balance</th>
                  </tr>
                </thead>
                <tbody>
                  {customerBalances.length === 0 ? (
                    <tr><td colSpan={4} className="text-center text-muted py-4">No billing records yet.</td></tr>
                  ) : (
                    customerBalances.map((cb) => (
                      <tr key={cb.userId}>
                        <td className="py-3 px-3">
                          <div className="fw-bold text-dark">{cb.name}</div>
                          <span className="text-muted" style={{ fontSize: '0.72rem' }}>{cb.email} • {cb.phone}</span>
                        </td>
                        <td className="py-3 px-3 fw-bold">₹{cb.totalBilled.toLocaleString()}</td>
                        <td className="py-3 px-3 text-success fw-bold">₹{cb.totalPaid.toLocaleString()}</td>
                        <td className="py-3 px-3">
                          <span className={`badge rounded-pill px-3 py-1 fw-bold ${cb.pendingBalance > 0 ? 'bg-danger bg-opacity-10 text-danger' : 'bg-success bg-opacity-10 text-success'}`}>
                            ₹{cb.pendingBalance.toLocaleString()}
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div className="card dr-card overflow-hidden">
            <div className="card-header bg-white p-3 border-bottom d-flex justify-content-between align-items-center">
              <h5 className="font-serif fw-bold text-roast mb-0 fs-6">Captured Payment Ledger</h5>
              <span className="badge bg-light text-dark border small">{payments.length} Transactions</span>
            </div>
            <div className="table-responsive">
              <table className="table table-hover align-middle small mb-0">
                <thead className="table-light">
                  <tr className="text-roast fw-bold">
                    <th className="py-3 px-3">Date</th>
                    <th className="py-3 px-3">Customer</th>
                    <th className="py-3 px-3">Order #</th>
                    <th className="py-3 px-3">Method</th>
                    <th className="py-3 px-3">Amount</th>
                    <th className="py-3 px-3">Reference</th>
                    <th className="py-3 px-3">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {payments.length === 0 ? (
                    <tr><td colSpan={7} className="text-center text-muted py-4">No payments captured yet.</td></tr>
                  ) : (
                    payments.map((pay) => (
                      <tr key={pay._id || pay.id}>
                        <td className="py-3 px-3 text-muted">{new Date(pay.createdAt).toLocaleDateString()}</td>
                        <td className="py-3 px-3 fw-bold text-dark">{pay.user?.name || `User #${pay.userId}`}</td>
                        <td className="py-3 px-3 font-monospace fw-bold">{pay.orderNumber}</td>
                        <td className="py-3 px-3 text-uppercase">{pay.method}</td>
                        <td className="py-3 px-3 fw-bold text-dark">₹{Number(pay.amount).toLocaleString()}</td>
                        <td className="py-3 px-3 font-monospace text-muted small">{pay.razorpayPaymentId || '—'}</td>
                        <td className="py-3 px-3">
                          <span className="badge rounded-pill bg-success bg-opacity-10 text-success text-uppercase">{pay.status}</span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* 3. Custom Plans Review */}
      {activeTab === 'custom_plans' && (
        <div className="row g-4">
          {customRequests.map((req) => (
            <div key={req._id} className="col-12 col-md-6">
              <div className="card dr-card p-4">
                <div className="d-flex justify-content-between align-items-start mb-2">
                  <div>
                    <h5 className="font-serif fw-bold text-roast mb-0">{req.name}</h5>
                    <span className="text-muted small">{req.email} • {req.phone}</span>
                  </div>
                  <span className={`badge rounded-pill text-uppercase px-2 py-1 fw-bold ${req.status === 'approved' ? 'bg-success bg-opacity-10 text-success' : req.status === 'rejected' ? 'bg-danger bg-opacity-10 text-danger' : 'bg-warning bg-opacity-10 text-warning'
                    }`}>
                    {req.status}
                  </span>
                </div>

                <div className="p-3 bg-light rounded-3 small my-3 d-flex flex-column gap-1">
                  <div><strong>Timeline:</strong> {new Date(req.startDate).toLocaleDateString()} to {new Date(req.endDate).toLocaleDateString()} ({req.totalDays} Days)</div>
                  <div><strong>Meals:</strong> {req.mealsPerDay} Meals/Day ({req.selectedMeals?.join(', ')})</div>
                  <div><strong>Diet &amp; Spice:</strong> {req.dietaryType} ({req.spiceLevel} Spice)</div>
                  <div><strong>Quote:</strong> <span className="text-secondary fs-6 font-serif">₹{(req.approvedPrice || req.estimatedPrice)?.toLocaleString()}</span></div>
                </div>

                {req.specialInstructions && (
                  <p className="small text-muted fst-italic mb-3">"{req.specialInstructions}"</p>
                )}

                <div className="d-flex gap-2">
                  <button
                    onClick={() => handleCustomPlanReview(req._id, 'approved')}
                    className="btn btn-sm btn-success flex-grow-1 fw-bold rounded-3 d-flex align-items-center justify-content-center gap-1"
                  >
                    <CheckCircle size={14} />
                    <span>Approve &amp; Set Price</span>
                  </button>
                  <button
                    onClick={() => handleCustomPlanReview(req._id, 'rejected')}
                    className="btn btn-sm btn-outline-danger rounded-3"
                  >
                    Reject
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 4. Plans */}
      {activeTab === 'plans' && (
        <div className="d-flex flex-column gap-3">
          <div className="d-flex justify-content-between align-items-center mb-2">
            <div>
              <h5 className="font-serif fw-bold text-roast mb-0">Tiffin Plans &amp; Live Website Pricing</h5>
              <span className="text-muted small">Changes made here immediately update what customers see on the live website.</span>
            </div>
            <button onClick={openAddPlanModal} className="btn btn-sm btn-roast rounded-pill px-3 fw-bold d-flex align-items-center gap-1">
              <Plus size={14} />
              <span>Add Plan</span>
            </button>
          </div>

          <div className="row g-4">
            {plans.map((p) => (
              <div key={p._id} className="col-12 col-md-6 col-lg-3">
                <div className={`card dr-card p-4 h-100 d-flex flex-column justify-content-between ${p.isActive === false ? 'opacity-75 border-secondary' : ''}`}>
                  <div>
                    <div className="d-flex justify-content-between align-items-center mb-2">
                      <span className="badge rounded-pill bg-cream text-roast border small fw-bold text-uppercase">
                        {p.type} ({p.durationDays} Days)
                      </span>
                      <span className={`badge rounded-pill small ${p.isActive !== false ? 'bg-success bg-opacity-10 text-success' : 'bg-secondary bg-opacity-10 text-secondary'}`}>
                        {p.isActive !== false ? 'Live' : 'Hidden'}
                      </span>
                    </div>
                    <h5 className="font-serif fw-bold text-roast mb-1">{p.title}</h5>
                    <div className="fs-3 text-secondary font-serif mb-2">₹{p.price?.toLocaleString()}</div>
                    <p className="small text-muted mb-0">{p.description}</p>
                  </div>
                  <div className="pt-3 border-top mt-3 d-flex justify-content-between align-items-center gap-2">
                    <button onClick={() => openEditPlanModal(p)} className="btn btn-sm btn-outline-roast rounded-3 fw-bold d-flex align-items-center gap-1">
                      <Edit2 size={13} />
                      <span>Edit</span>
                    </button>
                    <button onClick={() => handleTogglePlanActive(p)} className="btn btn-sm btn-light border rounded-3 small fw-semibold">
                      {p.isActive !== false ? 'Hide' : 'Show'}
                    </button>
                    <button onClick={() => handleDeletePlan(p._id)} className="btn btn-sm btn-link text-danger p-0" title="Delete">
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 5. Menu */}
      {activeTab === 'menu' && (
        <div className="d-flex flex-column gap-3">
          <div className="d-flex justify-content-between align-items-center mb-2">
            <div>
              <h5 className="font-serif fw-bold text-roast mb-0">Kitchen Menu Catalog</h5>
              <span className="text-muted small">Add, edit, hide, or delete dishes shown on the Daily Menu page.</span>
            </div>
            <div className="d-flex gap-2">
              <button onClick={openAddMenuModal} className="btn btn-sm btn-roast rounded-pill px-3 fw-bold d-flex align-items-center gap-1">
                <Plus size={14} />
                <span>Add Menu Dish</span>
              </button>
              <button onClick={handleRefreshMenu} className="btn btn-sm btn-light rounded-3 d-flex align-items-center gap-1">
                <RefreshCw size={14} />
                <span>Refresh</span>
              </button>
            </div>
          </div>

          <div className="row g-3">
            {menuItems.map((m) => (
              <div key={m._id} className="col-12 col-md-6">
                <div className={`card dr-card p-3 d-flex flex-column gap-2 h-100 ${m.isAvailable === false ? 'opacity-75 border-secondary' : ''}`}>
                  <div className="d-flex flex-row align-items-center gap-3">
                    <img src={m.image} alt={m.name} className="rounded-3 object-fit-cover flex-shrink-0" style={{ width: '64px', height: '64px' }} />
                    <div className="flex-grow-1 min-w-0">
                      <div className="d-flex align-items-center gap-2 mb-1">
                        <span className="small text-muted text-uppercase fw-bold" style={{ fontSize: '0.65rem' }}>{m.category}</span>
                        <span className={`badge rounded-pill ${m.isAvailable !== false ? 'bg-success bg-opacity-10 text-success' : 'bg-secondary bg-opacity-10 text-secondary'}`} style={{ fontSize: '0.65rem' }}>
                          {m.isAvailable !== false ? 'Available' : 'Hidden'}
                        </span>
                      </div>
                      <h6 className="fw-bold text-dark mb-0 small text-truncate">{m.name}</h6>
                      <span className="fw-bold text-secondary font-serif">₹{m.price}</span>
                    </div>
                  </div>
                  <div className="d-flex justify-content-between align-items-center pt-2 border-top mt-auto">
                    <button onClick={() => openEditMenuModal(m)} className="btn btn-sm btn-outline-roast rounded-3 fw-bold d-flex align-items-center gap-1">
                      <Edit2 size={13} />
                      <span>Edit</span>
                    </button>
                    <div className="d-flex align-items-center gap-2">
                        <div className="form-check form-switch">
                          <input
                            className="form-check-input"
                            type="checkbox"
                            id={`toggle-${m._id}`}
                            checked={m.isAvailable !== false}
                            onChange={() => handleToggleMenuAvailability(m)}
                          />
                          <label className="form-check-label" htmlFor={`toggle-${m._id}`}>Available</label>
                        </div>
                      <button onClick={() => handleDeleteMenuItem(m._id)} className="btn btn-sm btn-link text-danger p-1" title="Delete Dish">
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 6. Coupons */}
      {activeTab === 'coupons' && (
        <div className="d-flex flex-column gap-3">
          <div className="d-flex justify-content-between align-items-center mb-2">
            <h5 className="font-serif fw-bold text-roast mb-0">Active Coupons</h5>
            <button onClick={() => setShowCouponModal(true)} className="btn btn-sm btn-roast rounded-pill px-3 fw-bold d-flex align-items-center gap-1">
              <Plus size={14} />
              <span>Create Coupon</span>
            </button>
          </div>

          <div className="row g-3">
            {coupons.map((c) => (
              <div key={c._id} className="col-12 col-sm-4">
                <div className="card dr-card p-3">
                  <div className="d-flex justify-content-between align-items-center mb-2">
                    <span className="font-monospace fw-bold fs-6 text-secondary">{c.code}</span>
                    <div className="d-flex align-items-center gap-2">
                      <span className="badge bg-success bg-opacity-10 text-success">{c.discountPercent}% OFF</span>
                      <button
                        onClick={() => handleDeleteCoupon(c._id || c.id)}
                        className="btn btn-link text-danger p-0"
                        title="Delete Coupon"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                  <span className="text-muted small" style={{ fontSize: '0.75rem' }}>Min Order: ₹{c.minOrderAmount} • Max: ₹{c.maxDiscount}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 7. Enquiries */}
      {activeTab === 'enquiries' && (
        <div className="d-flex flex-column gap-3">
          {enquiries.length === 0 ? (
            <div className="card dr-card p-5 text-center">
              <MessageSquare size={40} className="text-muted mx-auto mb-2" />
              <h5 className="font-serif fw-bold text-roast">No Customer Enquiries Yet</h5>
              <p className="text-muted small mb-0">General, corporate, and catering enquiries from /contact will appear here.</p>
            </div>
          ) : (
            enquiries.map((enq) => (
              <div key={enq._id || enq.id} className="card dr-card p-4">
                <div className="d-flex flex-column flex-md-row justify-content-between align-items-start gap-3">
                  <div>
                    <div className="d-flex flex-wrap align-items-center gap-2 mb-1">
                      <span className={`badge rounded-pill text-uppercase px-2 py-1 fw-bold ${enq.status === 'resolved'
                          ? 'bg-success bg-opacity-10 text-success'
                          : enq.status === 'in_progress'
                            ? 'bg-warning bg-opacity-10 text-warning'
                            : 'bg-terracotta text-white'
                        }`}>
                        {enq.status}
                      </span>
                      <span className="badge rounded-pill bg-cream text-roast border text-uppercase">
                        {enq.enquiryType}
                      </span>
                      <span className="small text-muted">
                        {new Date(enq.createdAt).toLocaleString()}
                      </span>
                    </div>
                    <h6 className="font-serif fw-bold text-roast mb-1">{enq.subject}</h6>
                    <p className="small text-dark mb-2">{enq.message}</p>
                    <div className="small text-muted mb-2">
                      <strong>{enq.name}</strong> • {enq.phone} • {enq.email}
                    </div>
                    {enq.adminNote && (
                      <div className="small bg-cream rounded-3 px-3 py-2 text-roast">
                        <strong>Admin Note:</strong> {enq.adminNote}
                      </div>
                    )}
                  </div>

                  <div className="d-flex flex-column align-items-stretch gap-2 flex-shrink-0" style={{ minWidth: '170px' }}>
                    <select
                      value={enq.status}
                      onChange={async (e) => {
                        try {
                          const res = await api.updateEnquiryStatus(enq._id || enq.id, { status: e.target.value });
                          if (res.success) {
                            toast.success(`Enquiry marked ${e.target.value}`);
                            loadAllAdminData();
                          }
                        } catch (err) {
                          toast.error(err.message || 'Failed to update enquiry');
                        }
                      }}
                      className="form-select form-select-sm rounded-3 bg-light fw-bold"
                    >
                      <option value="new">New</option>
                      <option value="in_progress">In Progress</option>
                      <option value="resolved">Resolved</option>
                    </select>
                    <button
                      type="button"
                      onClick={async () => {
                        const note = window.prompt('Enter internal note for this enquiry:', enq.adminNote || '');
                        if (note === null) return;
                        try {
                          const res = await api.updateEnquiryStatus(enq._id || enq.id, { adminNote: note });
                          if (res.success) {
                            toast.success('Enquiry note saved');
                            loadAllAdminData();
                          }
                        } catch (err) {
                          toast.error(err.message || 'Failed to save note');
                        }
                      }}
                      className="btn btn-sm btn-outline-roast rounded-3 fw-bold"
                    >
                      {enq.adminNote ? 'Edit Note' : 'Add Note'}
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* 5. Plans */}
        {activeTab === 'plans' && (
          <div className="d-flex flex-column gap-3">
            <div className="d-flex justify-content-between align-items-center mb-2">
              <h5 className="font-serif fw-bold text-roast mb-0">Tiffin Plans</h5>
              <button onClick={openAddPlanModal} className="btn btn-sm btn-roast">
                <Plus size={14} className="me-1"/>Add Plan
              </button>
            </div>
            {plans.length===0 ? (
              <div className="card dr-card p-5 text-center">
                <Tag size={40} className="text-muted mx-auto mb-2"/>
                <h5 className="font-serif fw-bold text-roast">No Plans Added</h5>
                <p className="text-muted small mb-0">Create a new plan using the button above.</p>
              </div>
            ) : (
              <div className="row g-3">
                {plans.map(plan=>(
                  <div key={plan._id||plan.id} className="col-12 col-md-6 col-lg-4">
                    <div className="card dr-card p-3 h-100 d-flex flex-column">
                      <h6 className="font-serif fw-bold text-roast">{plan.title}</h6>
                      <p className="mb-1"><strong>Price:</strong> ₹{plan.price}</p>
                      <p className="mb-1"><strong>Meals/Day:</strong> {plan.mealsPerDay}</p>
                      <p className="mb-1"><strong>Duration:</strong> {plan.durationDays} days</p>
                      <div className="mt-auto d-flex gap-2">
                        <button onClick={()=>openEditPlanModal(plan)} className="btn btn-sm btn-outline-roast">
                          <Edit2 size={14}/>Edit
                        </button>
                        <button onClick={()=>handleTogglePlanActive(plan)} className="btn btn-sm btn-outline-roast">
                          {plan.isActive===false?'Show':'Hide'}
                        </button>
                        <button onClick={()=>handleDeletePlan(plan._id||plan.id)} className="btn btn-sm btn-outline-danger">
                          <Trash2 size={14}/>Delete
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
        {/* 8. Customers / Users */}
      {activeTab === 'users' && (
        <div className="card dr-card overflow-hidden">
          <div className="card-header bg-white p-3 border-bottom d-flex justify-content-between align-items-center">
            <h5 className="font-serif fw-bold text-roast mb-0 fs-6">Registered Customers &amp; Users</h5>
            <span className="badge bg-light text-dark border small">{users.length} Total</span>
          </div>
          <div className="table-responsive">
            <table className="table table-hover align-middle small mb-0">
              <thead className="table-light">
                <tr className="text-roast fw-bold">
                  <th scope="col" className="py-3 px-3">Name</th>
                  <th scope="col" className="py-3 px-3">Contact</th>
                  <th scope="col" className="py-3 px-3">Role</th>
                  <th scope="col" className="py-3 px-3">Active Subs</th>
                  <th scope="col" className="py-3 px-3">Paid / Pending</th>
                  <th scope="col" className="py-3 px-3">Joined</th>
                  <th scope="col" className="py-3 px-3">Details</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u._id || u.id}>
                    <td className="py-3 px-3 fw-bold text-dark">{u.name}</td>
                    <td className="py-3 px-3 text-muted">
                      <div>{u.email}</div>
                      <span className="small">{u.phone}</span>
                    </td>
                    <td className="py-3 px-3">
                      <span className={`badge rounded-pill text-uppercase px-2 py-1 fw-bold ${u.role === 'admin' ? 'bg-terracotta text-white' : 'bg-cream text-roast border'
                        }`}>
                        {u.role}
                      </span>
                    </td>
                    <td className="py-3 px-3 fw-bold text-dark">{u.activeSubscriptionsCount ?? 0}</td>
                    <td className="py-3 px-3">
                      <span className="text-success fw-bold">₹{(u.totalPaid ?? 0).toLocaleString()}</span>
                      {(u.pendingBalance ?? 0) > 0 && (
                        <span className="d-block text-danger small fw-bold">Due: ₹{u.pendingBalance.toLocaleString()}</span>
                      )}
                    </td>
                    <td className="py-3 px-3 text-muted">{new Date(u.createdAt).toLocaleDateString()}</td>
                    <td className="py-3 px-3">
                      <button
                        onClick={() => handleViewCustomerDetails(u._id || u.id)}
                        className="btn btn-sm btn-outline-roast rounded-3 fw-bold d-flex align-items-center gap-1"
                      >
                        <Eye size={13} />
                        <span>View</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 9. Admin Notifications */}
      {activeTab === 'notifications' && (
        <div className="card dr-card p-4">
          <div className="d-flex justify-content-between align-items-center pb-3 border-bottom mb-3">
            <h5 className="font-serif fw-bold text-roast mb-0">Admin Notification Inbox</h5>
            {notifications.some(n => !n.isRead) && (
              <button
                onClick={async () => {
                  try {
                    await api.markAllNotificationsRead();
                    toast.success('All notifications marked as read');
                    loadAllAdminData();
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
              <p className="mb-0">No notifications yet. New customer registrations, orders, and payments will appear here.</p>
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
                          loadAllAdminData();
                        } catch (err) { toast.error(err.message); }
                      }}
                      className="btn btn-sm btn-light border rounded-pill px-2 py-1 small flex-shrink-0"
                    >
                      <CheckCircle size={14} />
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Plan Add/Edit Modal */}
      {showPlanModal && (
        <div className="modal-backdrop-responsive" style={{ backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 1050 }}>
          <div className="card dr-card modal-card-responsive p-4" style={{ maxWidth: '480px' }}>
            <h5 className="font-serif fw-bold text-roast mb-3">{editingPlan ? 'Edit Tiffin Plan' : 'Add Tiffin Plan'}</h5>
            <form onSubmit={handleSavePlan} className="d-flex flex-column gap-2 small">
              <div>
                <label className="form-label fw-bold text-dark mb-1">Plan Title</label>
                <input
                  type="text"
                  required
                  value={newPlan.title}
                  onChange={(e) => setNewPlan({ ...newPlan, title: e.target.value })}
                  placeholder="Monthly 2-Meal (₹4,499)"
                  className="form-control form-control-sm rounded-3 bg-light"
                />
              </div>
              <div className="row g-2">
                <div className="col-4">
                  <label className="form-label fw-bold text-dark mb-1">Type</label>
                  <select
                    value={newPlan.type}
                    onChange={(e) => {
                      const nextType = e.target.value;
                      setNewPlan({ ...newPlan, type: nextType, durationDays: nextType === 'monthly' ? 30 : 7 });
                    }}
                    className="form-select form-select-sm rounded-3 bg-light"
                  >
                    <option value="weekly">Weekly (7d)</option>
                    <option value="monthly">Monthly (30d)</option>
                  </select>
                </div>
                <div className="col-4">
                  <label className="form-label fw-bold text-dark mb-1">Meals / Day</label>
                  <select
                    value={newPlan.mealsPerDay}
                    onChange={(e) => setNewPlan({ ...newPlan, mealsPerDay: Number(e.target.value) })}
                    className="form-select form-select-sm rounded-3 bg-light"
                  >
                    <option value={1}>1 Meal</option>
                    <option value={2}>2 Meals</option>
                    <option value={3}>3 Meals</option>
                  </select>
                </div>
                <div className="col-4">
                  <label className="form-label fw-bold text-dark mb-1">Price (₹)</label>
                  <input
                    type="number"
                    required
                    value={newPlan.price}
                    onChange={(e) => setNewPlan({ ...newPlan, price: Number(e.target.value) })}
                    className="form-control form-control-sm rounded-3 bg-light"
                  />
                </div>
              </div>
              <div className="row g-2">
                <div className="col-6">
                  <label className="form-label fw-bold text-dark mb-1">Duration (Days)</label>
                  <input
                    type="number"
                    required
                    value={newPlan.durationDays}
                    onChange={(e) => setNewPlan({ ...newPlan, durationDays: Number(e.target.value) })}
                    className="form-control form-control-sm rounded-3 bg-light"
                  />
                </div>
                <div className="col-6">
                  <label className="form-label fw-bold text-dark mb-1">Badge (Optional)</label>
                  <input
                    type="text"
                    value={newPlan.badge || ''}
                    onChange={(e) => setNewPlan({ ...newPlan, badge: e.target.value })}
                    placeholder="Most Popular"
                    className="form-control form-control-sm rounded-3 bg-light"
                  />
                </div>
              </div>
              <div>
                <label className="form-label fw-bold text-dark mb-1">Description</label>
                <textarea
                  rows={2}
                  required
                  value={newPlan.description}
                  onChange={(e) => setNewPlan({ ...newPlan, description: e.target.value })}
                  className="form-control form-control-sm rounded-3 bg-light"
                />
              </div>
              <div className="d-flex gap-3 mt-1">
                <label className="form-check-label d-flex align-items-center gap-1">
                  <input
                    type="checkbox"
                    checked={Boolean(newPlan.isPopular)}
                    onChange={(e) => setNewPlan({ ...newPlan, isPopular: e.target.checked })}
                    className="form-check-input mt-0"
                  />
                  <span>Mark as Popular</span>
                </label>
                <label className="form-check-label d-flex align-items-center gap-1">
                  <input
                    type="checkbox"
                    checked={newPlan.isActive !== false}
                    onChange={(e) => setNewPlan({ ...newPlan, isActive: e.target.checked })}
                    className="form-check-input mt-0"
                  />
                  <span>Active on Website</span>
                </label>
              </div>
              <div className="d-flex justify-content-end gap-2 pt-3">
                <button type="button" onClick={() => { setShowPlanModal(false); setEditingPlan(null); }} className="btn btn-sm btn-light border px-3 rounded-3">Cancel</button>
                <button type="submit" className="btn btn-sm btn-roast px-3 rounded-3 fw-bold">{editingPlan ? 'Update Plan' : 'Save Plan'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Menu Add/Edit Modal */}
      {showMenuModal && (
        <div className="modal-backdrop-responsive" style={{ backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 1050 }}>
          <div className="card dr-card modal-card-responsive p-4" style={{ maxWidth: '480px' }}>
            <h5 className="font-serif fw-bold text-roast mb-3">{editingMenuItem ? 'Edit Kitchen Dish' : 'Add Kitchen Dish'}</h5>
            <form onSubmit={handleSaveMenuItem} className="d-flex flex-column gap-2 small">
              <div>
                <label className="form-label fw-bold text-dark mb-1">Dish Name</label>
                <input
                  type="text"
                  required
                  value={newMenuItem.name}
                  onChange={(e) => setNewMenuItem({ ...newMenuItem, name: e.target.value })}
                  placeholder="Royal Shahi Paneer Thali"
                  className="form-control form-control-sm rounded-3 bg-light"
                />
              </div>
              <div className="row g-2">
                <div className="col-4">
                  <label className="form-label fw-bold text-dark mb-1">Category</label>
                  <select
                    value={newMenuItem.category}
                    onChange={(e) => setNewMenuItem({ ...newMenuItem, category: e.target.value })}
                    className="form-select form-select-sm rounded-3 bg-light"
                  >
                    <option value="breakfast">Breakfast</option>
                    <option value="lunch">Lunch</option>
                    <option value="dinner">Dinner</option>
                    <option value="addon">Add-On</option>
                  </select>
                </div>
                <div className="col-4">
                  <label className="form-label fw-bold text-dark mb-1">Price (₹)</label>
                  <input
                    type="number"
                    required
                    value={newMenuItem.price}
                    onChange={(e) => setNewMenuItem({ ...newMenuItem, price: Number(e.target.value) })}
                    className="form-control form-control-sm rounded-3 bg-light"
                  />
                </div>
                <div className="col-4">
                  <label className="form-label fw-bold text-dark mb-1">Calories</label>
                  <input
                    type="number"
                    value={newMenuItem.calories || 350}
                    onChange={(e) => setNewMenuItem({ ...newMenuItem, calories: Number(e.target.value) })}
                    className="form-control form-control-sm rounded-3 bg-light"
                  />
                </div>
              </div>
              <div className="row g-2">
                <div className="col-6">
                  <label className="form-label fw-bold text-dark mb-1">Portion</label>
                  <input
                    type="text"
                    value={newMenuItem.portion || ''}
                    onChange={(e) => setNewMenuItem({ ...newMenuItem, portion: e.target.value })}
                    className="form-control form-control-sm rounded-3 bg-light"
                  />
                </div>
                <div className="col-6">
                  <label className="form-label fw-bold text-dark mb-1">Image URL</label>
                  <input
                    type="text"
                    value={newMenuItem.image || ''}
                    onChange={(e) => setNewMenuItem({ ...newMenuItem, image: e.target.value })}
                    className="form-control form-control-sm rounded-3 bg-light"
                  />
                </div>
              </div>
              <div>
                <label className="form-label fw-bold text-dark mb-1">Description</label>
                <textarea
                  rows={2}
                  required
                  value={newMenuItem.description}
                  onChange={(e) => setNewMenuItem({ ...newMenuItem, description: e.target.value })}
                  className="form-control form-control-sm rounded-3 bg-light"
                />
              </div>
              <div className="d-flex gap-3 mt-1">
                <label className="form-check-label d-flex align-items-center gap-1">
                  <input
                    type="checkbox"
                    checked={newMenuItem.isVeg !== false}
                    onChange={(e) => setNewMenuItem({ ...newMenuItem, isVeg: e.target.checked })}
                    className="form-check-input mt-0"
                  />
                  <span>Pure Veg</span>
                </label>
                <label className="form-check-label d-flex align-items-center gap-1">
                  <input
                    type="checkbox"
                    checked={newMenuItem.isAvailable !== false}
                    onChange={(e) => setNewMenuItem({ ...newMenuItem, isAvailable: e.target.checked })}
                    className="form-check-input mt-0"
                  />
                  <span>Available on Menu</span>
                </label>
              </div>
              <div className="d-flex justify-content-end gap-2 pt-3">
                <button type="button" onClick={() => { setShowMenuModal(false); setEditingMenuItem(null); }} className="btn btn-sm btn-light border px-3 rounded-3">Cancel</button>
                <button type="submit" className="btn btn-sm btn-roast px-3 rounded-3 fw-bold">{editingMenuItem ? 'Update Dish' : 'Save Dish'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Coupon Modal */}
      {showCouponModal && (
        <div className="modal-backdrop-responsive" style={{ backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 1050 }}>
          <div className="card dr-card modal-card-responsive p-4" style={{ maxWidth: '420px' }}>
            <h5 className="font-serif fw-bold text-roast mb-3">Create Promo Coupon</h5>
            <form onSubmit={handleCreateCoupon} className="d-flex flex-column gap-2 small">
              <div>
                <label className="form-label fw-bold text-dark mb-1">Coupon Code</label>
                <input
                  type="text"
                  required
                  value={newCoupon.code}
                  onChange={(e) => setNewCoupon({ ...newCoupon, code: e.target.value.toUpperCase() })}
                  placeholder="DABBA15"
                  className="form-control form-control-sm rounded-3 bg-light font-monospace"
                />
              </div>
              <div className="row g-2">
                <div className="col-4">
                  <label className="form-label fw-bold text-dark mb-1">Discount %</label>
                  <input
                    type="number"
                    required
                    min={1}
                    max={90}
                    value={newCoupon.discountPercent}
                    onChange={(e) => setNewCoupon({ ...newCoupon, discountPercent: Number(e.target.value) })}
                    className="form-control form-control-sm rounded-3 bg-light"
                  />
                </div>
                <div className="col-4">
                  <label className="form-label fw-bold text-dark mb-1">Max Off (₹)</label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={newCoupon.maxDiscount}
                    onChange={(e) => setNewCoupon({ ...newCoupon, maxDiscount: Number(e.target.value) })}
                    className="form-control form-control-sm rounded-3 bg-light"
                  />
                </div>
                <div className="col-4">
                  <label className="form-label fw-bold text-dark mb-1">Min Order (₹)</label>
                  <input
                    type="number"
                    required
                    min={0}
                    value={newCoupon.minOrderAmount}
                    onChange={(e) => setNewCoupon({ ...newCoupon, minOrderAmount: Number(e.target.value) })}
                    className="form-control form-control-sm rounded-3 bg-light"
                  />
                </div>
              </div>
              <div className="d-flex justify-content-end gap-2 pt-3">
                <button type="button" onClick={() => setShowCouponModal(false)} className="btn btn-sm btn-light border px-3 rounded-3">Cancel</button>
                <button type="submit" className="btn btn-sm btn-roast px-3 rounded-3 fw-bold">Save Coupon</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Subscription Admin Edit Modal */}
      {editingSub && (
        <div className="modal-backdrop-responsive" style={{ backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 1050 }}>
          <div className="card dr-card modal-card-responsive p-4" style={{ maxWidth: '440px' }}>
            <h5 className="font-serif fw-bold text-roast mb-3">Manage Subscription {editingSub.subscriptionNumber}</h5>
            <form onSubmit={handleAdminSubUpdate} className="d-flex flex-column gap-2 small">
              <div>
                <label className="form-label fw-bold text-dark mb-1">Status</label>
                <select
                  value={subEditForm.status}
                  onChange={(e) => setSubEditForm({ ...subEditForm, status: e.target.value })}
                  className="form-select form-select-sm rounded-3 bg-light"
                >
                  <option value="active">Active</option>
                  <option value="paused">Paused</option>
                  <option value="completed">Completed</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>
              <div className="row g-2">
                <div className="col-6">
                  <label className="form-label fw-bold text-dark mb-1">Remaining Days</label>
                  <input
                    type="number"
                    min={0}
                    value={subEditForm.remainingDays}
                    onChange={(e) => setSubEditForm({ ...subEditForm, remainingDays: Number(e.target.value) })}
                    className="form-control form-control-sm rounded-3 bg-light"
                  />
                </div>
                <div className="col-6">
                  <label className="form-label fw-bold text-dark mb-1">Total Days</label>
                  <input
                    type="number"
                    min={1}
                    value={subEditForm.totalDays}
                    onChange={(e) => setSubEditForm({ ...subEditForm, totalDays: Number(e.target.value) })}
                    className="form-control form-control-sm rounded-3 bg-light"
                  />
                </div>
              </div>
              <div>
                <label className="form-label fw-bold text-dark mb-1">End Date</label>
                <input
                  type="date"
                  value={subEditForm.endDate}
                  onChange={(e) => setSubEditForm({ ...subEditForm, endDate: e.target.value })}
                  className="form-control form-control-sm rounded-3 bg-light"
                />
              </div>
              <div className="d-flex justify-content-end gap-2 pt-3">
                <button type="button" onClick={() => setEditingSub(null)} className="btn btn-sm btn-light border px-3 rounded-3">Cancel</button>
                <button type="submit" className="btn btn-sm btn-roast px-3 rounded-3 fw-bold">Save Changes</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Manual Payment Record Modal */}
      {paymentModalOrder && (
        <div className="modal-backdrop-responsive" style={{ backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 1050 }}>
          <div className="card dr-card modal-card-responsive p-4" style={{ maxWidth: '420px' }}>
            <h5 className="font-serif fw-bold text-roast mb-3">Record Payment ({paymentModalOrder.orderNumber})</h5>
            <form onSubmit={handleRecordManualPayment} className="d-flex flex-column gap-2 small">
              <div>
                <label className="form-label fw-bold text-dark mb-1">Amount Received (₹)</label>
                <input
                  type="number"
                  required
                  min={1}
                  value={manualPaymentForm.amount}
                  onChange={(e) => setManualPaymentForm({ ...manualPaymentForm, amount: e.target.value })}
                  className="form-control form-control-sm rounded-3 bg-light"
                />
              </div>
              <div>
                <label className="form-label fw-bold text-dark mb-1">Payment Method</label>
                <select
                  value={manualPaymentForm.method}
                  onChange={(e) => setManualPaymentForm({ ...manualPaymentForm, method: e.target.value })}
                  className="form-select form-select-sm rounded-3 bg-light"
                >
                  <option value="cash">Cash (COD)</option>
                  <option value="upi">Direct UPI</option>
                  <option value="bank_transfer">Bank Transfer</option>
                </select>
              </div>
              <div>
                <label className="form-label fw-bold text-dark mb-1">Reference / Receipt ID (Optional)</label>
                <input
                  type="text"
                  value={manualPaymentForm.referenceId}
                  onChange={(e) => setManualPaymentForm({ ...manualPaymentForm, referenceId: e.target.value })}
                  placeholder="UPI Ref / Receipt #"
                  className="form-control form-control-sm rounded-3 bg-light"
                />
              </div>
              <div className="d-flex justify-content-end gap-2 pt-3">
                <button type="button" onClick={() => setPaymentModalOrder(null)} className="btn btn-sm btn-light border px-3 rounded-3">Cancel</button>
                <button type="submit" className="btn btn-sm btn-success px-3 rounded-3 fw-bold">Record Payment</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Customer Detail Modal */}
      {selectedCustomerDetails && (
        <div className="modal-backdrop-responsive" style={{ backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 1050 }}>
          <div className="card dr-card modal-card-responsive p-4" style={{ maxWidth: '680px', maxHeight: '85vh', overflowY: 'auto' }}>
            <div className="d-flex justify-content-between align-items-center pb-2 border-bottom mb-3">
              <div>
                <h5 className="font-serif fw-bold text-roast mb-0">{selectedCustomerDetails.user?.name}</h5>
                <span className="text-muted small">{selectedCustomerDetails.user?.email} • {selectedCustomerDetails.user?.phone}</span>
              </div>
              <button onClick={() => setSelectedCustomerDetails(null)} className="btn btn-sm btn-light rounded-circle p-1">
                <X size={18} />
              </button>
            </div>

            <div className="row g-2 mb-3">
              <div className="col-3">
                <div className="p-2 rounded-3 bg-light border text-center">
                  <span className="small text-muted d-block" style={{ fontSize: '0.7rem' }}>Billed</span>
                  <strong className="text-dark">₹{selectedCustomerDetails.summary?.totalBilled?.toLocaleString()}</strong>
                </div>
              </div>
              <div className="col-3">
                <div className="p-2 rounded-3 bg-light border text-center">
                  <span className="small text-muted d-block" style={{ fontSize: '0.7rem' }}>Paid</span>
                  <strong className="text-success">₹{selectedCustomerDetails.summary?.totalPaid?.toLocaleString()}</strong>
                </div>
              </div>
              <div className="col-3">
                <div className="p-2 rounded-3 bg-light border text-center">
                  <span className="small text-muted d-block" style={{ fontSize: '0.7rem' }}>Pending</span>
                  <strong className="text-danger">₹{selectedCustomerDetails.summary?.pendingBalance?.toLocaleString()}</strong>
                </div>
              </div>
              <div className="col-3">
                <div className="p-2 rounded-3 bg-light border text-center">
                  <span className="small text-muted d-block" style={{ fontSize: '0.7rem' }}>Delivered</span>
                  <strong className="text-roast">{selectedCustomerDetails.summary?.deliveredTiffins} meals</strong>
                </div>
              </div>
            </div>

            <h6 className="fw-bold text-roast small mb-2">Subscriptions ({selectedCustomerDetails.subscriptions?.length || 0})</h6>
            <div className="d-flex flex-column gap-2 mb-3">
              {(selectedCustomerDetails.subscriptions || []).map(s => (
                <div key={s.id} className="p-2 rounded-3 bg-cream border small d-flex justify-content-between">
                  <div>
                    <strong>{s.planTitle}</strong> ({s.subscriptionNumber})
                    <div className="text-muted" style={{ fontSize: '0.72rem' }}>Remaining: {s.remainingDays}/{s.totalDays} days</div>
                  </div>
                  <span className="badge bg-roast text-white align-self-center text-uppercase">{s.status}</span>
                </div>
              ))}
            </div>

            <h6 className="fw-bold text-roast small mb-2">Recent Orders ({selectedCustomerDetails.orders?.length || 0})</h6>
            <div className="d-flex flex-column gap-2 mb-3">
              {(selectedCustomerDetails.orders || []).slice(0, 5).map(o => (
                <div key={o.id} className="p-2 rounded-3 bg-light border small d-flex justify-content-between">
                  <div>
                    <strong className="font-monospace">{o.orderNumber}</strong> • ₹{o.totalAmount}
                  </div>
                  <span className="text-uppercase fw-bold">{o.paymentStatus} / {o.orderStatus}</span>
                </div>
              ))}
            </div>

            {selectedCustomerDetails.user?.addresses?.length > 0 && (
              <>
                <h6 className="fw-bold text-roast small mb-2">Saved Addresses ({selectedCustomerDetails.user.addresses.length})</h6>
                <div className="d-flex flex-column gap-2 mb-3">
                  {selectedCustomerDetails.user.addresses.map((addr, idx) => (
                    <div key={idx} className="p-2 rounded-3 bg-light border small">
                      {addr.street}, {addr.area} ({addr.city || 'Mohali'} - {addr.pincode})
                    </div>
                  ))}
                </div>
              </>
            )}

            <h6 className="fw-bold text-roast small mb-2">Recent Deliveries ({selectedCustomerDetails.deliveries?.length || 0})</h6>
            <div className="d-flex flex-column gap-2 mb-3">
              {(selectedCustomerDetails.deliveries || []).slice(0, 5).map(d => (
                <div key={d.id} className="p-2 rounded-3 bg-light border small d-flex justify-content-between">
                  <span>{d.deliveryDate} • <strong className="text-capitalize">{d.mealType}</strong></span>
                  <span className="badge bg-success bg-opacity-10 text-success text-uppercase">{d.status}</span>
                </div>
              ))}
            </div>

            {editingCustomerForm && (
              <form onSubmit={handleUpdateCustomer} className="p-3 rounded-3 bg-light border small mt-2">
                <h6 className="fw-bold text-roast small mb-2">Edit Customer Profile</h6>
                <div className="row g-2">
                  <div className="col-12 col-sm-4">
                    <input
                      type="text"
                      required
                      value={editingCustomerForm.name}
                      onChange={(e) => setEditingCustomerForm({ ...editingCustomerForm, name: e.target.value })}
                      placeholder="Name"
                      className="form-control form-control-sm rounded-3"
                    />
                  </div>
                  <div className="col-12 col-sm-4">
                    <input
                      type="text"
                      required
                      value={editingCustomerForm.phone}
                      onChange={(e) => setEditingCustomerForm({ ...editingCustomerForm, phone: e.target.value })}
                      placeholder="Phone"
                      className="form-control form-control-sm rounded-3"
                    />
                  </div>
                  <div className="col-12 col-sm-4 d-flex gap-2">
                    <select
                      value={editingCustomerForm.role}
                      onChange={(e) => setEditingCustomerForm({ ...editingCustomerForm, role: e.target.value })}
                      className="form-select form-select-sm rounded-3"
                    >
                      <option value="customer">Customer</option>
                      <option value="admin">Admin</option>
                    </select>
                    <button type="submit" className="btn btn-sm btn-roast rounded-3 fw-bold flex-shrink-0">Save</button>
                  </div>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

        </div>
      </div>

    </div>
  );
}
