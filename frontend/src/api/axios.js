import axios from 'axios';

const api = axios.create({
    baseURL: 'http://localhost:5000/api',
    headers: { 'Content-Type': 'application/json' },
});

// Attach access token to every request
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('pathlab_token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
});

// Handle 401 → try refresh token
api.interceptors.response.use(
    (res) => res,
    async (error) => {
        const original = error.config;
        if (error.response?.status === 401 && !original._retry) {
            original._retry = true;
            const refreshToken = localStorage.getItem('pathlab_refresh');
            if (!refreshToken) return Promise.reject(error);

            try {
                const { data } = await axios.post('http://localhost:5000/api/auth/refresh', { refreshToken });
                const newToken = data.data.accessToken;
                localStorage.setItem('pathlab_token', newToken);
                localStorage.setItem('pathlab_refresh', data.data.refreshToken);
                original.headers.Authorization = `Bearer ${newToken}`;
                return api(original);
            } catch {
                // Refresh failed → force logout
                localStorage.clear();
                window.location.href = '/login';
            }
        }
        return Promise.reject(error);
    }
);

export default api;
