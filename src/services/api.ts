const API_BASE = 'http://localhost:5000/api';

async function request(endpoint: string, options: RequestInit = {}) {
  const token = localStorage.getItem('rm_token');

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> || {}),
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers,
  });

  const data = await response.json();

  if (!response.ok) {
    // ONLY CHANGE: Added this for 403 admin block
    if (response.status === 403) {
      throw new Error(data.message || 'Access denied. Admins must use admin portal.');
    }
    throw new Error(data.message || data.error || 'Something went wrong.');
  }

  return data;
}

export const api = {
  // Auth
  signup: (data: any) => request('/auth/signup', { method: 'POST', body: JSON.stringify(data) }),
  login: (data: any) => request('/auth/login', { method: 'POST', body: JSON.stringify(data) }),
  adminLogin: (data: any) => request('/auth/admin/login', { method: 'POST', body: JSON.stringify(data) }), // ONLY CHANGE: Added this
  generateOtp: (data: any) => request('/auth/generate-otp', { method: 'POST', body: JSON.stringify(data) }),
  verifyPhone: (data: any) => request('/auth/verify-phone', { method: 'POST', body: JSON.stringify(data) }),

  // Properties
  getProperties: () => request('/properties'),
  getMyProperties: () => request('/properties/my'),
  createProperty: (data: any) => request('/properties', { method: 'POST', body: JSON.stringify(data) }),
  updateProperty: (id: string, data: any) => request(`/properties/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteProperty: (id: string) => request(`/properties/${id}`, { method: 'DELETE' }),

  // Inquiries
  createInquiry: (data: any) => request('/inquiries', { method: 'POST', body: JSON.stringify(data) }),
  getStudentInquiries: () => request('/inquiries/student'),
  getLandlordInquiries: () => request('/inquiries/landlord'),
  updateInquiryStatus: (id: string, status: string) => request(`/inquiries/${id}/status`, { method: 'PUT', body: JSON.stringify({ status }) }),

  // Admin
  getAdminStats: () => request('/admin/stats'),
  getAdminUsers: () => request('/admin/users'),
  getAdminInquiries: () => request('/admin/inquiries'),
};