const API_BASE_URL =
  import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

// Shared fetch helper that attaches JSON headers, optional JWT, and HTTP status on errors
async function apiRequest(endpoint, options = {}) {
  const { method = 'GET', body, token } = options;

  const headers = {
    'Content-Type': 'application/json',
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const error = new Error(data.message || 'Request failed. Please try again.');
    error.status = response.status;
    throw error;
  }

  return data;
}

export function loginUser(email, password) {
  return apiRequest('/auth/login', {
    method: 'POST',
    body: { email, password },
  });
}

export function registerPatient({ name, email, password, phone }) {
  return apiRequest('/auth/register', {
    method: 'POST',
    body: { name, email, password, phone },
  });
}

export function fetchDoctors() {
  return apiRequest('/doctors');
}

export function createAppointment(appointmentData, token) {
  return apiRequest('/appointments', {
    method: 'POST',
    body: appointmentData,
    token,
  });
}

export function fetchMyAppointments(token) {
  return apiRequest('/appointments/my', {
    method: 'GET',
    token,
  });
}

export function cancelAppointmentById(appointmentId, token) {
  return apiRequest(`/appointments/${appointmentId}/cancel`, {
    method: 'PATCH',
    token,
  });
}
