// Centralized API client with JWT token attachment and consistent error handling
const getApiBaseUrl = () => {
  // In production builds, ALWAYS use relative '/api' on same origin (avoids Mixed Content & localhost fails)
  if (import.meta.env.PROD) {
    const configured = import.meta.env.VITE_API_URL;
    if (configured && !configured.includes('localhost') && !configured.includes('127.0.0.1')) {
      return configured;
    }
    return '/api';
  }

  // In local development, use configured URL or relative '/api' (proxied by Vite)
  if (import.meta.env.VITE_API_URL && !import.meta.env.VITE_API_URL.includes('localhost:5001')) {
    return import.meta.env.VITE_API_URL;
  }
  return '/api';
};

const API_BASE_URL = getApiBaseUrl();

export const apiFetch = async (endpoint, options = {}) => {
  const token = localStorage.getItem('dabbaroti_token');

  const headers = {
    'Content-Type': 'application/json',
    ...(token && { Authorization: `Bearer ${token}` }),
    ...options.headers,
  };

  const config = {
    ...options,
    headers,
  };

  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, config);
    const text = await response.text();
    let data;
    try {
      data = JSON.parse(text);
    } catch {
      throw new Error(`Server returned unexpected response (status ${response.status}). Please check API connection.`);
    }

    if (!response.ok) {
      throw new Error(data.message || 'Something went wrong. Please try again.');
    }

    return data;
  } catch (error) {
    console.error(`API Error [${endpoint}]:`, error.message);
    throw error;
  }
};

export const api = {
  // Auth
  login: (credentials) => apiFetch('/auth/login', { method: 'POST', body: JSON.stringify(credentials) }),
  register: (userData) => apiFetch('/auth/register', { method: 'POST', body: JSON.stringify(userData) }),
  getOAuthProviders: () => apiFetch('/auth/oauth/providers'),
  exchangeOAuthCode: (code) => apiFetch('/auth/oauth/exchange', { method: 'POST', body: JSON.stringify({ code }) }),
  getOAuthUrl: (provider, mode = 'login', redirect = '/dashboard') => {
    const params = new URLSearchParams({ mode, redirect });
    return `${API_BASE_URL}/auth/oauth/${provider}?${params.toString()}`;
  },
  forgotPassword: (email) => apiFetch('/auth/forgot-password', { method: 'POST', body: JSON.stringify({ email }) }),
  resetPassword: (payload) => apiFetch('/auth/reset-password', { method: 'POST', body: JSON.stringify(payload) }),
  getProfile: () => apiFetch('/auth/profile'),
  updateProfile: (data) => apiFetch('/auth/profile', { method: 'PUT', body: JSON.stringify(data) }),
  addAddress: (address) => apiFetch('/auth/address', { method: 'POST', body: JSON.stringify(address) }),

  // Plans
  getPlans: (type) => apiFetch(`/plans${type ? `?type=${type}` : ''}`),
  getAllPlansAdmin: () => apiFetch('/plans/admin/all'),
  getPlanById: (id) => apiFetch(`/plans/${id}`),
  createPlan: (data) => apiFetch('/plans', { method: 'POST', body: JSON.stringify(data) }),
  updatePlan: (id, data) => apiFetch(`/plans/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deletePlan: (id) => apiFetch(`/plans/${id}`, { method: 'DELETE' }),

  // Custom Plans
  calculateCustomPlan: (payload) => apiFetch('/custom-plans/calculate', { method: 'POST', body: JSON.stringify(payload) }),
  submitCustomPlanRequest: (data) => apiFetch('/custom-plans/request', { method: 'POST', body: JSON.stringify(data) }),
  getMyCustomRequests: () => apiFetch('/custom-plans/my-requests'),
  getAllCustomRequests: () => apiFetch('/custom-plans/all'),
  updateCustomPlanStatus: (id, data) => apiFetch(`/custom-plans/${id}/status`, { method: 'PUT', body: JSON.stringify(data) }),

  // Menu
  getMenu: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return apiFetch(`/menu${query ? `?${query}` : ''}`);
  },
  getAllMenuAdmin: () => apiFetch('/menu/admin/all'),
  createMenuItem: (data) => apiFetch('/menu', { method: 'POST', body: JSON.stringify(data) }),
  updateMenuItem: (id, data) => apiFetch(`/menu/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteMenuItem: (id) => apiFetch(`/menu/${id}`, { method: 'DELETE' }),

  // Orders
  createOrder: (orderData) => apiFetch('/orders', { method: 'POST', body: JSON.stringify(orderData) }),
  getMyOrders: () => apiFetch('/orders/my-orders'),
  getOrderById: (id) => apiFetch(`/orders/${id}`),
  getAllOrders: () => apiFetch('/orders'),
  updateOrderStatus: (id, data) => apiFetch(`/orders/${id}/status`, { method: 'PUT', body: JSON.stringify(data) }),

  // Subscriptions
  getMySubscriptions: () => apiFetch('/subscriptions/my-subscriptions'),
  getAllSubscriptions: () => apiFetch('/subscriptions'),
  pauseSubscription: (id, data) => apiFetch(`/subscriptions/${id}/pause`, { method: 'PUT', body: JSON.stringify(data) }),
  resumeSubscription: (id) => apiFetch(`/subscriptions/${id}/resume`, { method: 'PUT' }),
  cancelSubscription: (id) => apiFetch(`/subscriptions/${id}/cancel`, { method: 'PUT' }),
  adminUpdateSubscription: (id, data) => apiFetch(`/subscriptions/${id}/admin-update`, { method: 'PUT', body: JSON.stringify(data) }),

  // Payments
  createRazorpayOrder: (payload) => apiFetch('/payments/razorpay/create-order', { method: 'POST', body: JSON.stringify(payload) }),
  verifyRazorpayPayment: (payload) => apiFetch('/payments/razorpay/verify', { method: 'POST', body: JSON.stringify(payload) }),
  getMyPayments: () => apiFetch('/payments/my-payments'),

  // Deliveries
  markDelivery: (data) => apiFetch('/deliveries', { method: 'POST', body: JSON.stringify(data) }),
  markBulkDelivery: (data) => apiFetch('/deliveries/bulk', { method: 'POST', body: JSON.stringify(data) }),
  getSubscriptionDeliveries: (subId) => apiFetch(`/deliveries/subscription/${subId}`),
  getMyDeliveries: () => apiFetch('/deliveries/my-deliveries'),
  getDeliverySummary: (subId) => apiFetch(`/deliveries/summary/${subId}`),
  updateDeliveryStatus: (id, data) => apiFetch(`/deliveries/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  getTodaysDeliveries: () => apiFetch('/deliveries/today'),
  getAllDeliveries: () => apiFetch('/deliveries'),

  // Notifications
  getNotifications: () => apiFetch('/notifications'),
  getUnreadNotificationCount: () => apiFetch('/notifications/unread-count'),
  markNotificationRead: (id) => apiFetch(`/notifications/${id}/read`, { method: 'PUT' }),
  markAllNotificationsRead: () => apiFetch('/notifications/read-all', { method: 'PUT' }),

  // Coupons
  applyCoupon: (code, cartAmount) => apiFetch('/coupons/apply', { method: 'POST', body: JSON.stringify({ code, cartAmount }) }),
  getCoupons: () => apiFetch('/coupons'),
  createCoupon: (data) => apiFetch('/coupons', { method: 'POST', body: JSON.stringify(data) }),
  deleteCoupon: (id) => apiFetch(`/coupons/${id}`, { method: 'DELETE' }),

  // Reviews
  getReviews: () => apiFetch('/reviews'),
  submitReview: (data) => apiFetch('/reviews', { method: 'POST', body: JSON.stringify(data) }),

  // Enquiries / Contact Us
  submitEnquiry: (data) => apiFetch('/enquiries', { method: 'POST', body: JSON.stringify(data) }),
  getAllEnquiries: () => apiFetch('/enquiries'),
  updateEnquiryStatus: (id, data) => apiFetch(`/enquiries/${id}/status`, { method: 'PUT', body: JSON.stringify(data) }),

  // Admin
  getAdminStats: () => apiFetch('/admin/stats'),
  getAdminUsers: () => apiFetch('/admin/users'),
  getCustomerDetails: (id) => apiFetch(`/admin/customers/${id}/details`),
  updateAdminUser: (id, data) => apiFetch(`/admin/users/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  getAdminPayments: () => apiFetch('/admin/payments'),
  recordManualPayment: (data) => apiFetch('/admin/payments/record', { method: 'POST', body: JSON.stringify(data) }),
};
