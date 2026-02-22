import axios from 'axios';

const API_URL = 'http://localhost:8000';

const api = axios.create({
    baseURL: API_URL,
});

api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => Promise.reject(error)
);

api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            window.location.href = '/login';
        }
        return Promise.reject(error);
    }
);

export const authAPI = {
    login: (data) => api.post('/auth/login', data),
    register: (data) => api.post('/auth/register', data),
};

export const examRoomAPI = {
    getAll: (publishedOnly = false) => api.get(`/exam-rooms${publishedOnly ? '/?published_only=true' : ''}`),
    getById: (id) => api.get(`/exam-rooms/${id}`),
    create: (data) => api.post('/exam-rooms', data),
    update: (id, data) => api.put(`/exam-rooms/${id}`, data),
    delete: (id) => api.delete(`/exam-rooms/${id}`),
    publish: (id) => api.post(`/exam-rooms/${id}/publish`),
};

export const questionAPI = {
    create: (data) => api.post('/questions', data),
    update: (id, data) => api.put(`/questions/${id}`, data),
    delete: (id) => api.delete(`/questions/${id}`),
};

export const submissionAPI = {
    start: (examRoomId) => api.post('/submissions/start', { exam_room_id: examRoomId }),
    saveAnswers: (submissionId, data) => api.post(`/submissions/${submissionId}/answers`, data),
    submit: (submissionId) => api.post(`/submissions/${submissionId}/submit`),
    getById: (id) => api.get(`/submissions/${id}`),
    getMyHistory: () => api.get('/submissions/my-history'),
    getByExamRoom: (examRoomId) => api.get(`/submissions/exam-room/${examRoomId}`),
    getResult: (id) => api.get(`/submissions/${id}/result`),
    getMonthlyGrowth: (userId) => api.get(`/submissions/stats/monthly-growth/${userId}`),
    getAllStudentsPerformance: () => api.get('/submissions/stats/all-students'),
    getStudentAnalytics: (userId) => api.get(`/submissions/stats/student-analytics/${userId}`),
    getOverallStats: () => api.get('/submissions/stats/overall'),
    getExamStats: (examRoomId) => api.get(`/submissions/stats/exam-room/${examRoomId}`),
};

export default api;
