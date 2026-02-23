import api from './axios.js';

export const doctorApi = {
    getAll: (search) => api.get('/doctors', { params: { search } }),
    getById: (id) => api.get(`/doctors/${id}`),
    create: (data) => api.post('/doctors', data),
    update: (id, data) => api.put(`/doctors/${id}`, data),
    delete: (id) => api.delete(`/doctors/${id}`),
};

export const testApi = {
    getAll: (search) => api.get('/tests', { params: { search } }),
    create: (data) => api.post('/tests', data),
    update: (id, data) => api.put(`/tests/${id}`, data),
    delete: (id) => api.delete(`/tests/${id}`),
};

export const packageApi = {
    getAll: (search) => api.get('/packages', { params: { search } }),
    create: (data) => api.post('/packages', data),
    update: (id, data) => api.put(`/packages/${id}`, data),
    applyDiscount: (id, discount) => api.patch(`/packages/${id}/discount`, { discount }),
    delete: (id) => api.delete(`/packages/${id}`),
};

export const reportApi = {
    // Patients
    registerPatient: (data) => api.post('/reports/patients', data),
    getPatients: (search) => api.get('/reports/patients', { params: { search } }),
    getPatientById: (id) => api.get(`/reports/patients/${id}`),

    // Reports
    createReport: (data) => api.post('/reports', data),
    getReports: (params) => api.get('/reports', { params }),
    getReportById: (id) => api.get(`/reports/${id}`),
    updateReport: (id, data) => api.patch(`/reports/${id}`, data),
    enterResults: (id, results) => api.put(`/reports/${id}/results`, { results }),
    downloadPdf: (id) => api.get(`/reports/${id}/pdf`, { responseType: 'blob' }),
    emailReport: (id, email) => api.post(`/reports/${id}/email`, { email }),
};
