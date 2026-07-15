import axios from 'axios';

const BASE_URL = 'http://localhost:5000/api/v1';

export const axiosInstance = axios.create({
    baseURL: BASE_URL,
    withCredentials: true, // Crucial for sending/receiving HttpOnly cookies
});

export const axiosPrivate = axios.create({
    baseURL: BASE_URL,
    headers: { 'Content-Type': 'application/json' },
    withCredentials: true,
});

// Interceptor to inject Access Token into requests
axiosPrivate.interceptors.request.use(
    (config) => {
        // We will retrieve the access token from our AuthContext/Store later
        // and attach it here if it exists.
        return config;
    },
    (error) => Promise.reject(error)
);

// Interceptor to handle 401s (Expired Access Token) and trigger refresh
axiosPrivate.interceptors.response.use(
    (response) => response,
    async (error) => {
        const originalRequest = error.config;
        
        if (error.response?.status === 401 && !originalRequest._retry) {
            originalRequest._retry = true;
            try {
                // The refresh endpoint will read the HttpOnly cookie automatically
                const response = await axiosInstance.post('/auth/refresh');
                const newAccessToken = response.data.data.accessToken;
                
                // We'd update our context state here with the new token
                // AuthContext mechanism goes here...
                
                // Retry original request with new token
                originalRequest.headers['Authorization'] = `Bearer ${newAccessToken}`;
                return axiosPrivate(originalRequest);
            } catch (refreshError) {
                // Refresh failed (e.g., Refresh token expired or invalid)
                // Force logout user
                return Promise.reject(refreshError);
            }
        }
        return Promise.reject(error);
    }
);
