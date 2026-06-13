const BASE_URL = 'https://just-booking-backend.onrender.com/api';

const getAuthHeaders = () => {
  const token = localStorage.getItem('adminToken');
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {})
  };
};

const handleResponse = async (response) => {
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    const error = (data && data.message) || response.statusText;
    throw new Error(error);
  }
  return data;
};

// 1. Login แอดมิน
export const loginAdmin = async (email, password) => {
  const response = await fetch(`${BASE_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password })
  });
  return handleResponse(response);
};

// 2. ดูผู้ใช้ทั้งหมด
export const getAllUsers = async () => {
  const response = await fetch(`${BASE_URL}/admin/users`, {
    headers: getAuthHeaders()
  });
  return handleResponse(response);
};

// 3. เปลี่ยนสถานะผู้ใช้
export const updateUserStatus = async (id, status) => {
  const response = await fetch(`${BASE_URL}/admin/users/${id}/status`, {
    method: 'PATCH',
    headers: getAuthHeaders(),
    body: JSON.stringify({ status })
  });
  return handleResponse(response);
};

// 4. ดูหอพักที่รออนุมัติ
export const getPendingDormitories = async () => {
  const response = await fetch(`${BASE_URL}/admin/dormitories/pending`, {
    headers: getAuthHeaders()
  });
  return handleResponse(response);
};

// ดูหอพักทั้งหมด
export const getAllDormitories = async () => {
  const response = await fetch(`${BASE_URL}/dormitories`, {
    headers: getAuthHeaders()
  });
  return handleResponse(response);
};

// ดูเอกสารยืนยันของหอพัก
export const getSignedDocuments = async (id) => {
  const response = await fetch(`${BASE_URL}/admin/dormitories/${id}/signed-documents`, {
    headers: getAuthHeaders()
  });
  return handleResponse(response);
};

// ดูรายละเอียดหอพัก (รวมรีวิว)
export const getDormitoryDetails = async (id) => {
  const response = await fetch(`${BASE_URL}/dormitories/${id}`, {
    headers: getAuthHeaders()
  });
  return handleResponse(response);
};

// ดูจำนวนหอพักทั้งหมด (สำหรับสถิติ)
export const getDormitoriesCount = async () => {
  const response = await fetch(`${BASE_URL}/admin/dormitories/count`, {
    headers: getAuthHeaders()
  });
  return handleResponse(response);
};

// 5. อนุมัติหอพัก
export const approveDormitory = async (id) => {
  const response = await fetch(`${BASE_URL}/admin/dormitories/${id}/approve`, {
    method: 'PATCH',
    headers: getAuthHeaders()
  });
  return handleResponse(response);
};

// 6. ปฏิเสธหอพัก
export const rejectDormitory = async (id, reason) => {
  const response = await fetch(`${BASE_URL}/admin/dormitories/${id}/reject`, {
    method: 'PATCH',
    headers: getAuthHeaders(),
    body: JSON.stringify({ reason })
  });
  return handleResponse(response);
};

// 7. ดูรายการจองทั้งหมด
export const getAllBookings = async () => {
  const response = await fetch(`${BASE_URL}/admin/bookings`, {
    headers: getAuthHeaders()
  });
  return handleResponse(response);
};

// 8. ตรวจสอบการชำระเงิน
export const verifyPayment = async (bookingId, status) => {
  const response = await fetch(`${BASE_URL}/admin/bookings/${bookingId}/payment`, {
    method: 'PATCH',
    headers: getAuthHeaders(),
    body: JSON.stringify({ status })
  });
  return handleResponse(response);
};

// 9. ซ่อนรีวิว
export const hideReview = async (id) => {
  const response = await fetch(`${BASE_URL}/admin/reviews/${id}/hide`, {
    method: 'PATCH',
    headers: getAuthHeaders()
  });
  return handleResponse(response);
};
