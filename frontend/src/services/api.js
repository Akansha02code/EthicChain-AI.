import axios from 'axios';

// Create a production-ready Axios instance
const apiClient = axios.create({
    baseURL: import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api/v1',
    headers: {
        'Content-Type': 'application/json',
    },
    timeout: 30000, // 30 second timeout for AI processing
});

// Interceptor for global error handling
apiClient.interceptors.response.use(
    (response) => response,
    (error) => {
        // Customize error messages based on status codes
        const message = error.response?.data?.detail || error.message || "An unexpected error occurred";
        console.error("API Error:", message);
        return Promise.reject(message);
    }
);

export const analysisService = {
    /**
     * Run a new ethical analysis for a company
     */
    async analyzeCompany(data) {
        try {
            const response = await apiClient.post('/analyze', data);
            return response.data;
        } catch (error) {
            throw error;
        }
    },

    /**
     * Fetch recent analysis history
     */
    async getHistory(limit = 10) {
        try {
            const response = await apiClient.get(`/history?limit=${limit}`);
            return response.data;
        } catch (error) {
            throw error;
        }
    },

    /**
     * Fetch history for a specific company
     */
    async getCompanyHistory(company) {
        try {
            const response = await apiClient.get(`/history/${company}`);
            return response.data;
        } catch (error) {
            throw error;
        }
    }
};

export default apiClient;
